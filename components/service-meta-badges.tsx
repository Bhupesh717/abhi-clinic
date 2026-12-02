import { MapPin, Video } from "lucide-react"

export function ServiceMetaBadges({
  availableOnline,
  feeLabel,
}: {
  availableOnline: boolean
  feeLabel: string
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {availableOnline ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/8 px-2.5 py-1 text-[11px] font-medium text-primary">
          <Video className="size-3" /> Available online
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
          <MapPin className="size-3" /> In-clinic visit
        </span>
      )}
      <span className="rounded-full bg-[#f5ebd2] px-2.5 py-1 text-[11px] font-semibold text-[#7d5812]">
        {feeLabel}
      </span>
    </div>
  )
}
