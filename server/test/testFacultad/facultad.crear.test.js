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
        facultad: { create: vi.fn() }
    };
    return { PrismaClient: vi.fn(() => __mockDb), __mockDb };
});

describe("facultad.crear (POST /facultad)", () => {
    beforeEach(() => vi.clearAllMocks());

    it("[Test] crea → [Assert] 200 y devuelto", async () => {

        const app = makeServer(facultadCtrl);
        const body = { nombre: "Ingeniería", theme: { primary: "#112233", secondary: "#445566" } };
        __mockDb.facultad.create.mockResolvedValue({ id: 10, ...body });

        const res = await request(app).post("/facultad").send(body);

        expect(res.status).toBe(200);
        expect(res.body.message || res.body.mensaje).toBe("facultad creado correctamente");
        expect(res.body.data).toMatchObject({
            id: 10,
            nombre: "Ingeniería"
        });
        expect(res.body.data.theme).toMatchObject({ primary: "#112233" });
    });

    it("[Test] error DB → [Assert] 500", async () => {

        const app = makeServer(facultadCtrl);
        __mockDb.facultad.create.mockRejectedValue(new Error("DB"));

        const res = await request(app).post("/facultad").send({ nombre: "X" });

        expect(res.status).toBe(500);
        expect(res.body.message || res.body.mensaje).toBe("Error al agregar facultad");

    });
});
