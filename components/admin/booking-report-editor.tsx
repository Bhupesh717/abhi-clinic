"use client"

import { useState, type FormEvent } from "react"
import { FileText, Loader2, Paperclip, Trash2, Upload, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  formatFileSize,
  openMedicalHistoryFile,
  saveAdminBookingReport,
  type BookingRecord,
} from "@/lib/bookings"

interface BookingReportEditorProps {
  booking: BookingRecord
  onSaved: (updated: BookingRecord) => void
  onCancel?: () => void
}

export function BookingReportEditor({
  booking,
  onSaved,
  onCancel,
}: BookingReportEditorProps) {
  const [reportText, setReportText] = useState(booking.admin_report_text ?? "")
  const [newFiles, setNewFiles] = useState<File[]>([])
  const [removedIndices, setRemovedIndices] = useState<number[]>([])
  const [markCompleted, setMarkCompleted] = useState(booking.status !== "completed")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const existingFiles = booking.admin_report_files ?? []
  const keptExistingCount = existingFiles.filter(
    (f) => !removedIndices.includes(f.index)
  ).length

  function handleSelectFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return

    const allowedExtensions = ["pdf", "jpg", "jpeg", "png", "webp"]
    const maxFileSizeBytes = 10 * 1024 * 1024
    const maxTotalFiles = 5

    const next = [...newFiles]
    let errMsg: string | null = null

    for (const file of Array.from(fileList)) {
      const ext = file.name.split(".").pop()?.toLowerCase() || ""
      if (!allowedExtensions.includes(ext)) {
        errMsg = "Only PDF, JPG, JPEG, PNG, or WEBP files are allowed."
        continue
      }
      if (file.size > maxFileSizeBytes) {
        errMsg = `"${file.name}" exceeds the 10 MB size limit.`
        continue
      }
      if (keptExistingCount + next.length >= maxTotalFiles) {
        errMsg = `Maximum ${maxTotalFiles} report files allowed per booking.`
        break
      }
      const exists = next.some(
        (existing) => existing.name === file.name && existing.size === file.size
      )
      if (!exists) {
        next.push(file)
      }
    }

    setError(errMsg)
    setNewFiles(next)
  }

  function toggleRemoveExisting(index: number) {
    setRemovedIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    )
    setError(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSaving(true)

    try {
      const res = await saveAdminBookingReport(booking.id, {
        admin_report_text: reportText,
        admin_report_files: newFiles,
        remove_file_indices: removedIndices,
        mark_completed: booking.status !== "completed" ? markCompleted : undefined,
      })
      setNewFiles([])
      setRemovedIndices([])
      onSaved(res.booking)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save medical report."
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      className="mt-3 space-y-3 rounded-xl border border-primary/20 bg-background p-3.5 text-xs"
      onSubmit={handleSubmit}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="font-semibold text-primary">
          Post-Consultation Medical Report ({booking.booking_code})
        </p>
        {onCancel && (
          <button
            className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            onClick={onCancel}
            type="button"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-destructive">
          {error}
        </div>
      )}

      <div>
        <label
          className="mb-1 block font-medium text-foreground"
          htmlFor={`report-text-${booking.id}`}
        >
          Report / Diagnosis / Prescription Notes
        </label>
        <Textarea
          className="min-h-24 text-xs"
          id={`report-text-${booking.id}`}
          onChange={(e) => setReportText(e.target.value)}
          placeholder="Enter consultation findings, diagnosis, prescription summary, or follow-up instructions..."
          value={reportText}
        />
      </div>

      {existingFiles.length > 0 && (
        <div className="space-y-1.5">
          <p className="font-medium text-foreground">Existing Report Files</p>
          <div className="space-y-1.5">
            {existingFiles.map((file) => {
              const markedForRemoval = removedIndices.includes(file.index)
              return (
                <div
                  className="flex items-center justify-between gap-2 rounded-lg border border-border px-2.5 py-1.5"
                  key={`${file.index}-${file.name}`}
                >
                  <button
                    className={`inline-flex min-w-0 items-center gap-1.5 text-left font-medium ${
                      markedForRemoval
                        ? "text-muted-foreground line-through"
                        : "text-primary hover:underline"
                    }`}
                    onClick={() =>
                      void openMedicalHistoryFile({
                        scope: "admin",
                        bookingId: booking.id,
                        fileIndex: file.index,
                        fileName: file.name,
                        fileType: "admin_report",
                      }).catch(() => setError("Could not open report file."))
                    }
                    type="button"
                  >
                    <Paperclip className="size-3 shrink-0" />
                    <span className="truncate">{file.name}</span>
                    <span className="shrink-0 text-muted-foreground">
                      ({formatFileSize(file.size)})
                    </span>
                  </button>
                  <button
                    className="inline-flex shrink-0 items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-destructive hover:bg-destructive/10"
                    onClick={() => toggleRemoveExisting(file.index)}
                    type="button"
                  >
                    <Trash2 className="size-3" />
                    {markedForRemoval ? "Undo" : "Remove"}
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div>
        <label
          className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-primary/35 bg-muted/20 px-3 py-3 text-center transition-colors hover:border-primary hover:bg-primary/5"
          htmlFor={`report-files-${booking.id}`}
        >
          <Upload className="size-3.5 text-primary" />
          <span>
            <strong className="text-primary">Upload Medical Report / Prescription</strong>{" "}
            <span className="text-muted-foreground">
              (PDF, JPG, PNG, WEBP · max 5 files)
            </span>
          </span>
          <input
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            className="sr-only"
            id={`report-files-${booking.id}`}
            multiple
            onChange={(e) => {
              handleSelectFiles(e.target.files)
              e.target.value = ""
            }}
            type="file"
          />
        </label>

        {newFiles.length > 0 && (
          <ul className="mt-2 space-y-1">
            {newFiles.map((file, idx) => (
              <li
                className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/20 px-2.5 py-1.5"
                key={`${file.name}-${file.size}-${idx}`}
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <FileText className="size-3.5 shrink-0 text-primary" />
                  <span className="truncate font-medium">{file.name}</span>
                  <span className="shrink-0 text-muted-foreground">
                    ({formatFileSize(file.size)})
                  </span>
                </span>
                <button
                  className="rounded p-0.5 text-muted-foreground hover:text-destructive"
                  onClick={() =>
                    setNewFiles((prev) => prev.filter((_, i) => i !== idx))
                  }
                  type="button"
                >
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {booking.status !== "completed" && (
        <label className="flex items-center gap-2 text-xs text-foreground">
          <input
            checked={markCompleted}
            className="size-3.5 accent-primary"
            onChange={(e) => setMarkCompleted(e.target.checked)}
            type="checkbox"
          />
          Mark appointment status as <strong>Completed</strong>
        </label>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        {onCancel && (
          <Button
            className="h-8 rounded-full px-3 text-xs"
            disabled={saving}
            onClick={onCancel}
            size="sm"
            type="button"
            variant="outline"
          >
            Cancel
          </Button>
        )}
        <Button
          className="h-8 rounded-full px-4 text-xs"
          disabled={saving}
          size="sm"
          type="submit"
        >
          {saving ? (
            <>
              <Loader2 className="size-3.5 animate-spin" /> Saving...
            </>
          ) : (
            "Save Report"
          )}
        </Button>
      </div>
    </form>
  )
}
