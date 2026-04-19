import { NextResponse } from "next/server";
import { posts } from "@/lib/data";

export async function GET() {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 800));

  // Return list (exclude heavy content body for fast listing)
  const previewPosts = posts.map(({ content, ...rest }) => rest);
  
  return NextResponse.json(previewPosts);
}
