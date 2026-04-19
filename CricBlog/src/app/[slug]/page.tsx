import { Post } from "@/lib/data";
import DOMPurify from "isomorphic-dompurify";

const apiBaseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

const getPost = async (slug: string): Promise<Post> => {
  const res = await fetch(`${apiBaseUrl}/api/posts/${slug}`, {
    next: { revalidate: 60 },
  });
  
  if (!res.ok) {
    if (res.status === 404) return null as any;
    throw new Error("Failed to fetch post from backend API");
  }

  return res.json();
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  
  if (!post) {
    return {
      title: "Post Not Found | CricBlog",
      description: "The requested cricket article does not exist."
    };
  }

  return {
    title: `${post.title} | CricBlog`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: [{ url: post.imageUrl }],
      type: "article",
    }
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return (
      <div className="error-state">
        <h1 style={{ marginBottom: "1rem" }}>404 - Century Missed</h1>
        <p>We couldn't find the pitch or post you are looking for.</p>
        <a href="/" style={{ color: "var(--accent)", marginTop: "2rem", display: "inline-block" }}>&larr; Return to Pavilion</a>
      </div>
    );
  }

  // Safely sanitize the HTML coming from the backend to avoid XSS
  const cleanHtml = DOMPurify.sanitize(post.content);

  return (
    <article className="post-article">
      <header className="article-header">
        <span className="article-badge">{post.category}</span>
        <h1 className="article-title">{post.title}</h1>
        <div className="article-meta">
          <span>By {post.author}</span>
          <span>&bull;</span>
          <span>{new Date(post.date).toLocaleDateString()}</span>
        </div>
      </header>

      <div className="article-hero">
        <img src={post.imageUrl} alt={post.title} />
      </div>

      <div 
        className="article-content"
        dangerouslySetInnerHTML={{ __html: cleanHtml }}
      />
    </article>
  );
}
