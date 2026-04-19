import { NextResponse } from "next/server";
import { posts } from "@/lib/data";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 600));

  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);

  if (!post) {
    return new NextResponse("Post not found", { status: 404 });
  }

  return NextResponse.json(post);
}
