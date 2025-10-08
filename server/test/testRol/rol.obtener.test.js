import request from "supertest";
import { describe, it, expect, vi, beforeEach } from "vitest";
import rolCtrl from "../../controllers/rol.js";
import { makeServer } from "../helpers/makeServer.js";
import { __mockDb } from "@prisma/client";

vi.mock("@prisma/client", async () => {
    const { vi } = await import("vitest");
    const __mockDb = { usuario: {}, rol: { findUnique: vi.fn() }, facultad: {} };
    return { PrismaClient: vi.fn(() => __mockDb), __mockDb };
});

describe("Obtener rol - GET /rol/:id", () => {
    beforeEach(() => vi.clearAllMocks());

    it("[Test] Se obtiene rol", async () => {
        const app = makeServer(rolCtrl);
        __mockDb.rol.findUnique.mockResolvedValue({ id: 3, nombre: "Docente" });

        const r = await request(app).get("/rol/3");

        expect(r.status).toBe(200);
        expect(r.body.message || r.body.mensaje).toBe("rol obtenido correctamente");
        expect(r.body.data).toMatchObject({ id: 3 });
    });

    it("[Test] error DB al obtener rol", async () => {
        const app = makeServer(rolCtrl);
        __mockDb.rol.findUnique.mockRejectedValue(new Error("DB"));

        const r = await request(app).get("/rol/3");

        expect(r.status).toBe(500);
        expect(r.body.message || r.body.mensaje).toBe("Error al obtener rol");
    });
});
