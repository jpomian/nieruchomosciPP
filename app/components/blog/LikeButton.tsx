'use client'

import { useState } from 'react'
import { Heart } from 'lucide-react'
import { likePost } from '@/lib/actions/blog'

export function LikeButton({ postId, initialLikes }: { postId: number; initialLikes: number }) {
  const [likes, setLikes] = useState(initialLikes)
  const [pending, setPending] = useState(false)

  const handleLike = async () => {
    if (pending) return
    setPending(true)
    setLikes((n) => n + 1)
    try {
      const result = await likePost(postId)
      if (result && typeof result.likes === 'number') setLikes(result.likes)
    } catch {
      setLikes((n) => n - 1)
    } finally {
      setPending(false)
    }
  }

  return (
    <button
      type="button"
      className="like-button"
      onClick={handleLike}
      disabled={pending}
      aria-label="Polub"
      title="Polub"
    >
      <Heart className="post-heart" size={12} />
      {likes}
    </button>
  )
}
