import request from "supertest";
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@prisma/client", async () => {
    const { vi } = await import("vitest");
    const __mockDb = {
        usuario: {
            findMany: vi.fn(),
            findUnique: vi.fn(),
            findFirst: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
        },
        rol: {
            findMany: vi.fn(),
            findUnique: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn()
        },
        facultad: {
            findMany: vi.fn(),
            findUnique: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn()
        },
    };
    return { PrismaClient: vi.fn(() => __mockDb), __mockDb };
});

import usuarioCtrl from "../controllers/usuario.js";
import { makeServer } from "./helpers/makeServer.js";
import { __mockDb } from "@prisma/client";

describe("Usuario - POST /usuario", () => {
    beforeEach(() => vi.clearAllMocks());

    it("crea usuario cuando todos los campos son válidos", async () => {
        const app = makeServer(usuarioCtrl);

        const payload = {
            nombre: "Rossana",
            apellido: "Trujillo",
            telefono: "63986377",
            ci: 12345678,
            correo: "cbbe.rossanaangela.trujillo.sa@unifranz.edu.bo",
            password: "Z20Xde#fb0",
            confirmaPassword: "Z20Xde#fb0",
            idRol: 2,
            activo: true,
        };

        __mockDb.usuario.findUnique.mockResolvedValue(null);

        const creado = {
            id: 1, ...payload
        };
        __mockDb.usuario.create.mockResolvedValue(creado);

        const res = await request(app).post("/usuario").send(payload);

        expect(__mockDb.usuario.findUnique).toHaveBeenCalledWith({ where: { correo: payload.correo } });
        expect(__mockDb.usuario.create).toHaveBeenCalledWith({
            data: {
                nombre: payload.nombre,
                apellido: payload.apellido,
                telefono: payload.telefono,
                ci: payload.ci,
                correo: payload.correo,
                password: payload.password,
                idRol: payload.idRol,
                activo: payload.activo
            }
        });

        expect(res.status).toBe(201);
        expect(res.body.mensaje).toBe("Usuario agregado correctamente.");
        expect(res.body.data).toMatchObject({
            id: 1,
            nombre: "Rossana",
            correo: "cbbe.rossanaangela.trujillo.sa@unifranz.edu.bo",
            idRol: 2,
            activo: true,
        });
    });
});
