export async function revalidateSiteCache(payload: {
  tags?: string[]
  paths?: string[]
}): Promise<void> {
  if (typeof window === "undefined") return
  try {
    await fetch("/api/revalidate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
  } catch {
    // Non-blocking best-effort cache invalidation
  }
}
