import request from "supertest";
import { describe, it, expect, vi, beforeEach } from "vitest";
import rolCtrl from "../../controllers/rol.js";
import { makeServer } from "../helpers/makeServer.js";
import { __mockDb } from "@prisma/client";

vi.mock("@prisma/client", async () => {
    const { vi } = await import("vitest");
    const __mockDb = { 
        usuario: {}, 
        rol: { delete: vi.fn() }, 
        facultad: {} 
    };
    return { PrismaClient: vi.fn(() => __mockDb), __mockDb };
});


describe("Eliminar rol - DELETE /rol/:id", () => {
    beforeEach(() => vi.clearAllMocks());

    it("[Test] eliminar rol", async () => {

        const app = makeServer(rolCtrl);
        __mockDb.rol.delete.mockResolvedValue({ id: 2 });

        const res = await request(app).delete("/rol/2");

        expect(res.status).toBe(200);
        expect(res.body.message || res.body.mensaje).toBe("rol eliminado correctamente");
        expect(res.body.data).toMatchObject({ id: 2 });
    });

    it("[Test] error DB al eliminar rol", async () => {

        const app = makeServer(rolCtrl);
        __mockDb.rol.delete.mockRejectedValue(new Error("DB"));

        const res = await request(app).delete("/rol/2");

        expect(res.status).toBe(500);
        expect(res.body.message || res.body.mensaje).toBe("Error al eliminar rol");

    });
});
