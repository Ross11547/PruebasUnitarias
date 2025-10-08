import request from "supertest";
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@prisma/client", async () => {
    const { vi } = await import("vitest");
    const __mockDb = { usuario: {}, rol: {}, facultad: { findUnique: vi.fn() } };
    return { PrismaClient: vi.fn(() => __mockDb), __mockDb };
});

import facultadCtrl from "../../controllers/facultad.js";
import { makeServer } from "../helpers/makeServer.js";
import { __mockDb } from "@prisma/client";

describe("Obtener facultad - GET /facultad/:id", () => {
    beforeEach(() => vi.clearAllMocks());

    it("[Test] obtiene facultad", async () => {

        const app = makeServer(facultadCtrl);
        __mockDb.facultad.findUnique.mockResolvedValue({ 
            id: 9, 
            nombre: "Ing" 
        });

        const res = await request(app).get("/facultad/9");

        expect(res.status).toBe(200);
        expect(res.body.message || res.body.mensaje).toBe("facultad obtenido correctamente");
        expect(res.body.data).toMatchObject({ id: 9 });
    });

    it("[Test] error en DB al obtener facultad", async () => {

        const app = makeServer(facultadCtrl);
        __mockDb.facultad.findUnique.mockRejectedValue(new Error("DB"));

        const res = await request(app).get("/facultad/9");

        expect(res.status).toBe(500);
        expect(res.body.message || res.body.mensaje).toBe("Error al obtener facultad");

    });
});
