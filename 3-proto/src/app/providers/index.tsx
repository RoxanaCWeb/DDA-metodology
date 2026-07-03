import type { ReactNode } from "react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { TicketProvider } from "../../context/TicketContext";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
  },
});

// Forzar light mode: eliminar clase dark que pudo quedar del boilerplate
if (typeof window !== "undefined") {
  document.documentElement.classList.remove("dark");
  localStorage.removeItem("vite-ui-theme");
}

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <TicketProvider>
          {children}
          <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
        </TicketProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
