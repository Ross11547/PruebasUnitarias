import request from "supertest";
import { describe, it, expect, vi, beforeEach } from "vitest";
import usuarioCtrl from "../../controllers/usuario.js";
import { makeServer } from "../helpers/makeServer.js";
import { __mockDb } from "@prisma/client";

vi.mock("@prisma/client", async () => {
    const { vi } = await import("vitest");
    const __mockDb = { 
        usuario: { 
            findFirst: vi.fn() 
        }, 
        rol: {}, 
        facultad: {} 
    };
    return { PrismaClient: vi.fn(() => __mockDb), __mockDb };
});

describe("Login usuario - POST /login", () => {
    beforeEach(() => vi.clearAllMocks());

    it("[Test] faltan campos", async () => {
        
        const app = makeServer(usuarioCtrl);

        const res = await request(app).post("/login").send({ correo: "", password: "" });

        expect(res.status).toBe(400);
        expect(res.body.mensaje).toBe("El correo y el password son requeridos.");
    });

    it("[Test] Correo no institucional", async () => {
        
        const app = makeServer(usuarioCtrl);

        const res = await request(app).post("/login").send({ 
            correo: "ross@gmail.com", 
            password: "123" 
        });
        expect(res.status).toBe(400);
        expect(res.body.mensaje).toBe("El correo debe ser institucional (@unifranz.edu.bo)");
    });

    it("[Test] Credenciales incorrectas", async () => {
        
        const app = makeServer(usuarioCtrl);
        __mockDb.usuario.findFirst.mockResolvedValue(null);

        const res = await request(app).post("/login").send({ 
            correo: "cbbe.rossanaangela.trujillo.sa@unifranz.edu.bo", 
            password: "Z20Xde#fb0" 
        });
        expect(res.status).toBe(401);
        expect(res.body.mensaje).toBe("Usuario o contraseña incorrectos");
    });

    it("[Test] Login sin password y rol string", async () => {
        
        const app = makeServer(usuarioCtrl);
        const payload = { correo: "cbbe.rossanaangela.trujillo.sa@unifranz.edu.bo", password: "Z20Xde#fb0" };
        __mockDb.usuario.findFirst.mockResolvedValue({
            id: 1, 
            nombre: "Rossana", 
            correo: payload.correo, 
            password: payload.password,
            rol: { 
                nombre: "Estudiante" 
            },
            githubAuth: { 
                accessToken: "tok" 
            },
            facultad: { 
                nombre: "Ing", 
                theme: { primary: "#111" } 
            }
        });

        const res = await request(app).post("/login").send(payload);

        expect(res.status).toBe(200);
        expect(res.body.mensaje).toBe("Inicio de sesión correcto");
        expect(res.body.data.password).toBeUndefined();
        expect(res.body.data.rol).toBe("Estudiante");
        expect(res.body.data.githubAuth).toEqual({
            accessToken: "tok" 
        });
        expect(res.body.data.facultad).toMatchObject({ 
            nombre: "Ing" 
        });
    });

    it("[Test] Error en DB al iniciar sesión", async () => {
        
        const app = makeServer(usuarioCtrl);
        __mockDb.usuario.findFirst.mockRejectedValue(new Error("DB down"));

        const res = await request(app).post("/login").send({ correo: "a@unifranz.edu.bo", password: "x" });

        expect(res.status).toBe(500);
        expect(res.body.mensaje).toBe("Error al iniciar sesión");
    });
});
