import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GitRescue — Interactive Git Command Builder & Undo Guide",
  description: "Pick your Git problem — undo a commit, recover a deleted branch, stash, force-push safely — and get the exact commands with a danger rating. Free, no sign-up, 100% client-side.",
  keywords: ["git undo commit","git commands","git reflog recover","git cheat sheet","git help"],
  openGraph: {
    title: "GitRescue — Fix Any Git Mistake",
    description: "Pick your situation, copy the exact safe commands. Free and private.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-100 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
