"use client"

import ImageExtension from "@tiptap/extension-image"
import LinkExtension from "@tiptap/extension-link"
import Placeholder from "@tiptap/extension-placeholder"
import TextAlign from "@tiptap/extension-text-align"
import Underline from "@tiptap/extension-underline"
import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Quote,
  Redo,
  RemoveFormatting,
  Trash2,
  Underline as UnderlineIcon,
  Undo,
  Unlink,
  Upload,
} from "lucide-react"
import { useEffect, useState, type ChangeEvent } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { normalizeBlogContentToHtml } from "@/lib/blog-content"
import { uploadAdminImage } from "@/lib/blogs"
import { cn } from "@/lib/utils"

type ImageAlign = "left" | "center" | "right"

function buildImageStyle(width?: string | null, height?: string | null, align?: string | null): string {
  const styles: string[] = ["max-width: 100%", "display: block"]

  const cleanWidth = width?.trim()
  if (cleanWidth) {
    styles.push(`width: ${/^\d+$/.test(cleanWidth) ? `${cleanWidth}px` : cleanWidth}`)
  }

  const cleanHeight = height?.trim()
  if (cleanHeight && cleanHeight !== "auto") {
    styles.push(`height: ${/^\d+$/.test(cleanHeight) ? `${cleanHeight}px` : cleanHeight}`)
    styles.push("object-fit: cover")
  } else {
    styles.push("height: auto")
  }

  if (align === "center") {
    styles.push("margin-left: auto", "margin-right: auto")
  } else if (align === "right") {
    styles.push("margin-left: auto", "margin-right: 0")
  } else {
    styles.push("margin-left: 0", "margin-right: auto")
  }

  return styles.join("; ")
}

const ResizableImage = ImageExtension.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: "100%",
        parseHTML: (el) => el.getAttribute("data-width") || el.style.width || el.getAttribute("width") || "100%",
        renderHTML: (attrs) => ({ "data-width": attrs.width || "100%" }),
      },
      height: {
        default: "auto",
        parseHTML: (el) => el.getAttribute("data-height") || el.style.height || el.getAttribute("height") || "auto",
        renderHTML: (attrs) => ({ "data-height": attrs.height || "auto" }),
      },
      align: {
        default: "center",
        parseHTML: (el) => el.getAttribute("data-align") || "center",
        renderHTML: (attrs) => ({
          "data-align": attrs.align || "center",
          style: buildImageStyle(attrs.width, attrs.height, attrs.align),
        }),
      },
    }
  },
})

function ToolbarBtn({
  active = false,
  onClick,
  title,
  children,
}: {
  active?: boolean
  onClick: () => void
  title: string
  children: React.ReactNode
}) {
  return (
    <button
      aria-label={title}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-lg border text-xs transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-transparent bg-transparent text-foreground/80 hover:border-border hover:bg-muted"
      )}
      onClick={onClick}
      title={title}
      type="button"
    >
      {children}
    </button>
  )
}

