import request from "supertest";
import { describe, it, expect, vi, beforeEach } from "vitest";
import usuarioCtrl from "../../controllers/usuario.js";
import { makeServer } from "../helpers/makeServer.js";
import { __mockDb } from "@prisma/client";

vi.mock("@prisma/client", async () => {
    const { vi } = await import("vitest");
    const __mockDb = { 
        usuario: { findUnique: vi.fn() },
        rol: {}, 
        facultad: {} 
    };
    return { PrismaClient: vi.fn(() => __mockDb), __mockDb };
});


describe("usuario.obtener - GET /usuario/:id", () => {
    beforeEach(() => vi.clearAllMocks());

    it("[Test] obtiene", async () => {
        
        const app = makeServer(usuarioCtrl);
        __mockDb.usuario.findUnique.mockResolvedValue({ 
            id: 5, 
            nombre: "Rossana" 
        });
        const res = await request(app).get("/usuario/5");

        expect(res.status).toBe(200);
        expect(res.body.mensaje).toBe("usuario obtenido correctamente");
        expect(res.body.data).toMatchObject({ id: 5, nombre: "Rossana" });
    });

    it("[Test] Error en DB al obtener usuario", async () => {
        
        const app = makeServer(usuarioCtrl);
        __mockDb.usuario.findUnique.mockRejectedValue(new Error("DB"));

        const res = await request(app).get("/usuario/5");

        expect(res.status).toBe(500);
        expect(res.body.mensaje).toBe("Error al traer el usuario");
    });
});
