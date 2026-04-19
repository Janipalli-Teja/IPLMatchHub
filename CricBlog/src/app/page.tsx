import Link from "next/link";
import { Post } from "@/lib/data";

const getPosts = async (): Promise<Post[]> => {
  const apiBaseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const res = await fetch(`${apiBaseUrl}/api/posts`, {
    next: { revalidate: 60 },
  });
  
  if (!res.ok) {
    throw new Error("Failed to fetch posts from backend API");
  }
  
  return res.json();
};

export const metadata = {
  title: "CricBlog - Home of Cricket Fans",
  description: "Read the best cricket analysis and tournament previews curated by passionated cricket fans globally.",
};

export default async function HomePage() {
  const posts = await getPosts();

  return (
    <>
      <header className="page-header">
        <h1 className="page-title">The Pitch Report</h1>
        <p className="page-subtitle">Your premium destination for in-depth cricket analysis, stats, and tournament previews.</p>
      </header>

      <div className="posts-grid">
        {posts.map((post) => (
          <Link href={`/${post.slug}`} key={post.id} className="post-card">
            <div className="card-image-wrap">
              <img src={post.imageUrl} alt={post.title} loading="lazy" />
            </div>
            <div className="card-content">
              <span className="card-meta">{post.category} &bull; {new Date(post.date).toLocaleDateString()}</span>
              <h2 className="card-title">{post.title}</h2>
              <p className="card-desc">{post.excerpt}</p>
              <div className="card-readmore">Read Full Story</div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
