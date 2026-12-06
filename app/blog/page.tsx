import { getPosts } from "@/lib/db/posts";
import BlogList from "./BlogList";

export const dynamic = "force-dynamic";

export default async function BlogListPage() {
  const posts = await getPosts();
  return <BlogList blogs={posts} />;
}
