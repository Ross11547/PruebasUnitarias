import request from "supertest";
import { describe, it, expect, vi, beforeEach } from "vitest";
import rolCtrl from "../../controllers/rol.js";
import { makeServer } from "../helpers/makeServer.js";
import { __mockDb } from "@prisma/client";

vi.mock("@prisma/client", async () => {
    const { vi } = await import("vitest");
    const __mockDb = {
        usuario: {},
        rol: { update: vi.fn() },
        facultad: {}
    };
    return { PrismaClient: vi.fn(() => __mockDb), __mockDb };
});


describe("rol.actualizar - PUT /rol/:id", () => {
    beforeEach(() => vi.clearAllMocks());

    it("[Test] Actualizar rol", async () => {

        const app = makeServer(rolCtrl);
        const id = 10, body = {
            nombre: "Estudiante"
        };
        __mockDb.rol.update.mockResolvedValue({ id, ...body });

        const r = await request(app).put(`/rol/${id}`).send(body);

        expect(r.status).toBe(200);
        expect(r.body.message).toBe("rol actualizado correctamente");
        expect(r.body.data).toMatchObject({
            id,
            nombre: "Estudiante"
        });
    });

    it("[Test] error DB", async () => {

        const app = makeServer(rolCtrl);
        __mockDb.rol.update.mockRejectedValue(new Error("DB"));

        const r = await request(app).put(`/rol/1`).send({
            nombre: "Docente"
        });

        expect(r.status).toBe(500);
        expect(r.body.message).toBe("Error al actualizar rol");

    });
});
