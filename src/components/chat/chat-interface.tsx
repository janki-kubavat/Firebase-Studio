'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import ChatMessage from './chat-message';
import ChatInput from './chat-input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  BrainCircuit,
  Download,
  Share2,
  File as FileIcon,
} from 'lucide-react';
import UploadDialog from './upload-dialog';
import { Button } from '../ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/hooks/use-auth';
import {
  useFirestore,
  useCollection,
  useMemoFirebase,
} from '@/firebase';
import {
  addDoc,
  doc,
  collection,
  serverTimestamp,
  orderBy,
  query,
  Timestamp,
} from '@/firebase';

import { contextualAIAnswers } from '@/ai/flows/contextual-ai-answers';
import { embedText } from '@/ai/flows/embed-text';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  source?: 'notes' | 'llm';
  createdAt: Timestamp;
}

interface Note {
  id: string;
  title: string;
  content: string;
  embedding: number[];
}

interface FilePreview {
  name: string;
  type: string;
  content: string;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Omit<Message, 'id' | 'createdAt'>[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [filePreview, setFilePreview] = useState<FilePreview | null>(null);

  const { user, status } = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const chatId = searchParams.get('id');

  const { toast } = useToast();

  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const isGuest = status !== 'authenticated';

  const notesCollectionRef = useMemoFirebase(
    () => (user ? collection(firestore, 'users', user.uid, 'notes') : null),
    [firestore, user]
  );

  const { data: notes } = useCollection<Note>(notesCollectionRef);

  const messagesCollectionRef = useMemoFirebase(
    () =>
      chatId && user
        ? collection(firestore, `users/${user.uid}/chats/${chatId}/messages`)
        : null,
    [firestore, user, chatId]
  );

  const messagesQuery = useMemoFirebase(
    () =>
      messagesCollectionRef
        ? query(messagesCollectionRef)
        : null,
    [messagesCollectionRef]
  );

  const { data: fetchedMessages, isLoading: isLoadingMessages } =
    useCollection<Message>(messagesQuery);

  useEffect(() => {
    if (!chatId && !isLoadingMessages && messages.length === 0) {
      setMessages([
        {
          role: 'assistant',
          content:
            "Hello! I'm NoteX, your AI study assistant. Upload your notes or ask me a general question to get started.",
        },
      ]);
    }
  }, [chatId, isLoadingMessages, messages.length]);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector(
          'div[data-radix-scroll-area-viewport]'
        );
        if (viewport) {
          viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
        }
      }
    }, 100);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [fetchedMessages, messages, scrollToBottom]);

  const handleSendMessage = async (messageContent: string) => {
    if (!user || !firestore) {
      toast({
        title: 'Please log in to start a chat.',
        variant: 'destructive',
      });
      router.push('/login');
      return;
    }

    setIsLoading(true);
    let currentChatId = chatId;

    // Create a new chat session if one doesn't exist
    if (!currentChatId) {
      const chatRef = await addDoc(collection(firestore, `users/${user.uid}/chats`), {
        title: messageContent.substring(0, 40),
        createdAt: serverTimestamp(),
      });
      currentChatId = chatRef.id;
      // Navigate to the new chat URL and let useEffect handle message processing
      router.push(`/?id=${currentChatId}`, { scroll: false });
      // Add the first message immediately for better UX
      const messagesRef = collection(firestore,`users/${user.uid}/chats/${currentChatId}/messages`);
      const userMessage: Omit<Message, 'id' | 'createdAt'> = { role: 'user', content: messageContent };
      await addDoc(messagesRef, { ...userMessage, createdAt: serverTimestamp() });
    } else {
        // Just add the new message to the existing chat
        const messagesRef = collection(firestore, `users/${user.uid}/chats/${currentChatId}/messages`);
        const userMessage: Omit<Message, 'id' | 'createdAt'> = { role: 'user', content: messageContent };
        await addDoc(messagesRef, { ...userMessage, createdAt: serverTimestamp() });
    }

    setFilePreview(null); // Clear file preview after sending

    try {
       // If a file was attached, save it as a new note with its embedding.
      if (filePreview && notesCollectionRef) {
        const embedding = await embedText(filePreview.content);
        await addDoc(notesCollectionRef, {
          title: filePreview.name,
          content: filePreview.content,
          fileType: filePreview.type,
          embedding: embedding, // Save the generated embedding
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      
      // The `notes` from `useCollection` will update automatically after the addDoc.
      // We wait a bit for the new note to be available in the collection hook.
      // A more robust solution might involve optimistic updates or refetching.
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const aiResponse = await contextualAIAnswers({
        question: messageContent,
        notes: notes || [],
      });

      const assistantMessage: Omit<Message, 'id' | 'createdAt'> = {
        role: 'assistant',
        content: aiResponse.answer,
        source: aiResponse.source,
      };
      
      if (currentChatId) {
        const messagesRef = collection(firestore, `users/${user.uid}/chats/${currentChatId}/messages`);
        await addDoc(messagesRef, { ...assistantMessage, createdAt: serverTimestamp() });
      }

    } catch (error) {
      console.error('AI Error:', error);
      const errorMessage: Omit<Message, 'id' | 'createdAt'> = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
      };
      if (currentChatId) {
        const messagesRef = collection(firestore, `users/${user.uid}/chats/${currentChatId}/messages`);
        await addDoc(messagesRef, { ...errorMessage, createdAt: serverTimestamp() });
      }
      toast({
        title: 'An error occurred',
        description:
          error instanceof Error ? error.message : 'Could not get a response from the AI.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    window.print();
    toast({
      title: 'Preparing Download',
      description:
        "Your browser's print dialog should appear. Choose 'Save as PDF'.",
    });
  };

  const handleShare = async () => {
    const chatText = (fetchedMessages || messages)
      .map((m) => `${m.role === 'user' ? 'You' : 'NoteX'}: ${m.content}`)
      .join('\n\n');
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'NoteX Chat',
          text: `Check out this conversation from NoteX:\n\n${chatText}`,
        });
      } catch (error) {
        console.error('Error sharing:', error);
        toast({ title: 'Sharing failed', variant: 'destructive' });
      }
    } else {
      await navigator.clipboard.writeText(chatText);
      toast({
        title: 'Copied to clipboard',
        description: 'Sharing not supported, chat copied to clipboard.',
      });
    }
  };

  const handleUploadSuccess = (note: {
    title: string;
    content: string;
    fileType: string;
  }) => {
    setFilePreview({
      name: note.title,
      type: note.fileType,
      content: note.content,
    });
    toast({
      title: 'File Attached',
      description: `"${note.title}" is ready to be sent with your next message.`,
    });
  };

  const displayMessages = (chatId ? fetchedMessages : messages) || [];

  return (
    <div className="flex h-full flex-1 flex-col overflow-hidden">
      <div className="flex-1 relative">
        <div className="absolute inset-0">
          <ScrollArea className="h-full" ref={scrollAreaRef}>
            <div
              id="chat-area"
              className="mx-auto max-w-3xl w-full px-4 py-8 print-container"
            >
              {displayMessages.length > 0 && !isGuest && (
                <div className="mb-4 flex items-center justify-end gap-2 no-print">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        ...
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={handleDownload}>
                        <Download className="mr-2 h-4 w-4" />
                        Download PDF
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleShare}>
                        <Share2 className="mr-2 h-4 w-4" />
                        Share Chat
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}

              {displayMessages.map((message, index) => (
                <ChatMessage
                  key={chatId ? (message as any).id : index}
                  message={message as Message}
                />
              ))}
              {isLoading && (
                <ChatMessage
                  key="thinking"
                  message={{ id: 'thinking', role: 'assistant', content: 'Thinking...' } as Message}
                />
              )}

              {!isLoading && displayMessages.length <= 1 && !chatId && (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center text-muted-foreground no-print">
                  <BrainCircuit className="mx-auto h-12 w-12" />
                  <p className="mt-4 text-lg font-semibold">
                    How can I help you today?
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </div>
      <div className="w-full shrink-0 bg-background pt-2">
        <div className="w-full max-w-3xl mx-auto flex flex-col items-center px-4">
          {filePreview && (
            <div className="mb-2 w-full">
              <div className="flex items-center gap-2 rounded-lg border bg-muted p-2 text-sm">
                <FileIcon className="h-5 w-5 flex-shrink-0" />
                <span className="flex-1 truncate font-medium">
                  {filePreview.name}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => setFilePreview(null)}
                >
                  <span className="sr-only">Remove file</span>
                  &times;
                </Button>
              </div>
            </div>
          )}
          <ChatInput
            onSendMessage={handleSendMessage}
            onUploadClick={() => setIsUploadDialogOpen(true)}
            isLoading={isLoading}
          />
        </div>
      </div>
      <UploadDialog
        isOpen={isUploadDialogOpen}
        onOpenChange={setIsUploadDialogOpen}
        onUploadSuccess={handleUploadSuccess}
      />
    </div>
  );
}
