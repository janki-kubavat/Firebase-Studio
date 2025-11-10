"use client";

import type * as React from 'react';
import { useRef, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Mic, Send, CornerDownLeft, CircleStop, Paperclip } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  onUploadClick: () => void;
  isLoading: boolean;
}

export default function ChatInput({ onSendMessage, onUploadClick, isLoading }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false; // Stop after a single utterance
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      let finalTranscript = '';

  recognition.onresult = (event: any) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        setMessage(finalTranscript + interimTranscript);
      };
      
  recognition.onerror = (event: any) => {
        let errorMessage = event.error;
        if (event.error === 'no-speech') {
            errorMessage = "No speech was detected. Please try again.";
        } else if (event.error === 'audio-capture') {
            errorMessage = "Audio capture failed. Please check your microphone.";
        } else if (event.error === 'not-allowed') {
            errorMessage = "Microphone access was denied. Please allow microphone access in your browser settings.";
        }
        toast({
          title: "Speech Recognition Error",
          description: errorMessage,
          variant: "destructive"
        })
        setIsListening(false);
      }

      recognition.onend = () => {
        setIsListening(false);
        // Automatically send the message when speech ends
        if (finalTranscript.trim()) {
            onSendMessage(finalTranscript.trim());
            setMessage('');
            finalTranscript = '';
        }
      };

      recognitionRef.current = recognition;
    } else {
       console.warn("Speech Recognition not supported in this browser.");
    }
    
    return () => {
      recognitionRef.current?.stop();
    };
  }, [toast, onSendMessage]);

  const handleMicClick = () => {
    if (!recognitionRef.current) {
        toast({ title: "Voice input not supported", description: "Your browser doesn't support speech recognition.", variant: "destructive"});
        return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setMessage('');
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
  };

  const handleSendMessage = () => {
    if (message.trim() && !isLoading) {
      onSendMessage(message);
      setMessage('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${scrollHeight}px`;
    }
  }, [message]);

  return (
    <div className="relative w-full no-print">
        <div className="w-full max-w-3xl p-4 mx-auto">
            <div className="relative flex w-full items-end rounded-xl border bg-background p-2 shadow-lg">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={onUploadClick}
                    disabled={isLoading}
                    aria-label="Upload a note"
                    className="mr-1"
                >
                    <Paperclip className="h-5 w-5" />
                </Button>
                <Textarea
                    ref={textareaRef}
                    value={message}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask about your notes..."
                    className="max-h-48 flex-1 resize-none border-0 bg-transparent px-2 py-2 text-base shadow-none focus-visible:ring-0"
                    rows={1}
                    disabled={isLoading}
                    aria-label="Chat input"
                />
                <div className="flex items-center gap-1">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleMicClick}
                        disabled={isLoading}
                        aria-label={isListening ? 'Stop listening' : 'Start listening'}
                    >
                        {isListening ? (
                            <CircleStop className="h-5 w-5 text-red-500 animate-pulse" />
                        ) : (
                            <Mic className="h-5 w-5" />
                        )}
                    </Button>
                    <Button
                        size="icon"
                        onClick={handleSendMessage}
                        disabled={isLoading || !message.trim()}
                        aria-label="Send message"
                    >
                        <Send className="h-5 w-5" />
                    </Button>
                </div>
            </div>
            <p className="hidden text-center text-xs text-muted-foreground md:block pt-2">
                Press <CornerDownLeft className="mx-1 inline-block h-3 w-3" /> to send, Shift + <CornerDownLeft className="mx-1 inline-block h-3 w-3" /> for new line.
            </p>
        </div>
    </div>
  );
}
