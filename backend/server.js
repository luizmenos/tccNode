import express, { json } from 'express';
import session from 'express-session';
import cors from 'cors';
import routes from "./routes/index.js";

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

app.use("/api", routes);


app.listen(3000, () => console.log('API rodando em http://localhost:3000'));

