import type { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

interface PageLayoutProps {
  children: ReactNode;
  title: string;
  breadcrumbs?: { label: string; href?: string }[];
}

export function PageLayout({ children, title, breadcrumbs }: PageLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="ml-[60px] min-h-screen flex flex-col">
        <Header title={title} breadcrumbs={breadcrumbs} />
        <div className="p-6 flex-1">{children}</div>
      </main>
    </div>
  );
}
