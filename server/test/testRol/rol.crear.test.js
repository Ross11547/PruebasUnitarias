import request from "supertest";
import { describe, it, expect, vi, beforeEach } from "vitest";
import rolCtrl from "../../controllers/rol.js";
import { makeServer } from "../helpers/makeServer.js";
import { __mockDb } from "@prisma/client";

vi.mock("@prisma/client", async () => {
    const { vi } = await import("vitest");
    const __mockDb = {
        usuario: {},
        rol: { create: vi.fn() },
        facultad: {}
    };
    return { PrismaClient: vi.fn(() => __mockDb), __mockDb };
});


describe("Agregar rol - POST /rol", () => {
    beforeEach(() => vi.clearAllMocks());

    it("[Test] Crear rol", async () => {

        const app = makeServer(rolCtrl);
        const body = { 
            nombre: "Docente", 
            descripcion: "Permisos medios" 
        };
        __mockDb.rol.create.mockResolvedValue({ 
            id: 5, ...body 
        });

        const res = await request(app).post("/rol").send(body);

        expect(res.status).toBe(200);
        expect(res.body.message || res.body.mensaje).toBe("rol creado correctamente");
        expect(res.body.data).toMatchObject({
            id: 5,
            nombre: "Docente"
        });
    });

    it("[Test] Error en DB al crear rol", async () => {

        const app = makeServer(rolCtrl);
        __mockDb.rol.create.mockRejectedValue(new Error("DB"));

        const res = await request(app).post("/rol").send({ nombre: "Docente" });

        expect(res.status).toBe(500);
        expect(res.body.message).toBe("Error al agregar rol");
    });
});
