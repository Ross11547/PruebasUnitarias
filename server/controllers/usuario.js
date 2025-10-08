import express from "express";
import { PrismaClient } from "@prisma/client";

const app = express();
const prisma = new PrismaClient();

app.get("/usuario", async (req, res) => {
  try {
    const usuario = await prisma.usuario.findMany({});

    res.json({
      data: usuario,
      mensaje: "usuarios obtenidos correctamente",
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al traer los usuarios",
      error: error.message,
    });
  }
});

app.get("/usuario/:id", async (req, res) => {
  try {
    const usuario = await prisma.usuario.findUnique({
      where: {
        id: Number(req.params.id),
      },
    });

    res.json({
      data: usuario,
      mensaje: "usuario obtenido correctamente",
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al traer el usuario",
      error: error.message,
    });
  }
});

app.post("/usuario", async (req, res) => {
  try {
    const {
      nombre,
      apellido,
      telefono,
      ci,
      correo,
      password,
      confirmaPassword,
      idRol,
      activo,
    } = req.body;

    if (
      !nombre ||
      !apellido ||
      !telefono ||
      !ci ||
      !correo ||
      !password ||
      !confirmaPassword ||
      idRol === undefined ||
      activo === undefined
    ) {
      res.status(400).json({
        mensaje: "Todos los campos son obligatorios.",
      });
      return;
    }

    const correoValidado = /^[a-zA-Z0-9._%+-]+@unifranz\.edu\.bo$/i;
    if (!correoValidado.test(correo)) {
      res.status(400).json({
        mensaje: "El correo debe ser institucional (@unifranz.edu.bo)",
      });
      return;
    }

    if (password !== confirmaPassword) {
      res.status(400).json({
        mensaje: "Las contraseñas no coinciden.",
      });
      return;
    }

    if (typeof ci !== "number" || ci <= 0) {
      res.status(400).json({
        mensaje: "El CI debe ser un número válido y positivo.",
      });
      return;
    }

    const usuarioExis = await prisma.usuario.findUnique({
      where: {
        correo,
      },
    });

    if (usuarioExis) {
      res.status(400).json({
        mensaje: "El correo ingresado ya está registrado.",
      });
      return;
    }

    const usuarioCreado = await prisma.usuario.create({
      data: {
        nombre,
        apellido,
        telefono,
        ci,
        correo,
        password,
        idRol,
        activo,
      },
    });

    res.status(201).json({
      mensaje: "Usuario agregado correctamente.",
      data: usuarioCreado,
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al agregar usuario.",
      error: error.message,
    });
  }
});

app.put("/usuario/:id", async (req, res) => {
  try {
    const usuario = await prisma.usuario.update({
      where: {
        id: Number(req.params.id),
      },
      data: req.body,
    });

    res.json({
      data: usuario,
      mensaje: "usuario actualizado correctamente",
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al actualizar usuario",
      error: error.message,
    });
  }
});

app.delete("/usuario/:id", async (req, res) => {
  try {
    const usuario = await prisma.usuario.delete({
      where: {
        id: Number(req.params.id),
      },
    });

    res.json({
      data: usuario,
      mensaje: "usuario eliminado correctamente",
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al eliminar usuario",
      error: error.message,
    });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { correo, password } = req.body;

    if (!correo || !password) {
      return res.status(400).json({ mensaje: "El correo y el password son requeridos." });
    }

    const correoValidado = /^[a-zA-Z0-9._%+-]+@unifranz.edu.bo$/;

    if (!correoValidado.test(correo)) {
      return res.status(400).json({ mensaje: "El correo debe ser institucional (@unifranz.edu.bo)" });
    }

    const login = await prisma.usuario.findFirst({
      where: {
        correo,
        password,
      },
      include: {
        rol: true,
        githubAuth: {
          select: {
            accessToken: true
          }
        },
        facultad: {
          select: {
            nombre: true,
            theme: true
          }
        }
      },
    });

    if (!login) {
      return res.status(401).json({ mensaje: "Usuario o contraseña incorrectos" });
    }

    const { password: _password, ...userWithoutPassword } = login;

    return res.status(200).json({
      mensaje: "Inicio de sesión correcto",
      data: {
        ...userWithoutPassword,
        rol: login.rol.nombre,
      },
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      mensaje: "Error al iniciar sesión",
    });
  }
});

export default app;
