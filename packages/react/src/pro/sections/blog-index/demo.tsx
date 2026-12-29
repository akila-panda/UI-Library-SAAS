"use client";

import { BlogIndex, type BlogPost } from "./index";

const posts: BlogPost[] = [
  { id: "1", featured: true, category: "Product", date: "2026-11-24", readTime: "7 min read", href: "#", title: "Introducing shared workspaces", excerpt: "Teams can now organise projects, files and conversations in one place, with permissions that follow the work.", author: { name: "Maya Chen" } },
  { id: "2", category: "Engineering", date: "2026-11-18", readTime: "9 min read", href: "#", title: "How we cut page load time by half", excerpt: "A look at the profiling, caching and bundle changes behind our fastest release yet.", author: { name: "Daniel Okoye" } },
  { id: "3", category: "Company", date: "2026-11-10", readTime: "4 min read", href: "#", title: "What we learned from our first year", excerpt: "Hiring, pricing, and the mistakes worth repeating less often.", author: { name: "Priya Nair" } },
  { id: "4", category: "Product", date: "2026-10-29", readTime: "5 min read", href: "#", title: "Keyboard shortcuts for everything", excerpt: "A new command palette and a full set of shortcuts, built for people who never leave the keyboard.", author: { name: "Maya Chen" } },
  { id: "5", category: "Engineering", date: "2026-10-21", readTime: "11 min read", href: "#", title: "Designing an API that ages well", excerpt: "Versioning, errors and pagination decisions we would make again.", author: { name: "Daniel Okoye" } },
  { id: "6", category: "Guides", date: "2026-10-12", readTime: "6 min read", href: "#", title: "A practical guide to onboarding your team", excerpt: "A checklist for the first week, the first month and the first quarter.", author: { name: "Lena Fischer" } },
  { id: "7", category: "Guides", date: "2026-10-02", readTime: "8 min read", href: "#", title: "Running better weekly reviews", excerpt: "Simple rituals that keep projects honest without adding meetings.", author: { name: "Lena Fischer" } },
  { id: "8", category: "Company", date: "2026-09-22", readTime: "3 min read", href: "#", title: "We are opening a Lisbon office", excerpt: "Why Lisbon, who we are hiring, and what it means for our customers.", author: { name: "Priya Nair" } },
];

export default function BlogIndexDemo() {
  return <BlogIndex eyebrow="Blog" title="Notes from the team" description="Product updates, engineering deep dives and guides." posts={posts} pageSize={4} />;
}
