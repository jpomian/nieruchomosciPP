import { prisma } from "../prisma";

export type { Post } from "../../generated/prisma/client";

export async function getPosts() {
  return prisma.post.findMany({ orderBy: { createdAt: "desc" } });
}
