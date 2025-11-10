import ChatInterface from '@/components/chat/chat-interface';
import { ChatHistorySidebar } from '@/components/layout/chat-history-sidebar';
import Header from '@/components/layout/header';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Suspense } from 'react';

function ChatPageContent() {
  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden">
        <ChatHistorySidebar />
        <main className="flex flex-1 flex-col">
          <Header />
          <ChatInterface />
        </main>
      </div>
    </SidebarProvider>
  )
}


export default function Home() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ChatPageContent />
    </Suspense>
  );
}
