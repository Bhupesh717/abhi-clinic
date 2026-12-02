"use client"

import { AdminShell } from "@/components/admin/admin-shell"
import { BlogEditor } from "@/components/admin/blog-editor"

export default function AdminNewBlogPage() {
  return (
    <AdminShell
      description="Create a new blog post and configure its SEO metadata at the same time."
      title="Create Blog Post"
    >
      <BlogEditor />
    </AdminShell>
  )
}
