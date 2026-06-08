export type UserRole = "MANAGER" | "AGENT" | "ADMIN" | "USER";

export interface EndpointDoc {
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  url: string;
  description: string;
}

export interface Flow {
  id: string;
  title: string;
  roles: UserRole[];
  happyPath: string[];
  edgeCases: { condition: string; result: string }[];
  technical: EndpointDoc[];
}

export interface FeatureDoc {
  title: string;
  description: string;
  flows: Flow[];
}

export type FeatureDocsRegistry = Record<string, FeatureDoc>;

export const FEATURE_DOCS: FeatureDocsRegistry = {
  users: {
    title: "Gestión de Usuarios",
    description: "Administración de usuarios simulada (Mock).",
    flows: [
      {
        id: "create-user",
        title: "Crear Usuario",
        roles: ["ADMIN", "MANAGER"],
        happyPath: [
          "1. Navegar a /users",
          "2. Click en botón (+) (FAB)",
          "3. Completar Formulario (Nombre, Email, Rol)",
          "4. Click 'Guardar'",
        ],
        edgeCases: [
          { condition: "Email existente", result: "Error (Simulado)" },
        ],
        technical: [
          { method: "POST", url: "/api/users", description: "Mock Endpoint" },
        ],
      },
    ],
  },
  tickets: {
    title: "Gestión de Tickets",
    description: "Sistema de soporte y seguimiento de incidentes.",
    flows: [
      {
        id: "create-ticket",
        title: "Alta de Ticket",
        roles: ["USER", "AGENT", "MANAGER"],
        happyPath: [
          "1. Ir a /tickets/new",
          "2. Completar Asunto (min 5 chars)",
          "3. Seleccionar Prioridad (Default: Medium)",
          "4. Click 'Submit Ticket'",
        ],
        edgeCases: [
          {
            condition: "Validación Fallida",
            result: "Mensajes de error en rojo",
          },
        ],
        technical: [
          {
            method: "POST",
            url: "/api/tickets",
            description: "Crea el ticket en store",
          },
        ],
      },
      {
        id: "resolve-ticket",
        title: "Resolver Ticket",
        roles: ["AGENT"],
        happyPath: [
          "1. Abrir ticket (Status != RESOLVED)",
          "2. Click 'Resolve Ticket'",
          "3. Estado cambia a RESOLVED",
        ],
        edgeCases: [{ condition: "No es Agente", result: "Botón oculto" }],
        technical: [],
      },
      {
        id: "claim-ticket",
        title: "Reclamar Ticket",
        roles: ["AGENT"],
        happyPath: [
          "1. Ticket sin asignar (Unassigned)",
          "2. Click 'Claim Ticket'",
          "3. Se asigna al usuario actual",
        ],
        edgeCases: [],
        technical: [],
      },
      {
        id: "reopen-ticket",
        title: "Reabrir Ticket",
        roles: ["MANAGER"],
        happyPath: [
          "1. Ticket status = RESOLVED",
          "2. Click 'Reopen Ticket'",
          "3. Estado pasa a OPEN",
        ],
        edgeCases: [],
        technical: [],
      },
    ],
  },
};
