import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPosts } from "@/lib/db/posts";
import { renderMarkdown } from "@/lib/markdown";
import { slugify } from "@/lib/slug";
import { formatDate, isRecent } from "@/lib/date";
import Image from "next/image";
import { House, Scroll } from 'lucide-react'



export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

async function resolvePost(slug: string) {
  const posts = await getPosts();
  return posts.find((post) => slugify(post.title) === slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await resolvePost(slug);
  return { title: post ? post.title : "Post" };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const posts = await getPosts();
  const post = posts.find((p) => slugify(p.title) === slug);

  if (!post) notFound();

  const related = posts.filter((p) => p.id !== post.id).slice(0, 3);

  return (
    <main className="test-page">
      <div className="post-detail">
        <div className="flex flex-row items-center justify-center gap-12 font-bold my-4">
          <Link className="post-back inline-flex items-center gap-1.5" href="/">
            <House className="h-4 w-4" />
            Strona główna
          </Link>
          <Link className="post-back inline-flex items-center gap-1.5" href="/blog">
            <Scroll className="h-4 w-4" />
            Blogi
          </Link>
        </div>
        <article className="post-card">
          {post.thumbnail ? (
            <div className="post-card-thumb post-card-thumb--detail">
              <img src={post.thumbnail} alt={post.title} />
            </div>
          ) : null}

          <div className="post-card-body">
            <div className="post-card-meta">
              {(!post.published || isRecent(post.createdAt)) && (
                <span
                  className={`post-card-badge ${post.published ? "published" : "draft"}`}
                >
                  {post.published ? "Nowy" : "Wersja robocza"}
                </span>
              )}
              <span>{formatDate(post.createdAt)}</span>
              <span className="flex flex-row justify-start">
                Napisano przez
                <Image
                  src={"/photo-ela.png"}
                  alt={"Profil"}
                  height={16}
                  width={16}
                  className="rounded-full object-cover mx-2"
                />{" "}
                 {post.authorId === 1 ? "Ela" : "Ola"}
              </span>
            </div>

            <h1 className="post-detail-title">{post.title}</h1>

            {post.content ? (
              <div
                className="post-card-content"
                dangerouslySetInnerHTML={{
                  __html: renderMarkdown(post.content),
                }}
              />
            ) : null}

            <footer className="post-card-footer"></footer>
          </div>
        </article>

        {related.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold text-[#507b6b] mb-4">Czytaj dalej</h2>
            <div className="flex flex-row gap-4">
              {related.map((p) => (
                <Link
                  key={p.id}
                  href={`/blog/${slugify(p.title)}`}
                  className="group flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow"
                >
                  {p.thumbnail ? (
                    <div className="relative h-36 w-full overflow-hidden bg-gray-100">
                      <img src={p.thumbnail} alt={p.title} className="h-full w-full object-cover" />
                    </div>
                  ) : null}
                  <div className="p-3">
                    <span className="line-clamp-2 text-sm font-semibold text-gray-800 transition-colors group-hover:text-[#028965]">
                      {p.title}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
