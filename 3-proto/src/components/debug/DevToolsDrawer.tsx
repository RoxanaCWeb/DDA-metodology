import { Drawer } from "vaul";
import {
  BookOpen,
  Database,
  CheckCircle2,
  AlertTriangle,
  Code2,
  ChevronDown,
} from "lucide-react";
import { useState } from "react";
import { FEATURE_DOCS } from "../../core/config/docsRegistry";
import { toast } from "react-hot-toast";

export function DevToolsDrawer({ trigger }: { trigger: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState<"actions" | "docs">("docs");

  // V4 State: Selected Module and Selected Flow
  const [selectedModuleKey, setSelectedModuleKey] = useState<string | null>(
    null
  );
  const [selectedFlowId, setSelectedFlowId] = useState<string | null>(null);

  // Derived state
  const activeModule = selectedModuleKey
    ? FEATURE_DOCS[selectedModuleKey]
    : null;
  const activeFlow = activeModule?.flows.find((f) => f.id === selectedFlowId);

  // Helper to get all modules for the initial list
  const allModules = Object.entries(FEATURE_DOCS);

  const handleReset = () => {
    if (confirm("¿Resetear Base de Datos?")) {
      localStorage.clear();
      toast.success("DB Reseteada");
      window.location.reload();
    }
  };

  // Helper for Role Badges
  const RoleBadge = ({ role }: { role: string }) => {
    const colors: Record<string, string> = {
      ADMIN: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
      MANAGER:
        "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
      AGENT: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
      USER: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
    };
    return (
      <span
        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${colors[role] || colors.USER}`}
      >
        {role}
      </span>
    );
  };

  return (
    <Drawer.Root>
      <Drawer.Trigger asChild>{trigger}</Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-50" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 max-h-[90vh] bg-background rounded-t-xl z-50 border-t flex flex-col after:hidden">
          <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-muted mt-4 mb-4" />

          <div className="flex-1 overflow-auto p-4 max-w-2xl mx-auto w-full pb-10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold flex items-center gap-2">
                🛠️ DevTools
              </h2>
            </div>

            {/* Main Tabs */}
            <div className="flex gap-2 mb-6 border-b pb-1">
              <button
                onClick={() => setActiveTab("docs")}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                  activeTab === "docs"
                    ? "bg-accent/50 text-accent-foreground border-b-2 border-primary"
                    : "text-muted-foreground hover:bg-accent/20"
                }`}
              >
                <BookOpen className="inline w-4 h-4 mr-2" /> Documentación
              </button>
              <button
                onClick={() => setActiveTab("actions")}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                  activeTab === "actions"
                    ? "bg-accent/50 text-accent-foreground border-b-2 border-primary"
                    : "text-muted-foreground hover:bg-accent/20"
                }`}
              >
                <Database className="inline w-4 h-4 mr-2" /> Acciones
              </button>
            </div>

            {/* Content: Docs */}
            {activeTab === "docs" && (
              <div className="animate-in fade-in slide-in-from-bottom-2">
                {/* Level 1: Module Selection (Root) */}
                {!activeModule && (
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                      Módulos del Sistema
                    </h3>
                    <div className="grid gap-3">
                      {allModules.map(([key, module]) => (
                        <button
                          key={key}
                          onClick={() => setSelectedModuleKey(key)}
                          className="flex flex-col items-start p-4 rounded-lg border bg-card hover:bg-accent/50 hover:border-primary/50 transition-all text-left w-full group"
                        >
                          <div className="flex w-full justify-between items-center mb-1">
                            <span className="font-bold text-lg">
                              {module.title}
                            </span>
                            <ChevronDown className="w-5 h-5 text-muted-foreground group-hover:text-primary -rotate-90" />
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {module.description}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Level 2: Flow Selection (Module Active) */}
                {activeModule && !activeFlow && (
                  <div className="space-y-4 animate-in slide-in-from-right-4">
                    <button
                      onClick={() => setSelectedModuleKey(null)}
                      className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-2"
                    >
                      <ChevronDown className="w-4 h-4 rotate-90" /> Volver a
                      Módulos
                    </button>

                    <h3 className="text-2xl font-bold text-primary mb-1">
                      {activeModule.title}
                    </h3>
                    <p className="text-muted-foreground mb-6">
                      {activeModule.description}
                    </p>

                    <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                      Flujos Disponibles
                    </h4>
                    <div className="grid gap-3">
                      {activeModule.flows.map((flow) => (
                        <button
                          key={flow.id}
                          onClick={() => setSelectedFlowId(flow.id)}
                          className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 hover:border-primary/50 transition-all text-left w-full group"
                        >
                          <div>
                            <span className="font-semibold block mb-1">
                              {flow.title}
                            </span>
                            <div className="flex gap-1 flex-wrap">
                              {flow.roles.map((r) => (
                                <RoleBadge key={r} role={r} />
                              ))}
                            </div>
                          </div>
                          <ChevronDown className="w-5 h-5 text-muted-foreground group-hover:text-primary -rotate-90" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Level 3: Flow Detail */}
                {activeFlow && (
                  <div className="space-y-6 animate-in slide-in-from-right-4">
                    <button
                      onClick={() => setSelectedFlowId(null)}
                      className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
                    >
                      <ChevronDown className="w-4 h-4 rotate-90" /> Volver a{" "}
                      {activeModule?.title}
                    </button>

                    <div className="flex justify-between items-start">
                      <h3 className="text-xl font-bold text-primary">
                        {activeFlow.title}
                      </h3>
                      <div className="flex gap-1">
                        {activeFlow.roles.map((r) => (
                          <RoleBadge key={r} role={r} />
                        ))}
                      </div>
                    </div>

                    {/* Steps */}
                    <div className="bg-card border rounded-lg p-4 shadow-sm">
                      <h4 className="flex items-center gap-2 font-semibold text-sm uppercase tracking-wide text-green-600 dark:text-green-400 mb-3 border-b pb-2">
                        <CheckCircle2 size={16} /> Happy Path
                      </h4>
                      <ul className="space-y-3">
                        {activeFlow.happyPath.map((step, i) => (
                          <li key={i} className="flex gap-3 text-sm">
                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 flex items-center justify-center text-xs font-bold">
                              {i + 1}
                            </span>
                            <span className="pt-0.5">{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Edge & Tech */}
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="bg-orange-50/50 dark:bg-orange-950/10 border border-orange-100 dark:border-orange-900/30 rounded-lg p-4">
                        <h4 className="flex items-center gap-2 font-semibold text-sm uppercase tracking-wide text-orange-600 dark:text-orange-400 mb-3">
                          <AlertTriangle size={16} /> Casos Borde
                        </h4>
                        <ul className="space-y-2 text-sm">
                          {activeFlow.edgeCases.length > 0 ? (
                            activeFlow.edgeCases.map((edge, i) => (
                              <li
                                key={i}
                                className="bg-background/50 p-2 rounded text-xs"
                              >
                                <span className="font-bold block text-orange-700 dark:text-orange-300 mb-0.5">
                                  {edge.condition}:
                                </span>
                                {edge.result}
                              </li>
                            ))
                          ) : (
                            <li className="text-muted-foreground italic text-xs">
                              Sin casos reportados
                            </li>
                          )}
                        </ul>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-900/50 border rounded-lg p-4">
                        <h4 className="flex items-center gap-2 font-semibold text-sm uppercase tracking-wide text-blue-600 dark:text-blue-400 mb-3">
                          <Code2 size={16} /> Técnico
                        </h4>
                        <div className="space-y-2">
                          {activeFlow.technical.map((endpoint, i) => (
                            <div
                              key={i}
                              className="text-sm font-mono bg-background p-2 rounded border flex flex-col gap-1"
                            >
                              <div className="flex items-center gap-2">
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                    endpoint.method === "GET"
                                      ? "bg-blue-100 text-blue-700"
                                      : endpoint.method === "POST"
                                        ? "bg-green-100 text-green-700"
                                        : endpoint.method === "DELETE"
                                          ? "bg-red-100 text-red-700"
                                          : "bg-gray-100"
                                  }`}
                                >
                                  {endpoint.method}
                                </span>
                                <span className="truncate" title={endpoint.url}>
                                  {endpoint.url}
                                </span>
                              </div>
                              <p className="text-xs text-muted-foreground font-sans">
                                {endpoint.description}
                              </p>
                            </div>
                          ))}
                          {activeFlow.technical.length === 0 && (
                            <p className="text-xs text-muted-foreground italic">
                              No aplica
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Content: Actions */}
            {activeTab === "actions" && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                <div className="p-4 border rounded-lg bg-card flex items-center justify-between shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-destructive/10 rounded-full text-destructive">
                      <Database size={18} />
                    </div>
                    <div>
                      <h4 className="font-medium">Resetear Base de Datos</h4>
                      <p className="text-xs text-muted-foreground">
                        Limpia estado y recarga la app
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleReset}
                    className="bg-destructive text-destructive-foreground px-4 py-2 rounded-md text-sm hover:bg-destructive/90 transition-colors font-medium"
                  >
                    Resetear
                  </button>
                </div>
              </div>
            )}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
