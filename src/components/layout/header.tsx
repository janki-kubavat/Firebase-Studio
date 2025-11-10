import { BrainCircuit } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { UserNav } from './user-nav';
import { SidebarTrigger } from '../ui/sidebar';

export default function Header() {
  return (
    <header className="sticky top-0 z-10 flex h-16 w-full items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="md:hidden"/>
        <BrainCircuit className="h-7 w-7 text-primary" />
        <h1 className="font-headline text-2xl font-semibold text-primary">
          NoteX
        </h1>
      </div>
      <div className="flex items-center gap-4">
        <ThemeToggle />
        <UserNav />
      </div>
    </header>
  );
}
