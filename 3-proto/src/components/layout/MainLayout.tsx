import { Outlet } from "react-router-dom";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { UserSwitcher } from "../../features/demo/components/UserSwitcher";
import { DevToolbar } from "@/components/debug/DevToolbar";

export function MainLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans flex flex-col">
      {/* Navbar / Header */}
      <header className="border-b p-4 flex justify-between items-center bg-card sticky top-0 z-10">
        <div className="font-bold text-xl flex items-center gap-2">
          🎫 TicketFlow
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <UserSwitcher />
        </div>
      </header>

      {/* Main Content Area - Outlet renders the child route */}
      <main className="flex-1 container mx-auto p-4 md:p-6">
        <Outlet />
      </main>

      {/* Footer Placeholder */}
      <footer className="border-t py-6 text-center text-sm text-muted-foreground bg-card/50">
        <div className="container mx-auto">
          <p>
            © {new Date().getFullYear()} TicketFlow. Built with React
            Boilerplate.
          </p>
        </div>
      </footer>

      {/* Debug Tools (Floating) */}
      <DevToolbar />
    </div>
  );
}
