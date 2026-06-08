import { Home, Users, Settings, LogOut } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/core/hooks/useAuth";
import { cn } from "@/lib/utils";
import { useState } from "react";

const menuItems = [
  { icon: Home, label: "Dashboard", path: "/dashboard" },
  { icon: Users, label: "Usuarios", path: "/users" },
  { icon: Settings, label: "Configuración", path: "/settings" },
];

export function Sidebar() {
  const [isExpanded, setIsExpanded] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  return (
    <div
      className={cn(
        "h-screen fixed left-0 top-0 flex flex-col py-4 z-50 shadow-xl justify-between transition-all duration-300",
        "bg-primary text-primary-foreground",
        isExpanded ? "w-[240px]" : "w-[60px]"
      )}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      <div className="flex flex-col gap-2 w-full">
        {menuItems.map((item, index) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={index}
              onClick={() => navigate(item.path)}
              className={cn(
                "w-full h-[50px] flex items-center px-4 transition-colors relative",
                isActive
                  ? "bg-white/20 border-l-4 border-white"
                  : "hover:bg-white/10"
              )}
              title={!isExpanded ? item.label : ""}
            >
              <item.icon size={24} strokeWidth={1.5} />
              <span
                className={cn(
                  "ml-3 text-sm font-medium whitespace-nowrap transition-opacity duration-300",
                  isExpanded ? "opacity-100" : "opacity-0"
                )}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2 w-full border-t border-white/10 pt-2">
        <button
          onClick={logout}
          className="w-full h-[50px] flex items-center px-4 hover:bg-white/10 transition-colors"
        >
          <LogOut size={20} strokeWidth={1.5} />
          <span
            className={cn(
              "ml-3 text-sm font-medium whitespace-nowrap transition-opacity duration-300",
              isExpanded ? "opacity-100" : "opacity-0"
            )}
          >
            Cerrar Sesión
          </span>
        </button>
      </div>
    </div>
  );
}
