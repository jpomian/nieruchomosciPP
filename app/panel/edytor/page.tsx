import { getPosts } from '@/lib/db/posts';
import { MarkdownEditor } from '../../components/blog/MarkdownEditor';
import { PostsSidebar } from '../../components/blog/PostsSidebar';

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const posts = await getPosts();

  return (
    <main className='editor-app'>
      <PostsSidebar posts={posts} />
      <section className='workspace standalone-editor'>
        <section className='document-shell'>
          <MarkdownEditor />
        </section>
      </section>
    </main>
  );
}
