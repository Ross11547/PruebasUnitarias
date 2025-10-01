import request from "supertest";
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@prisma/client", async () => {
    const { vi } = await import("vitest");
    const __mockDb = {
        usuario: {
            findMany: vi.fn(), 
            findUnique: vi.fn(), 
            findFirst: vi.fn(), 
            create: vi.fn(), 
            update: vi.fn(), 
            delete: vi.fn() },
        rol: { 
            findMany: vi.fn(), 
            findUnique: vi.fn(), 
            findFirst: vi.fn?.() ?? vi.fn(), 
            create: vi.fn(), 
            update: vi.fn(), 
            delete: vi.fn() 
        },
        facultad: { 
            findMany: vi.fn(), 
            findUnique: vi.fn(), 
            findFirst: vi.fn?.() ?? vi.fn(), 
            create: vi.fn(), 
            update: vi.fn(), 
            delete: vi.fn() 
        },
    };
    return { PrismaClient: vi.fn(() => __mockDb), __mockDb };
});

import rolCtrl from "../controllers/rol.js";
import { makeServer } from "./helpers/makeServer.js";
import { __mockDb } from "@prisma/client";

describe("Rol - PUT /rol/:id ", () => {
    beforeEach(() => vi.clearAllMocks());

    it("actualiza rol con el body enviado", async () => {
        const app = makeServer(rolCtrl);

        const id = 10;
        const body = { nombre: "Estudiante", descripcion: "Rol con ciertos permisos" };

        const actualizado = { id, ...body };
        __mockDb.rol.update.mockResolvedValue(actualizado);

        const res = await request(app).put(`/rol/${id}`).send(body);

        expect(__mockDb.rol.update).toHaveBeenCalledWith({
            where: { id },
            data: body
        });

        expect(res.status).toBe(200); 
        expect(res.body.message || res.body.mensaje).toMatch(/actualizad/i);
        expect(res.body.data).toMatchObject({ 
            id, nombre: "Estudiante" 
        });
    });
});
