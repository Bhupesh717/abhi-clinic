"use client"

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"
import { CheckCircle2, Globe, Loader2, Save, Settings, Upload } from "lucide-react"
import { AdminShell } from "@/components/admin/admin-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  clearPublicSettingsCache,
  fetchAdminSettings,
  updateAdminSettings,
  type WebsiteSettingsMap,
} from "@/lib/admin"
import { testAdminGscConnection } from "@/lib/analytics"
import { ApiError } from "@/lib/api"
import { uploadAdminImage } from "@/lib/blogs"
import { cn } from "@/lib/utils"

const defaultSettings: Record<string, string> = {
  site_name: "Dr. Abhishek Family Clinic",
  site_tagline: "Ridhi Sidhi Homeo Clinic · Jaipur",
  clinic_timings: "10:00 AM – 1:00 PM IST",
  online_timings: "10:00 AM – 10:00 PM IST",
  contact_email: "dr.kaushikhpath@gmail.com",
  contact_phone: "+91 93520 15670",
  whatsapp_number: "919352015670",
  contact_address: "Mahesh Nagar, Gopal Pura Mode, Jaipur, Rajasthan 302015",
  site_logo: "/logo.png",
  site_favicon: "/favicon.png",
  facebook_url: "",
  instagram_url: "",
  linkedin_url: "",
  youtube_url: "",
  gsc_site_url: "",
  gsc_service_account_json: "",
  gsc_configured: "0",
  gsc_client_email: "",
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>(defaultSettings)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingKey, setUploadingKey] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [testingGsc, setTestingGsc] = useState(false)
  const [gscTestResult, setGscTestResult] = useState<{ ok: boolean; message: string } | null>(null)

  useEffect(() => {
    fetchAdminSettings()
      .then((map: WebsiteSettingsMap) => {
        const merged: Record<string, string> = { ...defaultSettings }
        for (const [k, v] of Object.entries(map)) {
          if (v !== null && v !== undefined) {
            merged[k] = v
          }
        }
        setSettings(merged)
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Could not load settings.")
      })
      .finally(() => setLoading(false))
  }, [])

  function updateField(key: string, value: string) {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  async function handleFileUpload(
    event: ChangeEvent<HTMLInputElement>,
    key: "site_logo" | "site_favicon"
  ) {
    const file = event.target.files?.[0]
    if (!file) return
    setUploadingKey(key)
    setError(null)
    try {
      const res = await uploadAdminImage(file, "settings")
      updateField(key, res.url)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed.")
    } finally {
      setUploadingKey(null)
    }
  }

  async function handleGscJsonFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const text = await file.text()
    updateField("gsc_service_account_json", text)
    setGscTestResult(null)
  }

  async function handleTestGsc() {
    setTestingGsc(true)
    setGscTestResult(null)
    try {
      const res = await testAdminGscConnection({
        gsc_site_url: settings.gsc_site_url,
        gsc_service_account_json: settings.gsc_service_account_json || undefined,
      })
      setGscTestResult({ ok: res.ok, message: res.message })
    } catch (err) {
      setGscTestResult({
        ok: false,
        message: err instanceof ApiError ? err.message : "Connection test failed.",
      })
    } finally {
      setTestingGsc(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setMessage(null)
    setError(null)

    try {
      const res = await updateAdminSettings(settings)
      const merged: Record<string, string> = { ...settings, gsc_service_account_json: "" }
      for (const [k, v] of Object.entries(res.settings)) {
        if (v !== null && v !== undefined) {
          merged[k] = v
        }
      }
      setSettings(merged)
      clearPublicSettingsCache()
      setMessage("Website settings saved successfully.")
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save settings.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminShell
      description="Manage clinic branding, contact details, timings, and social links."
      title="Website Settings"
    >
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-7 animate-spin text-primary" />
        </div>
      ) : (
        <form className="space-y-6" onSubmit={handleSubmit}>
          {message && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
              {message}
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive">
              {error}
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="rounded-2xl border-primary/25 bg-card shadow-none lg:col-span-2">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-primary">
                    <Globe className="size-4" />
                    <CardTitle className="font-serif text-xl">
                      Google Search Console Integration
                    </CardTitle>
                  </div>
                  {settings.gsc_configured === "1" && (
                    <Badge className="border-emerald-200 bg-emerald-100 text-emerald-900" variant="outline">
                      <CheckCircle2 className="mr-1 size-3" /> GSC Key Saved ({settings.gsc_client_email})
                    </Badge>
                  )}
                </div>
                <CardDescription>
                  Connect Google Search Console to view live Google Clicks, Impressions, CTR, Average Position,
                  Top Keywords, and Top Pages inside Analytics.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-primary" htmlFor="set-gsc-url">
                      Google Search Console Property URL
                    </label>
                    <Input
                      id="set-gsc-url"
                      onChange={(e) => updateField("gsc_site_url", e.target.value)}
                      placeholder="https://yourdomain.com/ or sc-domain:yourdomain.com"
                      value={settings.gsc_site_url}
                    />
                    <p className="text-[11px] text-muted-foreground">
                      Must match the exact verified property in your Google Search Console.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-primary" htmlFor="set-gsc-json">
                        Service Account JSON Key
                      </label>
                      <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-primary hover:underline">
                        <Upload className="size-3" /> Upload .json file
                        <input
                          accept=".json,application/json"
                          className="hidden"
                          onChange={handleGscJsonFile}
                          type="file"
                        />
                      </label>
                    </div>
                    <Textarea
                      className="min-h-24 font-mono text-[11px]"
                      id="set-gsc-json"
                      onChange={(e) => updateField("gsc_service_account_json", e.target.value)}
                      placeholder={
                        settings.gsc_configured === "1"
                          ? "Encrypted key already saved. Paste or upload new JSON only if replacing it."
                          : "Paste your Google Cloud Service Account JSON here..."
                      }
                      value={settings.gsc_service_account_json}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    className="rounded-full"
                    disabled={testingGsc}
                    onClick={handleTestGsc}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    {testingGsc ? (
                      <>
                        <Loader2 className="size-3.5 animate-spin" /> Testing...
                      </>
                    ) : (
                      "Test GSC Connection"
                    )}
                  </Button>
                  {gscTestResult && (
                    <span
                      className={cn(
                        "text-xs font-medium",
                        gscTestResult.ok ? "text-emerald-700" : "text-destructive"
                      )}
                    >
                      {gscTestResult.message}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border bg-card shadow-none">
              <CardHeader>
                <div className="flex items-center gap-2 text-primary">
                  <Settings className="size-4" />
                  <CardTitle className="font-serif text-xl">General & Timings</CardTitle>
                </div>
                <CardDescription>Displayed in website header, footer, and metadata</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-primary" htmlFor="set-site-name">
                    Website / Clinic Name
                  </label>
                  <Input
                    id="set-site-name"
                    onChange={(e) => updateField("site_name", e.target.value)}
                    value={settings.site_name}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-primary" htmlFor="set-tagline">
                    Tagline / Subtitle
                  </label>
                  <Input
                    id="set-tagline"
                    onChange={(e) => updateField("site_tagline", e.target.value)}
                    value={settings.site_tagline}
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-primary" htmlFor="set-clinic-time">
                      Clinic Timings
                    </label>
                    <Input
                      id="set-clinic-time"
                      onChange={(e) => updateField("clinic_timings", e.target.value)}
                      value={settings.clinic_timings}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-primary" htmlFor="set-online-time">
                      Online Timings
                    </label>
                    <Input
                      id="set-online-time"
                      onChange={(e) => updateField("online_timings", e.target.value)}
                      value={settings.online_timings}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border bg-card shadow-none">
              <CardHeader>
                <CardTitle className="font-serif text-xl text-primary">
                  Contact Information
                </CardTitle>
                <CardDescription>Public email, phone, WhatsApp, and clinic address</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-primary" htmlFor="set-email">
                      Contact Email
                    </label>
                    <Input
                      id="set-email"
                      onChange={(e) => updateField("contact_email", e.target.value)}
                      type="email"
                      value={settings.contact_email}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-primary" htmlFor="set-phone">
                      Phone Number
                    </label>
                    <Input
                      id="set-phone"
                      onChange={(e) => updateField("contact_phone", e.target.value)}
                      value={settings.contact_phone}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-primary" htmlFor="set-whatsapp">
                    WhatsApp Number (digits with country code)
                  </label>
                  <Input
                    id="set-whatsapp"
                    onChange={(e) => updateField("whatsapp_number", e.target.value)}
                    placeholder="919352015670"
                    value={settings.whatsapp_number}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-primary" htmlFor="set-address">
                    Clinic Address
                  </label>
                  <Textarea
                    className="min-h-20"
                    id="set-address"
                    onChange={(e) => updateField("contact_address", e.target.value)}
                    value={settings.contact_address}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border bg-card shadow-none">
              <CardHeader>
                <CardTitle className="font-serif text-xl text-primary">
                  Branding & Logos
                </CardTitle>
                <CardDescription>Logo and favicon URLs or upload images</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-primary" htmlFor="set-logo">
                    Site Logo
                  </label>
                  <div className="flex gap-2">
                    <Input
                      className="flex-1"
                      id="set-logo"
                      onChange={(e) => updateField("site_logo", e.target.value)}
                      value={settings.site_logo}
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-2 text-xs font-semibold text-primary hover:bg-muted">
                      <Upload className="size-3.5" />
                      {uploadingKey === "site_logo" ? "..." : "Upload"}
                      <input
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingKey !== null}
                        onChange={(e) => handleFileUpload(e, "site_logo")}
                        type="file"
                      />
                    </label>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-primary" htmlFor="set-favicon">
                    Site Favicon
                  </label>
                  <div className="flex gap-2">
                    <Input
                      className="flex-1"
                      id="set-favicon"
                      onChange={(e) => updateField("site_favicon", e.target.value)}
                      value={settings.site_favicon}
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-2 text-xs font-semibold text-primary hover:bg-muted">
                      <Upload className="size-3.5" />
                      {uploadingKey === "site_favicon" ? "..." : "Upload"}
                      <input
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingKey !== null}
                        onChange={(e) => handleFileUpload(e, "site_favicon")}
                        type="file"
                      />
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border bg-card shadow-none">
              <CardHeader>
                <CardTitle className="font-serif text-xl text-primary">
                  Social Media Links
                </CardTitle>
                <CardDescription>Optional social profile URLs</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Input
                  aria-label="Facebook URL"
                  onChange={(e) => updateField("facebook_url", e.target.value)}
                  placeholder="Facebook URL"
                  value={settings.facebook_url}
                />
                <Input
                  aria-label="Instagram URL"
                  onChange={(e) => updateField("instagram_url", e.target.value)}
                  placeholder="Instagram URL"
                  value={settings.instagram_url}
                />
                <Input
                  aria-label="LinkedIn URL"
                  onChange={(e) => updateField("linkedin_url", e.target.value)}
                  placeholder="LinkedIn URL"
                  value={settings.linkedin_url}
                />
                <Input
                  aria-label="YouTube URL"
                  onChange={(e) => updateField("youtube_url", e.target.value)}
                  placeholder="YouTube URL"
                  value={settings.youtube_url}
                />
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-end">
            <Button className="rounded-full px-7" disabled={saving} size="lg" type="submit">
              {saving ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Saving Settings...
                </>
              ) : (
                <>
                  <Save className="size-4" /> Save Website Settings
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </AdminShell>
  )
}
