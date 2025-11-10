"use client";

import { useRouter, useSearchParams } from 'next/navigation';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator";
import { MessageSquare, Plus } from "lucide-react";
import { useAuth } from '@/hooks/use-auth';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Timestamp } from '@/firebase';

type Chat = {
  id: string;
  title: string;
  createdAt: Timestamp;
}

export function ChatHistorySidebar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeChatId = searchParams.get('id');
  const { user } = useAuth();
  const firestore = useFirestore();

  const chatsCollectionRef = useMemoFirebase(
    () => (user ? collection(firestore, `users/${user.uid}/chats`) : null),
    [firestore, user]
  );
  
  const chatsQuery = useMemoFirebase(
    () => (chatsCollectionRef ? query(chatsCollectionRef) : null),
    [chatsCollectionRef]
  );

  const { data: chats, isLoading } = useCollection<Chat>(chatsQuery);

  const handleNewChat = () => {
    router.push('/');
  }

  const handleChatSelect = (chatId: string) => {
    router.push(`/?id=${chatId}`);
  }

  return (
    <Sidebar className="hidden md:flex md:flex-col md:border-r" collapsible="icon">
        <SidebarHeader className="p-2 flex justify-between items-center">
             <div className="flex-1" />
       <SidebarMenuButton size="sm" variant="default" className="h-8 w-8" onClick={handleNewChat} tooltip="New Chat">
                 <Plus />
             </SidebarMenuButton>
        </SidebarHeader>
        <Separator />
        <SidebarContent className="p-2">
            <SidebarMenu>
                {isLoading && Array.from({ length: 5 }).map((_, i) => (
                    <SidebarMenuItem key={i}>
                        <SidebarMenuButton className="w-full justify-start opacity-50">
                           <MessageSquare className="h-4 w-4" />
                           <span>Loading...</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
                {chats?.map(chat => (
                    <SidebarMenuItem key={chat.id}>
                        <SidebarMenuButton 
                            tooltip={chat.title} 
                            className="w-full justify-start"
                            isActive={activeChatId === chat.id}
                            onClick={() => handleChatSelect(chat.id)}
                        >
                            <MessageSquare className="h-4 w-4" />
                            <span>{chat.title}</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarContent>
        <Separator />
        <SidebarFooter>
            {/* Can add elements to footer here */}
        </SidebarFooter>
    </Sidebar>
  )
}
