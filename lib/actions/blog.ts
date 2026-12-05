'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'

export async function createPost(input: {
  title: string
  content: string
  thumbnail: string
  authorId: number
}) {
  const title = input.title.trim()
  const url = "https://nieruchomoscipodparasolem.pl/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Flogo-transparent.14f859f3.png&w=96&q=75"
  if (!title) throw new Error('Title is required')

  const post = await prisma.post.create({
    data: {
      title,
      content: input.content,
      thumbnail: input.thumbnail || url,
      published: true,
      authorId: input.authorId,
    },
  })

  revalidatePath('/blog')
  revalidatePath('/admin')
  return { id: post.id }
}

export async function deletePost(id: number) {
  await prisma.post.delete({ where: { id } })
  revalidatePath('/blog')
  revalidatePath('/admin')
}

export async function likePost(id: number) {
  const post = await prisma.post.update({
    where: { id },
    data: { likes: { increment: 1 } },
  })
  revalidatePath('/blog')
  return { likes: post.likes }
}
