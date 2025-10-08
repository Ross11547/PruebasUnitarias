import request from "supertest";
import { describe, it, expect, vi, beforeEach } from "vitest";
import rolCtrl from "../../controllers/rol.js";
import { makeServer } from "../helpers/makeServer.js";
import { __mockDb } from "@prisma/client";

/** [SetUp] */
vi.mock("@prisma/client", async () => {
    const { vi } = await import("vitest");
    const __mockDb = { 
        usuario: {}, 
        rol: { findMany: vi.fn() }, 
        facultad: {} 
    };
    return { PrismaClient: vi.fn(() => __mockDb), __mockDb };
});


describe("Listar roles - GET /rol", () => {
    beforeEach(() => vi.clearAllMocks());

    it("[Test] listar roles", async () => {

        const app = makeServer(rolCtrl);
        __mockDb.rol.findMany.mockResolvedValue([{ 
            id: 1, 
            nombre: "Admin" 
        }]);

        const r = await request(app).get("/rol");

        expect(r.status).toBe(200);
        expect(r.body.message || r.body.mensaje).toBe("roles obtenidos correctamente");
        expect(Array.isArray(r.body.data)).toBe(true);
    });

    it("[Test] error DB roles", async () => {

        const app = makeServer(rolCtrl);
        __mockDb.rol.findMany.mockRejectedValue(new Error("DB"));

        const r = await request(app).get("/rol");

        expect(r.status).toBe(500);
    });
});
