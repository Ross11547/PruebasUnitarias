import request from "supertest";
import { describe, it, expect, vi, beforeEach } from "vitest";
import usuarioCtrl from "../../controllers/usuario.js";
import { makeServer } from "../helpers/makeServer.js";
import { __mockDb } from "@prisma/client";

vi.mock("@prisma/client", async () => {
    const { vi } = await import("vitest");
    const __mockDb = {
        usuario: {
            findUnique: vi.fn(),
            create: vi.fn()
        },
        rol: {},
        facultad: {}
    };
    return { PrismaClient: vi.fn(() => __mockDb), __mockDb };
});

describe("Crear usuario - POST /usuario", () => {
    beforeEach(() => vi.clearAllMocks());

    it("[Test] payload válido (tu formato)", async () => {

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
        __mockDb.usuario.create.mockResolvedValue({ id: 1, ...payload });

        const res = await request(app).post("/usuario").send(payload);

        expect(res.status).toBe(201);
        expect(res.body.mensaje).toBe("Usuario agregado correctamente.");
        expect(res.body.data).toMatchObject({
            id: 1,
            nombre: "Rossana",
            correo: "cbbe.rossanaangela.trujillo.sa@unifranz.edu.bo",
            idRol: 2,
            activo: true
        });
    });

    it("[Test] Faltan campos", async () => {

        const app = makeServer(usuarioCtrl);

        const res = await request(app).post("/usuario").send({ nombre: "Ross" });

        expect(res.status).toBe(400);
        expect(res.body.mensaje).toBe("Todos los campos son obligatorios.");
    });

    it("[Test] Correo inválido", async () => {

        const app = makeServer(usuarioCtrl);
        const body = {
            nombre: "R",
            apellido: "T",
            telefono: "1",
            ci: 1,
            correo: "ross@gmail.com",
            password: "a",
            confirmaPassword: "a",
            idRol: 1,
            activo: true
        };

        const res = await request(app).post("/usuario").send(body);

        expect(res.status).toBe(400);
        expect(res.body.mensaje).toBe("El correo debe ser institucional (@unifranz.edu.bo)");
    });

    it("[Test] Contraseñas no coinciden", async () => {

        const app = makeServer(usuarioCtrl);
        const body = {
            nombre: "R",
            apellido: "T",
            telefono: "1",
            ci: 1,
            correo: "cbbe.rossanaangela.trujillo.sa@unifranz.edu.bo",
            password: "a",
            confirmaPassword: "b",
            idRol: 1,
            activo: true
        };

        const res = await request(app).post("/usuario").send(body);

        expect(res.status).toBe(400);
        expect(res.body.mensaje).toBe("Las contraseñas no coinciden.");
    });

    it("[Test] CI inválido", async () => {

        const app = makeServer(usuarioCtrl);
        const body = {
            nombre: "R",
            apellido: "T",
            telefono: "1",
            ci: -10,
            correo: "cbbe.rossanaangela.trujillo.sa@unifranz.edu.bo",
            password: "a",
            confirmaPassword: "a",
            idRol: 1,
            activo: true
        };

        const res = await request(app).post("/usuario").send(body);

        expect(res.status).toBe(400);
        expect(res.body.mensaje).toBe("El CI debe ser un número válido y positivo.");
    });

    it("[Test] Correo duplicado", async () => {

        const app = makeServer(usuarioCtrl);
        const body = {
            nombre: "R",
            apellido: "T",
            telefono: "1",
            ci: 10, correo: "cbbe.rossanaangela.trujillo.sa@unifranz.edu.bo",
            password: "a", confirmaPassword: "a",
            idRol: 1,
            activo: true
        };
        __mockDb.usuario.findUnique.mockResolvedValue({ id: 9, correo: body.correo });

        const res = await request(app).post("/usuario").send(body);

        expect(res.status).toBe(400);
        expect(res.body.mensaje).toBe("El correo ingresado ya está registrado.");
    });

    it("[Test] Error DB al crear", async () => {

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
        __mockDb.usuario.create.mockRejectedValue(new Error("DB down"));

        const res = await request(app).post("/usuario").send(payload);

        expect(res.status).toBe(500);
        expect(res.body.mensaje).toBe("Error al agregar usuario.");
    });
});
