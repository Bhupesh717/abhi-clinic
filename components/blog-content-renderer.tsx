import { sanitizeBlogHtml } from "@/lib/blog-content"

/**
 * Safely renders rich HTML blog content (including pasted HTML & custom-sized
 * inline images) inside a layout-proof container that prevents horizontal overflow.
 */
export function BlogContentRenderer({ content }: { content: string }) {
  const safeHtml = sanitizeBlogHtml(content)

  return (
    <div
      className={
        "mt-8 max-w-full overflow-x-hidden break-words text-sm leading-7 text-foreground/85 sm:text-base sm:leading-8 " +
        "[&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-primary sm:[&_h2]:text-3xl " +
        "[&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:font-serif [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-primary sm:[&_h3]:text-2xl " +
        "[&_h4]:mt-5 [&_h4]:mb-2 [&_h4]:font-semibold [&_h4]:text-primary " +
        "[&_p]:my-3.5 " +
        "[&_strong]:font-semibold [&_strong]:text-primary " +
        "[&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 " +
        "[&_ul]:my-4 [&_ul]:list-disc [&_ul]:space-y-2.5 [&_ul]:rounded-2xl [&_ul]:border [&_ul]:border-border/70 [&_ul]:bg-card [&_ul]:py-5 [&_ul]:pr-5 [&_ul]:pl-9 sm:[&_ul]:py-6 sm:[&_ul]:pr-6 sm:[&_ul]:pl-10 " +
        "[&_ol]:my-4 [&_ol]:list-decimal [&_ol]:space-y-2.5 [&_ol]:rounded-2xl [&_ol]:border [&_ol]:border-border/70 [&_ol]:bg-card [&_ol]:py-5 [&_ol]:pr-5 [&_ol]:pl-9 " +
        "[&_li]:text-foreground/85 " +
        "[&_blockquote]:my-5 [&_blockquote]:rounded-r-xl [&_blockquote]:border-l-4 [&_blockquote]:border-primary/40 [&_blockquote]:bg-muted/30 [&_blockquote]:px-5 [&_blockquote]:py-3.5 [&_blockquote]:italic [&_blockquote]:text-muted-foreground " +
        "[&_img]:my-6 [&_img]:max-w-full [&_img]:rounded-2xl [&_img]:border [&_img]:border-border/80 [&_img]:shadow-xs " +
        "[&_hr]:my-8 [&_hr]:border-border " +
        "[&_table]:my-6 [&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_table]:border-collapse [&_th]:border [&_th]:border-border [&_th]:bg-muted/40 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_td]:border [&_td]:border-border [&_td]:px-3 [&_td]:py-2"
      }
      dangerouslySetInnerHTML={{ __html: safeHtml }}
    />
  )
}
