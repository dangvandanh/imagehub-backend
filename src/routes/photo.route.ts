// src/routes/photo.route.ts
import { Router } from "express";
import { prisma } from "../lib/prisma";
import { auth } from "../middlewares/auth";

const r = Router();

// GET list (home)
r.get("/", async (_req, res) => {
  const photos = await prisma.photo.findMany({
    orderBy: { createdAt: "desc" },
    include: { creator: { select: { id: true, fullName: true } } },
  });
  res.json(photos);
});

// Search by name
r.get("/search", async (req, res) => {
  const q = String(req.query.q || "");
  const photos = await prisma.photo.findMany({
    where: { title: { contains: q } },  // <-- bỏ mode
    orderBy: { createdAt: "desc" },
  });
  res.json(photos);
});

// Create a photo (for testing/owner)
r.post("/", auth, async (req, res) => {
  const { title, imageUrl } = req.body;
  if (!title || !imageUrl)
    return res.status(400).json({ message: "title & imageUrl required" });
  const me = (req as any).user;
  const created = await prisma.photo.create({
    data: { title, imageUrl, creatorId: me.id },
  });
  res.json(created);
});

// Photo detail (with creator)
r.get("/:photoId", async (req, res) => {
  const id = Number(req.params.photoId);
  const photo = await prisma.photo.findUnique({
    where: { id },
    include: { creator: { select: { id: true, fullName: true } } },
  });
  if (!photo) return res.status(404).json({ message: "Not found" });
  res.json(photo);
});

// Comments list by photo id
r.get("/:photoId/comments", async (req, res) => {
  const id = Number(req.params.photoId);
  const comments = await prisma.comment.findMany({
    where: { photoId: id },
    orderBy: { createdAt: "desc" },
    include: { author: { select: { id: true, fullName: true } } },
  });
  res.json(comments);
});

// Check saved (by userId & photoId)
r.get("/:photoId/saved", async (req, res) => {
  const photoId = Number(req.params.photoId);
  const userId = Number(req.query.userId);
  if (!userId) return res.status(400).json({ message: "userId required" });
  const save = await prisma.save.findUnique({
    where: { userId_photoId: { userId, photoId } },
  });
  res.json({ saved: Boolean(save) });
});

// Add comment
r.post("/:photoId/comments", auth, async (req, res) => {
  const photoId = Number(req.params.photoId);
  const { content } = req.body;
  if (!content) return res.status(400).json({ message: "content required" });
  const me = (req as any).user;
  const created = await prisma.comment.create({
    data: { content, authorId: me.id, photoId },
  });
  res.json(created);
});

// Toggle save
r.post("/:photoId/save", auth, async (req, res) => {
  const photoId = Number(req.params.photoId);
  const me = (req as any).user;
  const key = { userId_photoId: { userId: me.id, photoId } };
  const exists = await prisma.save.findUnique({ where: key });
  if (exists) {
    await prisma.save.delete({ where: key });
    return res.json({ saved: false });
  } else {
    await prisma.save.create({ data: { userId: me.id, photoId } });
    return res.json({ saved: true });
  }
});

// Delete photo if owner
r.delete("/:photoId", auth, async (req, res) => {
  const id = Number(req.params.photoId);
  const me = (req as any).user;
  const photo = await prisma.photo.findUnique({ where: { id } });
  if (!photo) return res.status(404).json({ message: "Not found" });
  if (photo.creatorId !== me.id)
    return res.status(403).json({ message: "Not owner" });
  await prisma.comment.deleteMany({ where: { photoId: id } });
  await prisma.save.deleteMany({ where: { photoId: id } });
  await prisma.photo.delete({ where: { id } });
  res.json({ ok: true });
});

export default r;
