'use client'

import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import type { Post } from '@/lib/db/posts'
import { deletePost } from '@/lib/actions/blog'
import { slugify } from '@/lib/slug'
import { getExcerpt } from '@/lib/markdown'

export function PostsSidebar({ posts }: { posts: Post[] }) {
  const router = useRouter()

  const handleDelete = async (id: number) => {
    if (!window.confirm('Usunąć ten post?')) return
    try {
      await deletePost(id)
      router.refresh()
    } catch {
      window.alert('Nie udało się usunąć posta.')
    }
  }

  return (
    <aside className="posts-sidebar">
      <div className="posts-sidebar-head">
        <span>Wpisy</span>
        <span>{posts.length}</span>
      </div>

      <div className="posts-sidebar-list">
        {posts.length === 0 ? (
          <p className="posts-sidebar-empty">Brak wpisów</p>
        ) : (
          posts.map((post) => (
            <div className="post-thumb-item" key={post.id}>
              <button
                type="button"
                className="post-thumb-delete"
                aria-label={`Usuń ${post.title}`}
                title="Usuń"
                onClick={() => handleDelete(post.id)}
              >
                <Trash2 size={14} />
              </button>

              <a className="post-thumb-link" href={`/blog/${slugify(post.title)}`} title={post.title}>
                {post.thumbnail ? (
                  <img className="post-thumb-img" src={post.thumbnail} alt={post.title} />
                ) : (
                  <span className="post-thumb-placeholder">#{post.id}</span>
                )}
                <span className="post-thumb-title">{post.title}</span>
                {post.content ? (
                  <p className="post-thumb-excerpt">{getExcerpt(post.content)}</p>
                ) : null}
              </a>
            </div>
          ))
        )}
      </div>
    </aside>
  )
}
