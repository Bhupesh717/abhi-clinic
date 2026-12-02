import { revalidatePath, revalidateTag } from "next/cache"
import { NextResponse, type NextRequest } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      tags?: string[]
      paths?: string[]
    }

    const tags = Array.isArray(body.tags) ? body.tags : []
    const paths = Array.isArray(body.paths) ? body.paths : []

    for (const tag of tags) {
      if (typeof tag === "string" && tag.trim()) {
        revalidateTag(tag.trim(), { expire: 0 })
      }
    }

    for (const path of paths) {
      if (typeof path === "string" && path.startsWith("/")) {
        revalidatePath(path)
      }
    }

    return NextResponse.json({ revalidated: true, tags, paths })
  } catch {
    return NextResponse.json({ revalidated: false }, { status: 400 })
  }
}
