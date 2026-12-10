import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPosts } from "@/lib/db/posts";
import { renderMarkdown } from "@/lib/markdown";
import { slugify } from "@/lib/slug";
import { formatDate, isRecent } from "@/lib/date";
import Image from "next/image";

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
  const post = await resolvePost(slug);

  if (!post) notFound();

  return (
    <main className="test-page">
      <div className="post-detail">
        <Link className="post-back" href="/blog">
          ← Blogi
        </Link>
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
                <Image
                  src={"/placeholder-user.jpg"}
                  alt={"Profil"}
                  height={20}
                  width={20}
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
      </div>
    </main>
  );
}
