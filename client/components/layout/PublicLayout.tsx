import { PublicHeader } from "./PublicHeader";
import { PublicFooter } from "./PublicFooter";

interface PublicLayoutProps {
  children: React.ReactNode;
  showAuth?: boolean;
}

export function PublicLayout({ children, showAuth = true }: PublicLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-zinc-950">
      <PublicHeader showAuth={showAuth} />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
