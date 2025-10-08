import request from "supertest";
import { describe, it, expect, vi, beforeEach } from "vitest";
import usuarioCtrl from "../../controllers/usuario.js";
import { makeServer } from "../helpers/makeServer.js";
import { __mockDb } from "@prisma/client";

vi.mock("@prisma/client", async () => {
    const { vi } = await import("vitest");
    const __mockDb = { 
        usuario: { 
            delete: vi.fn() 
        }, 
        rol: {}, 
        facultad: {} 
    };
    return { PrismaClient: vi.fn(() => __mockDb), __mockDb };
});

describe("Eliminar usuario - DELETE /usuario/:id", () => {
    beforeEach(() => vi.clearAllMocks());

    it("[Test] elimina", async () => {
    
        const app = makeServer(usuarioCtrl);
        __mockDb.usuario.delete.mockResolvedValue({ id: 9 });

        const res = await request(app).delete("/usuario/9");

        expect(res.status).toBe(200);
        expect(res.body.mensaje).toBe("usuario eliminado correctamente");
        expect(res.body.data).toMatchObject({ id: 9 });
    });

    it("[Test] Error DB", async () => {
    
        const app = makeServer(usuarioCtrl);
        __mockDb.usuario.delete.mockRejectedValue(new Error("DB"));

        const res = await request(app).delete("/usuario/9");

        expect(res.status).toBe(500);
        expect(res.body.mensaje).toBe("Error al eliminar usuario");
    });
});
