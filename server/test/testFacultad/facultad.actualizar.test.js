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
        facultad: { update: vi.fn() }
    };
    return { PrismaClient: vi.fn(() => __mockDb), __mockDb };
});

describe("Actualizar facultad - PUT /facultad/:id", () => {
    beforeEach(() => vi.clearAllMocks());

    it("[Test] actualiza", async () => {

        const app = makeServer(facultadCtrl);
        const id = 3, body = { nombre: "Arquitectura" };
        __mockDb.facultad.update.mockResolvedValue({ id, ...body });

        const r = await request(app).put(`/facultad/${id}`).send(body);

        expect(r.status).toBe(200);
        expect(r.body.message || r.body.mensaje).toBe("facultad actualizado correctamente");
        expect(r.body.data).toMatchObject({ id, nombre: "Arquitectura" });
    });

    it("[Test] error en DB al actualizar facultad", async () => {

        const app = makeServer(facultadCtrl);
        __mockDb.facultad.update.mockRejectedValue(new Error("DB"));

        const r = await request(app).put(`/facultad/3`).send({ nombre: "X" });

        expect(r.status).toBe(500);
        expect(r.body.message || r.body.mensaje).toBe("Error al actualizar facultad");

    });
});
