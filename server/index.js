import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bodyParser from "body-parser";
import path from "path";
import usuario from "./controllers/usuario.js";
import carrera from "./controllers/carrera.js";
import facultad from "./controllers/facultad.js";
import materia from "./controllers/materias.js";
import rol from "./controllers/rol.js";
import githubRoutes from "./routes/github.js";
import token from "./controllers/githubToken.js";

dotenv.config();

const app = express();
const port = 3000;

app.use(cors({ origin: "*" }));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

app.use(usuario);
app.use(carrera);
app.use(facultad);
app.use(token);
app.use(materia);
app.use(rol);

app.use("/github", githubRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

app.listen(port, () => {
  console.log(`⚡️[server]: Server is running at http://localhost:${port}`);
});
