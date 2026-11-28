import { BlogCard } from "@/features/blog/components/blog-card";
import { BLOG_POSTS } from "@/features/blog/blog-posts";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

export function BlogPage() {
  return (
    <div className="w-full bg-white">
      <header className="px-4 pb-12 pt-16 text-center sm:px-6 sm:pb-14 sm:pt-20 lg:pb-16 lg:pt-24">
        <h1
          className="text-[28px] font-bold leading-tight text-[#C8321D] sm:text-[32px]"
          style={{ fontFamily: SERIF_FONT }}
        >
          Blog
        </h1>
      </header>

      <div className="mx-auto w-full max-w-[1100px] px-4 pb-16 sm:px-6 sm:pb-20 lg:px-10">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
          {BLOG_POSTS.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </div>
  );
}
