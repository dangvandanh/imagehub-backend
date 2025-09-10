import * as dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import morgan from "morgan";

import authRouter from "./routes/auth.route";
import photoRouter from "./routes/photo.route";
import userRouter from "./routes/user.route";

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (_, res) => res.json({ ok: true, service: "imagehub" }));
app.use("/api/auth", authRouter);
app.use("/api/photos", photoRouter);
app.use("/api/users", userRouter);

const PORT = Number(process.env.PORT) || 4000;
app.listen(PORT, () => console.log(`API running http://localhost:${PORT}`));
