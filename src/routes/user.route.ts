// src/routes/user.route.ts
import { Router } from "express";
import { prisma } from "../lib/prisma";

const r = Router();

/**
 * GET /api/users/:userId
 * Lấy thông tin user theo id
 */
r.get("/:userId", async (req, res) => {
  const id = Number(req.params.userId);
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, fullName: true, createdAt: true },
  });
  if (!user) return res.status(404).json({ message: "Not found" });
  res.json(user);
});

/**
 * GET /api/users/:userId/photos
 * Ảnh do user tạo
 */
r.get("/:userId/photos", async (req, res) => {
  const id = Number(req.params.userId);
  const photos = await prisma.photo.findMany({
    where: { creatorId: id },
    orderBy: { createdAt: "desc" },
  });
  res.json(photos);
});

/**
 * GET /api/users/:userId/saved
 * Ảnh user đã lưu (trả về mảng Photo)
 */
r.get("/:userId/saved", async (req, res) => {
  const id = Number(req.params.userId);
  const saves = await prisma.save.findMany({
    where: { userId: id },
    include: { photo: true },
    orderBy: { createdAt: "desc" },
  });
  res.json(saves.map((s) => s.photo));
});

export default r;
