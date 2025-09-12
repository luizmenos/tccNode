import express, { json } from 'express';
import session from 'express-session';
import cors from 'cors';
import routes from "./routes/index.js";
import cron from 'node-cron';
import fs from "fs";
import path from "path";

const app = express();

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));

app.use(json({ limit: "10mb" }));

app.use(session({
    secret: 'segredinho123',
    resave: false,
    saveUninitialized: true,
    cookie: {
        secure: false,
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 5 * 60 * 60 * 1000
    }
}));

cron.schedule("0 3 * * *", () => {
    const dirs = [
        path.join(process.cwd(), "entradas"),
        path.join(process.cwd(), "saidas")
    ];
    const expiration = 30 * 24 * 60 * 60 * 1000;
    const now = Date.now();

    dirs.forEach(dir => {
        if (fs.existsSync(dir)) {
            fs.readdirSync(dir).forEach(file => {
                const filePath = path.join(dir, file);
                const stats = fs.statSync(filePath);
                if (now - stats.mtimeMs > expiration) {
                    fs.unlinkSync(filePath);
                    console.log('Arq removido:', file, " da pasta", dir);
                }
            });
        }
    });
});

app.use("/api", routes);


app.listen(3000, () => console.log('API rodando em http://localhost:3000'));

