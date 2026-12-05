"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Camera,
  UploadCloud,
  X,
  Plus,
  Loader2,
  Check,
  AlertCircle,
  Sparkles,
  Phone,
  User,
  Briefcase,
  GraduationCap,
  MapPin,
  FileText,
  Shield,
  Trash2,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { cn } from "@/lib/utils"
import type { ApiResponse, UserPublic } from "@/types"
import type { Dictionary } from "@/app/[lang]/dictionaries"

type ProfileEditFormProps = {
  user: UserPublic
  lang: string
  dict: Dictionary
}

const PRESET_INTERESTS = [
  "CSE",
  "Reading",
  "Football",
  "Cricket",
  "Photography",
  "Music",
  "Traveling",
  "Gaming",
  "Cooking",
]

const OCCUPATION_OPTIONS = [
  { value: "Student", key: "student" },
  { value: "Job Holder", key: "jobHolder" },
  { value: "Landlord", key: "landlord" },
  { value: "Freelancer", key: "freelancer" },
  { value: "Other", key: "other" },
]

export function ProfileEditForm({ user, lang, dict }: ProfileEditFormProps) {
  const router = useRouter()
  const { setUser } = useCurrentUser()

  const [name, setName] = React.useState(user.name || "")
  const [phone, setPhone] = React.useState(user.phone || "")
  const [occupation, setOccupation] = React.useState(user.occupation || "Student")
  const [education, setEducation] = React.useState(user.education || "")
  const [location, setLocation] = React.useState(user.location || "")
  const [bio, setBio] = React.useState(user.bio || "")
  const [coverUrl, setCoverUrl] = React.useState(user.coverUrl || "")
  const [avatarUrl, setAvatarUrl] = React.useState(user.avatarUrl || "")
  const [interests, setInterests] = React.useState<string[]>(user.interests || [])
  const [showContactInfo, setShowContactInfo] = React.useState<boolean>(
    user.showContactInfo !== false,
  )

  const [customTag, setCustomTag] = React.useState("")
  const [isSaving, setIsSaving] = React.useState(false)
  const [isUploadingCover, setIsUploadingCover] = React.useState(false)
  const [isUploadingAvatar, setIsUploadingAvatar] = React.useState(false)
  const [coverUrlInput, setCoverUrlInput] = React.useState("")
  const [avatarUrlInput, setAvatarUrlInput] = React.useState("")
  const [showCoverUrlField, setShowCoverUrlField] = React.useState(false)
  const [showAvatarUrlField, setShowAvatarUrlField] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState(false)

  const coverInputRef = React.useRef<HTMLInputElement>(null)
  const avatarInputRef = React.useRef<HTMLInputElement>(null)

  const handleUpload = async (file: File, type: "cover" | "avatar") => {
    const isCover = type === "cover"
    if (isCover) setIsUploadingCover(true)
    else setIsUploadingAvatar(true)
    setError(null)

    const formData = new FormData()
    formData.append("file", file)

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })
      const data = await res.json()
      if (res.ok && data.success && data.data?.url) {
        if (isCover) {
          setCoverUrl(data.data.url)
        } else {
          setAvatarUrl(data.data.url)
        }
      } else {
        throw new Error(data.error || "Failed to upload image")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed")
    } finally {
      if (isCover) setIsUploadingCover(false)
      else setIsUploadingAvatar(false)
    }
  }

  const toggleInterest = (tag: string) => {
    if (interests.includes(tag)) {
      setInterests(interests.filter((i) => i !== tag))
    } else {
      setInterests([...interests, tag])
    }
  }

  const addCustomTag = () => {
    const trimmed = customTag.trim()
    if (!trimmed) return
    if (!interests.includes(trimmed)) {
      setInterests([...interests, trimmed])
    }
    setCustomTag("")
  }

  const handleCustomTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      addCustomTag()
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    if (name.trim().length < 2) {
      setError(dict.profile?.edit?.fullNamePlaceholder ?? "Name must be at least 2 characters")
      return
    }

    setIsSaving(true)

    try {
      const payload = {
        name: name.trim(),
        phone: phone.trim() || null,
        occupation: occupation.trim() || null,
        education: education.trim() || null,
        location: location.trim() || null,
        bio: bio.trim() || null,
        avatarUrl: avatarUrl.trim() || null,
        coverUrl: coverUrl.trim() || null,
        interests,
        showContactInfo,
      }

      const res = await fetch(`/api/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = (await res.json()) as ApiResponse<UserPublic>
      if (!res.ok || !data.success || !data.data) {
        throw new Error(data.error || "Failed to save profile")
      }

      // Update globally cached current user in AuthContext
      setUser(data.data)
      setSuccess(true)

      router.push(`/${lang}/profile/${user.id}`)
      router.refresh()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : (dict.profile?.edit?.errorMessage ?? "Save failed"),
      )
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Top Header & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <Link
            href={`/${lang}/profile/${user.id}`}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-2 min-h-11"
          >
            <ArrowLeft className="size-4" />
            <span>{dict.profile?.edit?.backToProfile ?? "Back to Profile"}</span>
          </Link>
          <h1 className="text-2xl font-heading font-bold text-foreground">
            {dict.profile?.edit?.title ?? "Edit Profile"}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {dict.profile?.edit?.subtitle ??
              "Update your personal details, housing preferences, and public contact info."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            nativeButton={false}
            className="min-h-11 h-10 px-4"
            render={
              <Link href={`/${lang}/profile/${user.id}`}>
                <span>{dict.profile?.edit?.cancel ?? "Cancel"}</span>
              </Link>
            }
          />
          <Button
            type="submit"
            disabled={isSaving}
            className="gap-2 min-h-11 h-10 px-5 shadow-xs"
          >
            {isSaving ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>{dict.profile?.edit?.saving ?? "Saving..."}</span>
              </>
            ) : (
              <>
                <Check className="size-4" />
                <span>{dict.profile?.edit?.saveChanges ?? "Save Changes"}</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Error / Success Notifications */}
      {error && (
        <div className="flex items-start gap-3 p-4 rounded-xl border border-destructive/20 bg-destructive/10 text-destructive text-sm">
          <AlertCircle className="size-5 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 p-4 rounded-xl border border-primary/20 bg-primary/10 text-primary text-sm">
          <Check className="size-5 shrink-0 mt-0.5" />
          <p>{dict.profile?.edit?.successMessage ?? "Profile updated successfully!"}</p>
        </div>
      )}

      {/* Section 1: Visual Media (Cover & Avatar) */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-6">
        <h2 className="text-base font-heading font-semibold text-foreground flex items-center gap-2">
          <Camera className="size-4 text-primary" />
          <span>Photos & Visual Branding</span>
        </h2>

        {/* Cover Photo Editor */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-foreground">
                {dict.profile?.edit?.coverPhoto ?? "Cover Banner Photo"}
              </label>
              <p className="text-xs text-muted-foreground">
                {dict.profile?.edit?.coverPhotoDesc ??
                  "Upload a wide banner photo (recommended: 1200x300)"}
              </p>
            </div>
            {coverUrl && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setCoverUrl("")}
                className="text-destructive hover:text-destructive gap-1 text-xs min-h-11"
              >
                <Trash2 className="size-3.5" />
                <span>{dict.profile?.edit?.removeImage ?? "Remove"}</span>
              </Button>
            )}
          </div>

          <div className="relative h-40 sm:h-48 w-full rounded-xl border border-border overflow-hidden bg-linear-to-r from-muted via-secondary to-accent flex items-center justify-center">
            {coverUrl ? (
              <Image src={coverUrl} alt="Cover preview" fill className="object-cover" />
            ) : (
              <div className="text-center p-4 text-muted-foreground space-y-1">
                <UploadCloud className="size-8 mx-auto opacity-50" />
                <p className="text-xs">No cover photo uploaded</p>
              </div>
            )}

            {isUploadingCover && (
              <div className="absolute inset-0 bg-background/70 backdrop-blur-xs flex items-center justify-center gap-2 text-sm font-medium text-foreground">
                <Loader2 className="size-5 animate-spin text-primary" />
                <span>{dict.profile?.edit?.uploading ?? "Uploading..."}</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void handleUpload(file, "cover")
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isUploadingCover}
              onClick={() => coverInputRef.current?.click()}
              className="gap-1.5 text-xs min-h-11"
            >
              <UploadCloud className="size-3.5" />
              <span>{dict.profile?.edit?.uploadButton ?? "Upload Cover"}</span>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowCoverUrlField(!showCoverUrlField)}
              className="text-xs text-muted-foreground min-h-11"
            >
              {dict.profile?.edit?.pasteUrl ?? "Or paste URL"}
            </Button>
          </div>

          {showCoverUrlField && (
            <div className="flex items-center gap-2 pt-1">
              <Input
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={coverUrlInput}
                onChange={(e) => setCoverUrlInput(e.target.value)}
                className="h-10 text-xs"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="min-h-11 shrink-0"
                onClick={() => {
                  if (coverUrlInput.trim()) {
                    setCoverUrl(coverUrlInput.trim())
                    setCoverUrlInput("")
                    setShowCoverUrlField(false)
                  }
                }}
              >
                Apply
              </Button>
            </div>
          )}
        </div>

        {/* Avatar Photo Editor */}
        <div className="space-y-3 pt-4 border-t border-border/60">
          <div>
            <label className="text-sm font-medium text-foreground">
              {dict.profile?.edit?.avatarPhoto ?? "Profile Avatar"}
            </label>
            <p className="text-xs text-muted-foreground">
              {dict.profile?.edit?.avatarPhotoDesc ?? "Upload a square headshot photo"}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Avatar className="size-20 sm:size-24 rounded-full border-2 border-border bg-muted shrink-0">
              {avatarUrl ? (
                <AvatarImage src={avatarUrl} alt="Avatar preview" className="object-cover" />
              ) : null}
              <AvatarFallback className="text-2xl font-bold bg-secondary text-secondary-foreground">
                {name ? name.slice(0, 1).toUpperCase() : "U"}
              </AvatarFallback>
            </Avatar>

            <div className="space-y-2">
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) void handleUpload(file, "avatar")
                }}
              />
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isUploadingAvatar}
                  onClick={() => avatarInputRef.current?.click()}
                  className="gap-1.5 text-xs min-h-11"
                >
                  <UploadCloud className="size-3.5" />
                  <span>
                    {isUploadingAvatar
                      ? (dict.profile?.edit?.uploading ?? "Uploading...")
                      : (dict.profile?.edit?.uploadButton ?? "Upload Avatar")}
                  </span>
                </Button>

                {avatarUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setAvatarUrl("")}
                    className="text-destructive hover:text-destructive gap-1 text-xs min-h-11"
                  >
                    <Trash2 className="size-3.5" />
                    <span>{dict.profile?.edit?.removeImage ?? "Remove"}</span>
                  </Button>
                )}

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAvatarUrlField(!showAvatarUrlField)}
                  className="text-xs text-muted-foreground min-h-11"
                >
                  {dict.profile?.edit?.pasteUrl ?? "Or paste URL"}
                </Button>
              </div>

              {showAvatarUrlField && (
                <div className="flex items-center gap-2 pt-1">
                  <Input
                    type="url"
                    placeholder="https://..."
                    value={avatarUrlInput}
                    onChange={(e) => setAvatarUrlInput(e.target.value)}
                    className="h-10 text-xs"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="min-h-11 shrink-0"
                    onClick={() => {
                      if (avatarUrlInput.trim()) {
                        setAvatarUrl(avatarUrlInput.trim())
                        setAvatarUrlInput("")
                        setShowAvatarUrlField(false)
                      }
                    }}
                  >
                    Apply
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Personal Details */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-5">
        <h2 className="text-base font-heading font-semibold text-foreground flex items-center gap-2">
          <User className="size-4 text-primary" />
          <span>Basic Information</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="profile-name"
              className="text-sm font-medium text-foreground flex items-center gap-1.5"
            >
              <span>{dict.profile?.edit?.fullName ?? "Full Name"}</span>
              <span className="text-destructive">*</span>
            </label>
            <Input
              id="profile-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={dict.profile?.edit?.fullNamePlaceholder ?? "e.g. Arif Hasan"}
              className="h-11 px-3 text-sm"
            />
          </div>

          {/* Occupation Dropdown */}
          <div className="space-y-1.5">
            <label
              htmlFor="profile-occupation"
              className="text-sm font-medium text-foreground flex items-center gap-1.5"
            >
              <Briefcase className="size-3.5 text-muted-foreground" />
              <span>{dict.profile?.edit?.occupation ?? "Occupation"}</span>
            </label>
            <div className="relative">
              <select
                id="profile-occupation"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className="h-11 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {OCCUPATION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {dict.profile?.edit?.occupations?.[
                      opt.key as keyof typeof dict.profile.edit.occupations
                    ] ?? opt.value}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Phone Number */}
          <div className="space-y-1.5">
            <label
              htmlFor="profile-phone"
              className="text-sm font-medium text-foreground flex items-center gap-1.5"
            >
              <Phone className="size-3.5 text-muted-foreground" />
              <span>{dict.profile?.edit?.phone ?? "Phone Number"}</span>
            </label>
            <Input
              id="profile-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={dict.profile?.edit?.phonePlaceholder ?? "017XXXXXXXX"}
              className="h-11 px-3 text-sm"
            />
            <p className="text-xs text-muted-foreground">
              {dict.profile?.edit?.phoneHelp ??
                "Used for direct tenant/host contact when enabled below"}
            </p>
          </div>

          {/* Education */}
          <div className="space-y-1.5">
            <label
              htmlFor="profile-education"
              className="text-sm font-medium text-foreground flex items-center gap-1.5"
            >
              <GraduationCap className="size-3.5 text-muted-foreground" />
              <span>{dict.profile?.edit?.education ?? "Education"}</span>
            </label>
            <Input
              id="profile-education"
              type="text"
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              placeholder={
                dict.profile?.edit?.educationPlaceholder ?? "e.g. University of Dhaka, CSE"
              }
              className="h-11 px-3 text-sm"
            />
          </div>

          {/* Location / Area */}
          <div className="space-y-1.5 sm:col-span-2">
            <label
              htmlFor="profile-location"
              className="text-sm font-medium text-foreground flex items-center gap-1.5"
            >
              <MapPin className="size-3.5 text-muted-foreground" />
              <span>{dict.profile?.edit?.location ?? "Current Area / City"}</span>
            </label>
            <Input
              id="profile-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={dict.profile?.edit?.locationPlaceholder ?? "e.g. Mirpur-10, Dhaka"}
              className="h-11 px-3 text-sm"
            />
          </div>

          {/* Bio Textarea */}
          <div className="space-y-1.5 sm:col-span-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="profile-bio"
                className="text-sm font-medium text-foreground flex items-center gap-1.5"
              >
                <FileText className="size-3.5 text-muted-foreground" />
                <span>{dict.profile?.edit?.bio ?? "About Me / Bio"}</span>
              </label>
              <span className="text-xs text-muted-foreground">{bio.length}/600</span>
            </div>
            <Textarea
              id="profile-bio"
              rows={4}
              maxLength={600}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder={
                dict.profile?.edit?.bioPlaceholder ??
                "Write a brief description about yourself, your habits, or what you're looking for..."
              }
              className="p-3 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Section 3: Interests & Hobbies Multi-Select */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
        <div>
          <h2 className="text-base font-heading font-semibold text-foreground flex items-center gap-2">
            <Sparkles className="size-4 text-primary" />
            <span>{dict.profile?.edit?.interests ?? "Interests & Hobbies"}</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {dict.profile?.edit?.interestsSubtitle ??
              "Select preset tags or add custom tags to connect with compatible roommates"}
          </p>
        </div>

        {/* Preset Suggestions Chips */}
        <div className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Suggested Tags
          </span>
          <div className="flex flex-wrap gap-2">
            {PRESET_INTERESTS.map((tag) => {
              const selected = interests.includes(tag)
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleInterest(tag)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer min-h-9",
                    selected
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "bg-muted text-foreground hover:bg-muted/80 border border-border/60",
                  )}
                >
                  {selected && <Check className="size-3" />}
                  <span>{tag}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Custom Tag Input */}
        <div className="space-y-2 pt-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Custom Tags
          </span>
          <div className="flex items-center gap-2 max-w-md">
            <Input
              type="text"
              value={customTag}
              onChange={(e) => setCustomTag(e.target.value)}
              onKeyDown={handleCustomTagKeyDown}
              placeholder={
                dict.profile?.edit?.customInterestPlaceholder ??
                "Add custom interest (e.g. Badminton, Cooking)..."
              }
              className="h-10 text-xs"
            />
            <Button
              type="button"
              variant="secondary"
              onClick={addCustomTag}
              className="gap-1 min-h-11 shrink-0 text-xs px-3"
            >
              <Plus className="size-3.5" />
              <span>{dict.profile?.edit?.addInterest ?? "Add"}</span>
            </Button>
          </div>
        </div>

        {/* Selected Tags Display */}
        {interests.length > 0 && (
          <div className="pt-3 border-t border-border/60 space-y-2">
            <span className="text-xs font-medium text-foreground">
              Selected ({interests.length}):
            </span>
            <div className="flex flex-wrap gap-2">
              {interests.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-secondary text-secondary-foreground"
                >
                  <span>#{tag}</span>
                  <button
                    type="button"
                    onClick={() => toggleInterest(tag)}
                    className="p-0.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={`Remove ${tag}`}
                  >
                    <X className="size-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Section 4: Privacy & Contact Settings */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
        <div>
          <h2 className="text-base font-heading font-semibold text-foreground flex items-center gap-2">
            <Shield className="size-4 text-primary" />
            <span>{dict.profile?.edit?.privacySection ?? "Contact & Privacy Settings"}</span>
          </h2>
        </div>

        <div className="flex items-start justify-between gap-4 p-4 rounded-xl border border-border bg-muted/40">
          <div className="space-y-1">
            <label
              htmlFor="toggle-contact-info"
              className="text-sm font-medium text-foreground cursor-pointer"
            >
              {dict.profile?.edit?.showContactInfoLabel ??
                "Display direct phone number on public profile and listings"}
            </label>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {dict.profile?.edit?.showContactInfoHelp ??
                "When enabled, signed-in users can view your phone number and contact you directly. If turned off, seekers must message you via chat."}
            </p>
          </div>

          <button
            id="toggle-contact-info"
            type="button"
            role="switch"
            aria-checked={showContactInfo}
            onClick={() => setShowContactInfo(!showContactInfo)}
            className={cn(
              "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-6 min-w-11",
              showContactInfo ? "bg-primary" : "bg-muted-foreground/30",
            )}
          >
            <span
              className={cn(
                "pointer-events-none inline-block size-5 transform rounded-full bg-background shadow-xs ring-0 transition duration-200 ease-in-out",
                showContactInfo ? "translate-x-5" : "translate-x-0",
              )}
            />
          </button>
        </div>
      </div>

      {/* Bottom Save & Cancel Bar */}
      <div className="flex items-center justify-end gap-3 pt-4">
        <Button
          variant="outline"
          nativeButton={false}
          className="min-h-11 h-11 px-5"
          render={
            <Link href={`/${lang}/profile/${user.id}`}>
              <span>{dict.profile?.edit?.cancel ?? "Cancel"}</span>
            </Link>
          }
        />
        <Button
          type="submit"
          disabled={isSaving}
          className="gap-2 min-h-11 h-11 px-6 text-sm font-semibold shadow-xs"
        >
          {isSaving ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>{dict.profile?.edit?.saving ?? "Saving..."}</span>
            </>
          ) : (
            <>
              <Check className="size-4" />
              <span>{dict.profile?.edit?.saveChanges ?? "Save Changes"}</span>
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
