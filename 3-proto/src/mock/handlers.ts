import { http, HttpResponse, delay } from "msw";
import { useDb } from "@/core/db/store";
import { pramHandlers } from "@/features/pram/mocks/handlers";

import { type User } from "@/core/db/store";

export const handlers = [
  ...pramHandlers,
  // Interceptar GET /api/users
  http.get("/api/users", async () => {
    await delay(500); // Simular latencia de red real
    const users = useDb.getState().users;
    return HttpResponse.json(users);
  }),

  // Interceptar POST /api/users
  http.post("/api/users", async ({ request }) => {
    await delay(800);
    const newUser = (await request.json()) as User;

    // Aquí se podrían agregar validaciones

    useDb.getState().addUser(newUser);
    return HttpResponse.json(newUser, { status: 201 });
  }),

  // Interceptar PUT /api/users/:id
  http.put("/api/users/:id", async ({ request, params }) => {
    await delay(600);
    const { id } = params;
    const updates = (await request.json()) as Partial<User>;
    useDb.getState().updateUser(id as string, updates);
    return HttpResponse.json({ id, ...updates });
  }),

  // Interceptar DELETE /api/users/:id
  http.delete("/api/users/:id", async ({ params }) => {
    await delay(400);
    const { id } = params;
    useDb.getState().deleteUser(id as string);
    return new HttpResponse(null, { status: 204 });
  }),
];
