export interface BlogPost {
  slug: string;
  category: string;
  title: string;
  publishedDate: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  introImageUrl: string;
  introImageAlt: string;
}

export const BLOG_POSTS: ReadonlyArray<BlogPost> = [
  {
    slug: "complete-27-nakshatras",
    category: "VEDIC ASTROLOGY",
    title:
      "Complete 27 Nakshatras in Vedic Astrology: Sacred Shlokas, Pāda Doṣa Rules, Totems & Remedies",
    publishedDate: "November 18, 2026",
    description:
      "The Inviolable Celestial Compass of Vedic Cosmic Wisdom. The 27 Cosmic Mansions (Nakṣatras) orchestrating the karmic wheel across the Vedic night sky. You are not finding the nakshatra, it is the nakshatra finding you based on your previous birth’s karmas.",
    imageUrl:
      "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1200&q=80",
    imageAlt:
      "Milky Way stretching across a star-filled night sky above a dark mountain silhouette",
    introImageUrl:
      "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1400&q=80",
    introImageAlt:
      "The Andromeda Galaxy with a bright galactic core and visible spiral arms against a star-filled sky",
  },
];

export function getBlogPostBySlug(slug: string) {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
