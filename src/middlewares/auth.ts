import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export interface AuthPayload { id: number; email: string; }

export function sign(payload: AuthPayload) {
  return jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: "7d" });
}

export function auth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization; // Bearer xxx
  if (!header) return res.status(401).json({ message: "Missing token" });
  const token = header.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as AuthPayload;
    (req as any).user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}
