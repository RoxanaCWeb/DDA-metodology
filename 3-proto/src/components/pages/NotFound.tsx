import { Link } from "react-router-dom";
import { Home, AlertCircle } from "lucide-react";

export function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-4 text-center">
      <div className="bg-destructive/10 p-6 rounded-full mb-6">
        <AlertCircle className="w-16 h-16 text-destructive" />
      </div>
      <h1 className="text-4xl font-bold mb-2">404</h1>
      <h2 className="text-2xl font-semibold mb-6 text-muted-foreground">
        Página no encontrada
      </h2>
      <p className="text-muted-foreground max-w-md mb-8">
        Lo sentimos, no pudimos encontrar la página que estás buscando. Puede
        que haya sido movida o eliminada.
      </p>

      <Link
        to="/"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
      >
        <Home className="w-4 h-4" />
        Volver al inicio
      </Link>
    </div>
  );
}
