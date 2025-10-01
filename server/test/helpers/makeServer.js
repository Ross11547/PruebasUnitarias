import express from "express";

export function makeServer(...controllers) {
    const app = express();
    app.use(express.json());
    controllers.forEach(c => app.use(c));
    return app;
}
