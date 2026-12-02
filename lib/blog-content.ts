import DOMPurify from "isomorphic-dompurify"

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function formatInlineMarkdown(text: string): string {
  return escapeHtml(text).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
}

/**
 * Converts legacy Markdown blog content (used by older seeded posts) into
 * semantic HTML so both the TipTap editor and frontend renderer handle it uniformly.
 */
export function normalizeBlogContentToHtml(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ""

  // Already HTML if it starts with a common block tag or contains HTML tags
  if (/^\s*<(p|h[1-6]|ul|ol|blockquote|div|figure|img|table|hr)\b/i.test(trimmed)) {
    return trimmed
  }

  const lines = trimmed.split(/\r?\n/)
  const out: string[] = []
  let bullets: string[] = []

  const flushBullets = () => {
    if (bullets.length === 0) return
    out.push(`<ul>${bullets.map((b) => `<li>${formatInlineMarkdown(b)}</li>`).join("")}</ul>`)
    bullets = []
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) {
      flushBullets()
      continue
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      bullets.push(line.slice(2).trim())
      continue
    }

    flushBullets()

    if (line.startsWith("## ")) {
      out.push(`<h2>${formatInlineMarkdown(line.slice(3).trim())}</h2>`)
    } else if (line.startsWith("### ")) {
      out.push(`<h3>${formatInlineMarkdown(line.slice(4).trim())}</h3>`)
    } else {
      out.push(`<p>${formatInlineMarkdown(line)}</p>`)
    }
  }

  flushBullets()
  return out.join("")
}

const ALLOWED_STYLE_PROPS = new Set([
  "width",
  "height",
  "max-width",
  "text-align",
  "margin-left",
  "margin-right",
  "display",
  "object-fit",
])

let hooksConfigured = false

function ensureSanitizeHooks() {
  if (hooksConfigured) return
  hooksConfigured = true

  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "A") {
      const href = node.getAttribute("href") || ""
      if (href.startsWith("http://") || href.startsWith("https://")) {
        node.setAttribute("target", "_blank")
        node.setAttribute("rel", "noopener noreferrer")
      }
    }

    const rawStyle = node.getAttribute("style")
    if (rawStyle) {
      const safeRules = rawStyle
        .split(";")
        .map((rule) => rule.trim())
        .filter(Boolean)
        .map((rule) => {
          const colonIdx = rule.indexOf(":")
          if (colonIdx === -1) return null
          const prop = rule.slice(0, colonIdx).trim().toLowerCase()
          const val = rule.slice(colonIdx + 1).trim()
          if (!ALLOWED_STYLE_PROPS.has(prop)) return null
          // Reject CSS url() or expression() values
          if (/url\s*\(|expression\s*\(/i.test(val)) return null
          return `${prop}: ${val}`
        })
        .filter((r): r is string => r !== null)

      if (node.tagName === "IMG") {
        // Guarantee responsive safety so oversized px widths never break layout
        if (!safeRules.some((r) => r.startsWith("max-width:"))) {
          safeRules.push("max-width: 100%")
        }
        if (!safeRules.some((r) => r.startsWith("height:"))) {
          safeRules.push("height: auto")
        }
      }

      if (safeRules.length > 0) {
        node.setAttribute("style", safeRules.join("; "))
      } else {
        node.removeAttribute("style")
      }
    } else if (node.tagName === "IMG") {
      node.setAttribute("style", "max-width: 100%; height: auto")
    }
  })
}

export function sanitizeBlogHtml(raw: string): string {
  ensureSanitizeHooks()
  const html = normalizeBlogContentToHtml(raw)

  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      "p",
      "br",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "h2",
      "h3",
      "h4",
      "ul",
      "ol",
      "li",
      "blockquote",
      "a",
      "img",
      "hr",
      "code",
      "pre",
      "figure",
      "figcaption",
      "span",
      "table",
      "thead",
      "tbody",
      "tr",
      "th",
      "td",
    ],
    ALLOWED_ATTR: [
      "href",
      "target",
      "rel",
      "src",
      "alt",
      "title",
      "width",
      "height",
      "data-align",
      "style",
    ],
  })
}
