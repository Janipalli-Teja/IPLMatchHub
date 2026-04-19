import { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "CricBlog - The Premium Cricket Experience",
  description: "Read the latest news, analysis, and deep dives about world cricket.",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <nav className="navbar">
          <div className="container nav-content">
            <a href="/" className="logo">Cric<span>Blog</span></a>
            <ul className="nav-links">
              <li><a href="/">Latest Posts</a></li>
              <li><a href="/about">About</a></li>
            </ul>
          </div>
        </nav>
        
        <main className="container wrapper">
          {children}
        </main>

        <footer className="site-footer">
          <div className="container">
            <p>&copy; {new Date().getFullYear()} CricBlog. Built for true fans.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
