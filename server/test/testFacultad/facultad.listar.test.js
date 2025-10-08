import request from "supertest";
import { describe, it, expect, vi, beforeEach } from "vitest";
import facultadCtrl from "../../controllers/facultad.js";
import { makeServer } from "../helpers/makeServer.js";
import { __mockDb } from "@prisma/client";

vi.mock("@prisma/client", async () => {
    const { vi } = await import("vitest");
    const __mockDb = { 
        usuario: {}, 
        rol: {}, 
        facultad: { findMany: vi.fn() } 
    };
    return { PrismaClient: vi.fn(() => __mockDb), __mockDb };
});


describe("facultad.listar (GET /facultad)", () => {
    beforeEach(() => vi.clearAllMocks());

    it("[Test] lista y array", async () => {

        const app = makeServer(facultadCtrl);
        __mockDb.facultad.findMany.mockResolvedValue([{ id: 1, nombre: "Ing" }]);

        const res = await request(app).get("/facultad");

        expect(res.status).toBe(200);
        expect(res.body.message || res.body.mensaje).toBe("Facultades obtenidos correctamente");
        expect(Array.isArray(res.body.data)).toBe(true);
    });

    it("[Test] error DB al listar facultades", async () => {
        const app = makeServer(facultadCtrl);
        __mockDb.facultad.findMany.mockRejectedValue(new Error("DB down"));

        const res = await request(app).get("/facultad");

        expect(res.status).toBe(500);
    });
});
