"use client";

import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Bot, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  source?: 'notes' | 'llm';
}

interface ChatMessageProps {
  message: Message;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isAssistant = message.role === 'assistant';

  if (message.content === 'Thinking...') {
    return (
      <div className="mb-6 flex items-start gap-4">
        <Avatar className="h-8 w-8 border">
          <AvatarFallback>
            <Bot className="h-5 w-5" />
          </AvatarFallback>
        </Avatar>
        <div className="flex items-center gap-2 pt-1">
          <div className="h-2 w-2 animate-pulse rounded-full bg-foreground" style={{ animationDelay: '0s' }}></div>
          <div className="h-2 w-2 animate-pulse rounded-full bg-foreground" style={{ animationDelay: '0.2s' }}></div>
          <div className="h-2 w-2 animate-pulse rounded-full bg-foreground" style={{ animationDelay: '0.4s' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'mb-6 flex items-start gap-4',
        !isAssistant && 'flex-row-reverse'
      )}
    >
      <Avatar className={cn('h-8 w-8 border', isAssistant ? '' : 'bg-accent text-accent-foreground')}>
        <AvatarFallback className={cn(isAssistant ? '' : 'bg-accent text-accent-foreground')}>
          {isAssistant ? (
            <Bot className="h-5 w-5" />
          ) : (
            <User className="h-5 w-5" />
          )}
        </AvatarFallback>
      </Avatar>
      <div
        className={cn(
          'max-w-[80%] rounded-lg px-4 py-3',
          isAssistant
            ? 'bg-secondary text-secondary-foreground'
            : 'bg-primary text-primary-foreground'
        )}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>
        {isAssistant && message.source && (
          <div className="mt-2">
            <Badge variant="outline" className={cn(
              message.source === 'notes' ? 'border-green-500 text-green-600' : 'border-blue-500 text-blue-600',
              'dark:text-current'
            )}>
              Source: {message.source}
            </Badge>
          </div>
        )}
      </div>
    </div>
  );
}
