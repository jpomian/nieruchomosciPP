import type { Post } from "@/lib/db/posts";
import { slugify } from "@/lib/slug";
import { getExcerpt } from "@/lib/markdown";
import { formatDate, isRecent } from "@/lib/date";
import Image from 'next/image';
import Navbar2 from '../components/Navbar2'

import { LikeButton } from "@/app/components/blog/LikeButton";


export default function BlogList({ blogs }: { blogs: Post[] }) {
  return (
    <main className="test-page">
      <Navbar2 />
      <div className="post-list">
        <header className="post-list-head">
          <h1>Najnowsze artykuły spod parasola</h1>
        </header>

        {blogs.length === 0 ? (
          <p className="post-empty">Brak postów do wyświetlenia.</p>
        ) : (
          blogs.map((blog) => (
            <article className="post-card" key={blog.id}>
              {blog.thumbnail ? (
                <a className="post-card-thumb" href={`/blog/${slugify(blog.title)}`}>
                  <img src={blog.thumbnail} alt={blog.title} />
                </a>
              ) : null}

              <div className="post-card-body">
                <div className="post-card-meta">
                  {(!blog.published || isRecent(blog.createdAt)) && (
                    <span className={`post-card-badge ${blog.published ? "published" : "draft"}`}>
                      {blog.published ? "Nowy" : ""}
                    </span>
                  )}
                  <span>{formatDate(blog.createdAt)}</span>
                </div>

                <a className="post-card-title" href={`/blog/${slugify(blog.title)}`}>
                  {blog.title}
                </a>

                {blog.content ? (
                  <p className="post-card-excerpt">{getExcerpt(blog.content)}</p>
                ) : null}

                <footer className="post-card-footer">
                  <div className="post-card-footer-row">
                    <span className="post-card-author">
                      <Image
                        src={"/photo-ela.png"}
                        alt={"Profil"}
                        height={16}
                        width={16}
                        className="rounded-full object-cover mx-2"
                      />{" "}
                      {blog.authorId === 1 ? "Ela" : "Ola"}
                    </span>
                    <LikeButton postId={blog.id} initialLikes={blog.likes ?? 0} />
                    <a className="post-card-more" href={`/blog/${slugify(blog.title)}`}>Czytaj dalej</a>
                  </div>
                </footer>
              </div>
            </article>
          ))
        )}
      </div>
    </main>
  );
}
