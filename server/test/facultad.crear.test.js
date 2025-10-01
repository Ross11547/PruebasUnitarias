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
            delete: vi.fn() 
        },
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

import facultadCtrl from "../controllers/facultad.js";
import { makeServer } from "./helpers/makeServer.js";
import { __mockDb } from "@prisma/client";

describe("Facultad - POST /facultad", () => {
    beforeEach(() => vi.clearAllMocks());

    it("crea facultad con nombre y theme", async () => {
        const app = makeServer(facultadCtrl);

        const body = {
            nombre: "Ingeniería",
            theme: { primary: "#112233", secondary: "#445566" }
        };

        const creado = { id: 10, ...body };
        __mockDb.facultad.create.mockResolvedValue(creado);

        const res = await request(app).post("/facultad").send(body);

        expect(__mockDb.facultad.create).toHaveBeenCalledWith({ data: body });
        expect(res.status).toBe(200);
        expect(res.body.message || res.body.mensaje).toMatch(/cread/i);
        expect(res.body.data).toMatchObject({ 
            id: 10, 
            nombre: "Ingeniería" });
        expect(res.body.data.theme).toMatchObject({
            primary: "#112233" 
        });
    });
});