export function RichTextEditor({
  value,
  onChange,
}: {
  value: string
  onChange: (html: string) => void
}) {
  const [showImageModal, setShowImageModal] = useState(false)
  const [imgUrl, setImgUrl] = useState("")
  const [imgAlt, setImgAlt] = useState("")
  const [imgWidth, setImgWidth] = useState("100%")
  const [imgHeight, setImgHeight] = useState("auto")
  const [imgAlign, setImgAlign] = useState<ImageAlign>("center")
  const [uploadingImg, setUploadingImg] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const [selectedImgAttrs, setSelectedImgAttrs] = useState<{
    width: string
    height: string
    align: ImageAlign
  } | null>(null)

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
      }),
      Underline,
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-primary underline underline-offset-2",
        },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      ResizableImage.configure({
        inline: false,
        allowBase64: false,
      }),
      Placeholder.configure({
        placeholder:
          "Write or paste formatted content directly (from Word, Google Docs, or web)...",
      }),
    ],
    content: normalizeBlogContentToHtml(value),
    editorProps: {
      attributes: {
        class:
          "min-h-[340px] max-w-none px-4 py-3 text-sm leading-7 text-foreground outline-none " +
          "[&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-primary " +
          "[&_h3]:mt-4 [&_h3]:mb-2 [&_h3]:font-serif [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-primary " +
          "[&_p]:my-2 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 " +
          "[&_li]:my-1 [&_blockquote]:my-3 [&_blockquote]:border-l-4 [&_blockquote]:border-primary/40 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-muted-foreground " +
          "[&_img]:my-4 [&_img]:rounded-xl [&_img]:border [&_img]:border-border/70 [&_img.ProseMirror-selectednode]:ring-2 [&_img.ProseMirror-selectednode]:ring-primary",
      },
      handlePaste: (_view, event) => {
        const files = event.clipboardData?.files
        if (files && files.length > 0 && files[0].type.startsWith("image/")) {
          event.preventDefault()
          void handlePastedImage(files[0])
          return true
        }
        return false
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML())
    },
    onSelectionUpdate: ({ editor: ed }) => {
      if (ed.isActive("image")) {
        const attrs = ed.getAttributes("image")
        setSelectedImgAttrs({
          width: String(attrs.width || "100%"),
          height: String(attrs.height || "auto"),
          align: (attrs.align as ImageAlign) || "center",
        })
      } else {
        setSelectedImgAttrs(null)
      }
    },
  })

  // Sync if initial value changes externally (e.g., loading an existing blog)
  useEffect(() => {
    if (!editor) return
    const normalized = normalizeBlogContentToHtml(value)
    if (normalized && editor.getHTML() !== normalized && editor.isEmpty) {
      editor.commands.setContent(normalized)
    }
  }, [editor, value])

  async function handlePastedImage(file: File) {
    if (!editor) return
    setUploadingImg(true)
    setUploadError(null)
    try {
      const res = await uploadAdminImage(file, "blogs")
      editor
        .chain()
        .focus()
        .setImage({
          src: res.url,
          alt: file.name.replace(/\.[^.]+$/, ""),
        })
        .updateAttributes("image", { width: "100%", height: "auto", align: "center" })
        .run()
    } catch {
      setUploadError("Pasted image upload failed.")
    } finally {
      setUploadingImg(false)
    }
  }

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setUploadingImg(true)
    setUploadError(null)
    try {
      const res = await uploadAdminImage(file, "blogs")
      setImgUrl(res.url)
      if (!imgAlt) {
        setImgAlt(file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "))
      }
    } catch {
      setUploadError("Image upload failed. Please try another image (max 5MB).")
    } finally {
      setUploadingImg(false)
    }
  }

  function handleInsertImage() {
    if (!editor || !imgUrl.trim()) return
    editor
      .chain()
      .focus()
      .setImage({
        src: imgUrl.trim(),
        alt: imgAlt.trim() || "Article image",
      })
      .updateAttributes("image", {
        width: imgWidth.trim() || "100%",
        height: imgHeight.trim() || "auto",
        align: imgAlign,
      })
      .run()

    setShowImageModal(false)
    setImgUrl("")
    setImgAlt("")
    setImgWidth("100%")
    setImgHeight("auto")
    setImgAlign("center")
  }

  function updateSelectedImage(patch: Partial<{ width: string; height: string; align: ImageAlign }>) {
    if (!editor || !selectedImgAttrs) return
    const next = { ...selectedImgAttrs, ...patch }
    setSelectedImgAttrs(next)
    editor.chain().focus().updateAttributes("image", next).run()
  }

  function handleSetLink() {
    if (!editor) return
    const prevUrl = editor.getAttributes("link").href as string | undefined
    const url = window.prompt("Enter link URL (https://... or /booking):", prevUrl || "https://")
    if (url === null) return
    if (url.trim() === "") {
      editor.chain().focus().unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run()
  }

  if (!editor) {
    return (
      <div className="flex min-h-[380px] items-center justify-center rounded-xl border border-input bg-background">
        <Loader2 className="size-5 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-input bg-background">
      {/* Main Formatting Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-border bg-muted/30 px-2.5 py-2">
        <ToolbarBtn
          onClick={() => editor.chain().focus().undo().run()}
          title="Undo"
        >
          <Undo className="size-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().redo().run()}
          title="Redo"
        >
          <Redo className="size-3.5" />
        </ToolbarBtn>

        <span className="mx-1 h-5 w-px bg-border" />

        <ToolbarBtn
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          title="Heading 2"
        >
          <Heading2 className="size-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("heading", { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          title="Heading 3"
        >
          <Heading3 className="size-3.5" />
        </ToolbarBtn>

        <span className="mx-1 h-5 w-px bg-border" />

        <ToolbarBtn
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
          title="Bold"
        >
          <Bold className="size-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          title="Italic"
        >
          <Italic className="size-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          title="Underline"
        >
          <UnderlineIcon className="size-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          title="Quote"
        >
          <Quote className="size-3.5" />
        </ToolbarBtn>

        <span className="mx-1 h-5 w-px bg-border" />

        <ToolbarBtn
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          title="Bullet List"
        >
          <List className="size-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          title="Numbered List"
        >
          <ListOrdered className="size-3.5" />
        </ToolbarBtn>

        <span className="mx-1 h-5 w-px bg-border" />

        <ToolbarBtn
          active={editor.isActive({ textAlign: "left" })}
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
          title="Align Left"
        >
          <AlignLeft className="size-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive({ textAlign: "center" })}
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
          title="Align Center"
        >
          <AlignCenter className="size-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive({ textAlign: "right" })}
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
          title="Align Right"
        >
          <AlignRight className="size-3.5" />
        </ToolbarBtn>

        <span className="mx-1 h-5 w-px bg-border" />

        <ToolbarBtn
          active={editor.isActive("link")}
          onClick={handleSetLink}
          title="Add or Edit Link"
        >
          <Link2 className="size-3.5" />
        </ToolbarBtn>
        {editor.isActive("link") && (
          <ToolbarBtn
            onClick={() => editor.chain().focus().unsetLink().run()}
            title="Remove Link"
          >
            <Unlink className="size-3.5" />
          </ToolbarBtn>
        )}

        <ToolbarBtn
          onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
          title="Clear Formatting"
        >
          <RemoveFormatting className="size-3.5" />
        </ToolbarBtn>

        <span className="mx-1 h-5 w-px bg-border" />

        <Button
          className="h-8 gap-1.5 rounded-lg px-2.5 text-xs"
          onClick={() => setShowImageModal((s) => !s)}
          size="sm"
          type="button"
          variant={showImageModal ? "default" : "outline"}
        >
          <ImagePlus className="size-3.5" /> Insert Image
        </Button>
      </div>

      {/* Inline Insert Image Drawer */}
      {showImageModal && (
        <div className="space-y-3 border-b border-border bg-[#faf8f2] p-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-primary">
              Insert Image Inside Content (with Custom Dimensions)
            </p>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-primary/30 bg-white px-3 py-1 font-semibold text-primary hover:bg-muted">
              <Upload className="size-3.5" />
              {uploadingImg ? "Uploading..." : "Upload Image"}
              <input
                accept="image/*"
                className="hidden"
                disabled={uploadingImg}
                onChange={handleFileSelect}
                type="file"
              />
            </label>
          </div>

          {uploadError && (
            <p className="text-destructive">{uploadError}</p>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              className="h-8 bg-white text-xs"
              onChange={(e) => setImgUrl(e.target.value)}
              placeholder="Image URL (or click Upload Image above)"
              value={imgUrl}
            />
            <Input
              className="h-8 bg-white text-xs"
              onChange={(e) => setImgAlt(e.target.value)}
              placeholder="Alt text (for SEO & accessibility)"
              value={imgAlt}
            />
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1">
              <span className="block text-[11px] font-medium text-muted-foreground">
                Quick Width
              </span>
              <div className="inline-flex rounded-lg border border-border bg-white p-0.5">
                {["25%", "50%", "75%", "100%"].map((preset) => (
                  <button
                    className={cn(
                      "rounded-md px-2 py-1 text-[11px] font-semibold",
                      imgWidth === preset
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-primary"
                    )}
                    key={preset}
                    onClick={() => setImgWidth(preset)}
                    type="button"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="w-28 space-y-1">
              <label className="block text-[11px] font-medium text-muted-foreground">
                Custom Width
              </label>
              <Input
                className="h-8 bg-white text-xs"
                onChange={(e) => setImgWidth(e.target.value)}
                placeholder="e.g. 400px or 60%"
                value={imgWidth}
              />
            </div>

            <div className="w-28 space-y-1">
              <label className="block text-[11px] font-medium text-muted-foreground">
                Height
              </label>
              <Input
                className="h-8 bg-white text-xs"
                onChange={(e) => setImgHeight(e.target.value)}
                placeholder="auto or 320px"
                value={imgHeight}
              />
            </div>

            <div className="space-y-1">
              <span className="block text-[11px] font-medium text-muted-foreground">
                Alignment
              </span>
              <div className="inline-flex rounded-lg border border-border bg-white p-0.5">
                {(["left", "center", "right"] as const).map((a) => (
                  <button
                    className={cn(
                      "rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize",
                      imgAlign === a
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-primary"
                    )}
                    key={a}
                    onClick={() => setImgAlign(a)}
                    type="button"
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>

            <div className="ml-auto flex gap-2">
              <Button
                className="h-8 rounded-full text-xs"
                onClick={() => setShowImageModal(false)}
                size="sm"
                type="button"
                variant="outline"
              >
                Cancel
              </Button>
              <Button
                className="h-8 rounded-full text-xs"
                disabled={!imgUrl.trim() || uploadingImg}
                onClick={handleInsertImage}
                size="sm"
                type="button"
              >
                Insert Into Article
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Selected Image Resize & Alignment Bar */}
      {selectedImgAttrs && (
        <div className="flex flex-wrap items-center gap-3 border-b border-border bg-primary/5 px-3 py-2 text-xs">
          <span className="font-semibold text-primary">Selected Image:</span>
          <div className="inline-flex rounded-lg border border-border bg-white p-0.5">
            {["25%", "50%", "75%", "100%"].map((preset) => (
              <button
                className={cn(
                  "rounded-md px-2 py-0.5 text-[11px] font-semibold",
                  selectedImgAttrs.width === preset
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-primary"
                )}
                key={preset}
                onClick={() => updateSelectedImage({ width: preset })}
                type="button"
              >
                {preset}
              </button>
            ))}
          </div>
          <Input
            aria-label="Selected image width"
            className="h-7 w-24 bg-white text-xs"
            onChange={(e) => updateSelectedImage({ width: e.target.value })}
            placeholder="Width"
            value={selectedImgAttrs.width}
          />
          <Input
            aria-label="Selected image height"
            className="h-7 w-24 bg-white text-xs"
            onChange={(e) => updateSelectedImage({ height: e.target.value })}
            placeholder="Height"
            value={selectedImgAttrs.height}
          />
          <div className="inline-flex rounded-lg border border-border bg-white p-0.5">
            {(["left", "center", "right"] as const).map((a) => (
              <button
                className={cn(
                  "rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize",
                  selectedImgAttrs.align === a
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-primary"
                )}
                key={a}
                onClick={() => updateSelectedImage({ align: a })}
                type="button"
              >
                {a}
              </button>
            ))}
          </div>
          <Button
            className="ml-auto h-7 rounded-full text-[11px] text-destructive hover:text-destructive"
            onClick={() => editor.chain().focus().deleteSelection().run()}
            size="sm"
            type="button"
            variant="outline"
          >
            <Trash2 className="size-3" /> Remove
          </Button>
        </div>
      )}

      {/* Rich Text Area */}
      <EditorContent editor={editor} />
    </div>
  )
}
