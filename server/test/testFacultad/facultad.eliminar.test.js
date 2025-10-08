// server/test/testFacultad/facultad.eliminar.test.js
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
        facultad: { delete: vi.fn() }
    };
    return { PrismaClient: vi.fn(() => __mockDb), __mockDb };
});

describe("facultad.eliminar - DELETE /facultad/:id", () => {
    beforeEach(() => vi.clearAllMocks());

    it("[Test] eliminar facultad", async () => {
        const app = makeServer(facultadCtrl);
        __mockDb.facultad.delete.mockResolvedValue({ id: 4 });

        const r = await request(app).delete("/facultad/4");

        expect(r.status).toBe(200);
        expect(r.body.message || r.body.mensaje).toBe("facultad eliminado correctamente");
        expect(r.body.data).toMatchObject({ id: 4 });
    });

    it("[Test] error DB al eliminar facultad", async () => {

        const app = makeServer(facultadCtrl);
        __mockDb.facultad.delete.mockRejectedValue(new Error("DB"));

        const r = await request(app).delete("/facultad/4");

        expect(r.status).toBe(500);
        expect(r.body.message || r.body.mensaje).toBe("Error al eliminar facultad");
    });
});
