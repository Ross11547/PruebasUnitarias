import request from "supertest";
import { describe, it, expect, vi, beforeEach } from "vitest";
import usuarioCtrl from "../../controllers/usuario.js";
import { makeServer } from "../helpers/makeServer.js";
import { __mockDb } from "@prisma/client";

vi.mock("@prisma/client", async () => {
    const { vi } = await import("vitest");
    const __mockDb = { 
        usuario: 
        { findMany: vi.fn() }
        , 
        rol: {}, 
        facultad: {} 
    };
    return { PrismaClient: vi.fn(() => __mockDb), __mockDb };
});


describe("usuario.listar - GET /usuario", () => {
    beforeEach(() => vi.clearAllMocks());

    it("[Test] lista de usuarios", async () => {

        const app = makeServer(usuarioCtrl);
        __mockDb.usuario.findMany.mockResolvedValue([{ id: 1 }, { id: 2 }]);

        const res = await request(app).get("/usuario");

        expect(res.status).toBe(200);
        expect(res.body.mensaje).toBe("usuarios obtenidos correctamente");
        expect(Array.isArray(res.body.data)).toBe(true);
    });

    it("[Test] Error en DB al listar usuarios", async () => {

        const app = makeServer(usuarioCtrl);
        __mockDb.usuario.findMany.mockRejectedValue(new Error("DB"));

        const res = await request(app).get("/usuario");

        expect(res.status).toBe(500);
        expect(res.body.mensaje).toBe("Error al traer los usuarios");
    });
});
