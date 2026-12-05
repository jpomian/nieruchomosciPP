import { getPosts } from "@/lib/db/posts";
import BlogList from "./BlogList";

export default async function BlogListPage() {
  const posts = await getPosts();
  return <BlogList blogs={posts} />;
}
