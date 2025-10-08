import request from "supertest";
import { describe, it, expect, vi, beforeEach } from "vitest";
import usuarioCtrl from "../../controllers/usuario.js";
import { makeServer } from "../helpers/makeServer.js";
import { __mockDb } from "@prisma/client";

vi.mock("@prisma/client", async () => {
    const { vi } = await import("vitest");
    const __mockDb = { 
        usuario: { 
            update: vi.fn() 
        }, 
        rol: {}, 
        facultad: {} 
    };
    return { PrismaClient: vi.fn(() => __mockDb), __mockDb };
});

describe("Actualizar usuario - PUT /usuario/:id", () => {
    beforeEach(() => vi.clearAllMocks());

    it("[Test] Actualizar usuario", async () => {
        
        const app = makeServer(usuarioCtrl);
        const id = 7, body = { nombre: "Ross" };
        __mockDb.usuario.update.mockResolvedValue({ id, ...body });

        const res = await request(app).put(`/usuario/${id}`).send(body);

        expect(res.status).toBe(200);
        expect(res.body.mensaje).toBe("usuario actualizado correctamente");
        expect(res.body.data).toMatchObject({ id, nombre: "Ross" });
    });

    it("[Test] Error al actualizar en la BD ", async () => {
        
        const app = makeServer(usuarioCtrl);
        __mockDb.usuario.update.mockRejectedValue(new Error("DB"));

        const res = await request(app).put(`/usuario/7`).send({ nombre: "Ross" });

        expect(res.status).toBe(500);
        expect(res.body.mensaje).toBe("Error al actualizar usuario");
    });
});
