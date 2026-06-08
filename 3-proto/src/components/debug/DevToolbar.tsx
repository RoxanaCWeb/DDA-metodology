import { Wrench } from "lucide-react";
import { DevToolsDrawer } from "./DevToolsDrawer";

export function DevToolbar() {
  if (import.meta.env.MODE !== "development") return null;

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <DevToolsDrawer
        trigger={
          <button
            className="flex items-center gap-2 rounded-full bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 px-4 py-3 shadow-xl hover:scale-105 active:scale-95 transition-all font-bold border border-white/10"
            title="Open DevTools"
          >
            <Wrench size={16} />
            <span className="text-xs">DevTools</span>
          </button>
        }
      />
    </div>
  );
}
