import { Router } from "express";
import { prisma } from "../lib/prisma";
import bcrypt from "bcrypt";
import { z } from "zod";
import { sign } from "../middlewares/auth";


const r = Router();


const RegisterDto = z.object({
email: z.string().email(),
password: z.string().min(6),
fullName: z.string().min(1),
});


r.post("/register", async (req, res) => {
const parse = RegisterDto.safeParse(req.body);
if (!parse.success) return res.status(400).json(parse.error.flatten());
const { email, password, fullName } = parse.data;
const exists = await prisma.user.findUnique({ where: { email } });
if (exists) return res.status(409).json({ message: "Email already used" });
const hash = await bcrypt.hash(password, 10);
const user = await prisma.user.create({ data: { email, password: hash, fullName } });
const token = sign({ id: user.id, email: user.email });
res.json({ token, user: { id: user.id, email, fullName } });
});


r.post("/login", async (req, res) => {
const { email, password } = req.body;
const user = await prisma.user.findUnique({ where: { email } });
if (!user) return res.status(401).json({ message: "Invalid email/password" });
const ok = await bcrypt.compare(password, user.password);
if (!ok) return res.status(401).json({ message: "Invalid email/password" });
const token = sign({ id: user.id, email: user.email });
res.json({ token, user: { id: user.id, email: user.email, fullName: user.fullName } });
});


export default r;