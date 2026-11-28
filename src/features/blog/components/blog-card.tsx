import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "@/features/blog/blog-posts";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

export function BlogCard({ post }: { post: BlogPost }) {
  const href = `/blog/${post.slug}`;

  return (
    <Link
      href={href}
      aria-label={`Read article: ${post.title}`}
      className="group flex h-full flex-col overflow-hidden rounded-md border border-[#E6DFDA] bg-white shadow-[0_12px_30px_-22px_rgba(48,35,30,0.45)] transition-shadow hover:shadow-[0_16px_34px_-20px_rgba(48,35,30,0.5)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9A94F]"
      style={{ fontFamily: SERIF_FONT }}
    >
      <div className="relative aspect-[16/9] w-full">
        {post.slug === "complete-27-nakshatras" ? (
          <div
            aria-hidden="true"
            className="h-full w-full rounded-t-md bg-white"
          />
        ) : (
          <Image
            src={post.imageUrl}
            alt={post.imageAlt}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="rounded-t-md object-cover"
            priority
          />
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C8321D]">
          {post.category}
        </p>

        <h2 className="mt-3 text-[20px] font-bold leading-snug text-[#30231E] sm:text-[22px]">
          {post.title}
        </h2>

        <p className="mt-3 text-[13px] text-[#8E8682]">{post.publishedDate}</p>

        <p className="mt-4 text-[14px] leading-7 text-[#4A3F3A] sm:text-[15px]">
          {post.description}
        </p>

        <div className="mt-auto pt-6">
          <span className="inline-flex items-center text-[12px] font-bold uppercase tracking-[0.12em] text-[#C8321D] transition-colors group-hover:text-[#8A2E22]">
            READ MORE →
          </span>
        </div>
      </div>
    </Link>
  );
}
