"use client";

import { useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { CameraIcon, CheckIcon, XMarkIcon, ExclamationTriangleIcon, PlusIcon } from "@heroicons/react/24/outline";

const MIN = 4;
const MAX = 10;
const MAX_MB = 10;
const BUCKET = "face-uploads";

// SQL to copy from the setup panel
const STORAGE_SQL = `create policy "Users upload to own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'face-uploads'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users read own photos"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'face-uploads'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users delete own photos"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'face-uploads'
    and (storage.foldername(name))[1] = auth.uid()::text
  );`;

type Status = "uploading" | "done" | "error";

type Photo = {
  id: string;
  file: File;
  preview: string;
  status: Status;
  storagePath?: string;
};

const TIPS = [
  { icon: "💡", label: "Good lighting" },
  { icon: "👤", label: "Face the camera" },
  { icon: "🚫", label: "No filters" },
  { icon: "📸", label: "Keep steady" },
  { icon: "🔄", label: "Different angles" },
];

// Derive Supabase dashboard links from the public URL env var
function getDashboardLinks() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const ref = url.replace("https://", "").split(".")[0];
  return {
    storage: `https://supabase.com/dashboard/project/${ref}/storage/buckets`,
    sql: `https://supabase.com/dashboard/project/${ref}/sql/new`,
  };
}

export default function UploadClient({ userId }: { userId: string }) {
  const router = useRouter();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [dragging, setDragging] = useState(false);
  const [notice, setNotice] = useState<{ text: string; type: "warn" | "error" } | null>(null);
  const [setupNeeded, setSetupNeeded] = useState(false);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const supabase = useRef(createClient()).current;
  const links = getDashboardLinks();

  const [analysing, setAnalysing] = useState(false);
  const savingCount = photos.filter((p) => p.status === "uploading").length;
  const errorCount = photos.filter((p) => p.status === "error").length;
  const atMax = photos.length >= MAX;
  // Analyse unlocks once enough photos are selected and none are mid-upload
  const canAnalyse = photos.length >= MIN && savingCount === 0;

  // ── Upload one photo ────────────────────────────────────────────────────
  async function uploadOne(photo: Photo) {
    const safe = photo.file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${userId}/${Date.now()}-${safe}`;

    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, photo.file, { contentType: photo.file.type });

    if (error) {
      setPhotos((prev) =>
        prev.map((p) => (p.id !== photo.id ? p : { ...p, status: "error" }))
      );
      // Detect bucket-missing errors and show the inline setup guide
      const isBucketMissing =
        error.message.toLowerCase().includes("bucket not found") ||
        error.message.toLowerCase().includes("not found");
      if (isBucketMissing) {
        setSetupNeeded(true);
      } else {
        flash(`Upload failed: ${error.message}`, "error");
      }
    } else {
      setPhotos((prev) =>
        prev.map((p) =>
          p.id !== photo.id ? p : { ...p, status: "done", storagePath: path }
        )
      );
    }
  }

  // ── Retry one failed photo ──────────────────────────────────────────────
  function retryUpload(id: string) {
    const photo = photos.find((p) => p.id === id);
    if (!photo) return;
    setPhotos((prev) =>
      prev.map((p) => (p.id !== id ? p : { ...p, status: "uploading" }))
    );
    uploadOne({ ...photo, status: "uploading" });
  }

  // ── Retry all failed photos (called after storage setup) ───────────────
  function retryAllErrors() {
    setSetupNeeded(false);
    photos
      .filter((p) => p.status === "error")
      .forEach((p) => retryUpload(p.id));
  }

  // ── Copy SQL to clipboard ───────────────────────────────────────────────
  function copySql() {
    navigator.clipboard.writeText(STORAGE_SQL).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  // ── Add files ───────────────────────────────────────────────────────────
  function addFiles(rawFiles: File[]) {
    const images = rawFiles.filter((f) => f.type.startsWith("image/"));
    const valid = images.filter((f) => f.size <= MAX_MB * 1024 * 1024);
    const skippedSize = images.length - valid.length;
    const available = MAX - photos.length;

    if (available <= 0) {
      flash(`Maximum ${MAX} photos reached.`, "warn");
      return;
    }

    const toAdd = valid.slice(0, available);

    if (valid.length > available) {
      flash(
        `Only ${available} more photo${available === 1 ? "" : "s"} allowed — ${valid.length - available} skipped.`,
        "warn"
      );
    } else if (skippedSize > 0) {
      flash(`${skippedSize} file${skippedSize > 1 ? "s" : ""} skipped — over ${MAX_MB} MB.`, "warn");
    }

    if (toAdd.length === 0) return;

    const newPhotos: Photo[] = toAdd.map((file) => ({
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
      status: "uploading",
    }));

    setPhotos((prev) => [...prev, ...newPhotos]);
    newPhotos.forEach(uploadOne);
  }

  function flash(text: string, type: "warn" | "error") {
    setNotice({ text, type });
    setTimeout(() => setNotice(null), 5000);
  }

  function removePhoto(id: string) {
    const photo = photos.find((p) => p.id === id);
    if (!photo) return;
    URL.revokeObjectURL(photo.preview);
    if (photo.storagePath) {
      supabase.storage.from(BUCKET).remove([photo.storagePath]);
    }
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  }

  // ── Resize a File to a base64 JPEG (max 640 px wide) ──────────────────
  async function resizeToJpeg(file: File, maxW = 640): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const scale = Math.min(1, maxW / img.naturalWidth);
        const w = Math.round(img.naturalWidth * scale);
        const h = Math.round(img.naturalHeight * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) { reject(new Error("Canvas unavailable")); return; }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Image load failed")); };
      img.src = url;
    });
  }

  // ── Convert photos → sessionStorage → navigate to /analysis ────────────
  async function handleAnalyse() {
    setAnalysing(true);
    try {
      const base64s = await Promise.all(photos.map((p) => resizeToJpeg(p.file)));
      sessionStorage.setItem("sundarification-photos", JSON.stringify(base64s));
      router.push("/analysis");
    } catch {
      flash("Could not prepare photos. Please try again.", "error");
      setAnalysing(false);
    }
  }

  function progressLabel() {
    const n = photos.length;
    if (n === 0) return null;
    if (n < MIN) return `${n}/${MAX} photos — add ${MIN - n} more to continue`;
    if (n === MAX) return `${MAX}/${MAX} photos — maximum reached`;
    return `${n}/${MAX} photos`;
  }

  const label = progressLabel();
  const barPct = (photos.length / MAX) * 100;

  return (
    <main className="flex min-h-screen flex-col px-6 py-10 bg-cream pb-16">
      <div className="w-full max-w-md mx-auto flex flex-col gap-6">

        {/* Header */}
        <div className="animate-fade-slide-up">
          <h1 className="heading-l">Upload Photos</h1>
          <p className="body-text text-muted mt-1">
            4–10 clear face photos for the most accurate analysis.
          </p>
        </div>

        {/* Tips row */}
        <div className="flex gap-2 overflow-x-auto pb-0.5 scrollbar-none -mx-6 px-6">
          {TIPS.map(({ icon, label: tip }) => (
            <div
              key={tip}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-pill bg-surface shadow-card text-xs text-muted whitespace-nowrap"
            >
              <span className="text-sm">{icon}</span>
              {tip}
            </div>
          ))}
        </div>

        {/* ── Inline storage setup guide ─────────────────────────────────── */}
        {setupNeeded && (
          <div className="rounded-card bg-surface shadow-card border border-warning/30 p-4 flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <span className="text-xl mt-0.5">🔧</span>
              <div>
                <p className="text-sm font-semibold text-ink">
                  One-time storage setup needed
                </p>
                <p className="text-xs text-muted mt-0.5">
                  Your photos still appear below. Complete these two steps, then hit retry.
                </p>
              </div>
            </div>

            <ol className="flex flex-col gap-3">
              {/* Step 1 */}
              <li className="flex gap-3">
                <span className="w-5 h-5 rounded-full bg-accent/30 text-accent-dark text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <div className="text-xs text-muted leading-relaxed">
                  Open{" "}
                  <a
                    href={links.storage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent-dark underline underline-offset-2"
                  >
                    Supabase Storage
                  </a>
                  {" "}→ click{" "}
                  <span className="text-ink font-medium">New bucket</span>
                  {" "}→ name it{" "}
                  <code className="bg-[#F5F5F5] text-ink px-1.5 py-0.5 rounded font-mono">
                    face-uploads
                  </code>
                  {" "}→ leave{" "}
                  <span className="text-ink font-medium">&quot;Public bucket&quot; unchecked</span>
                  {" "}→ Save.
                </div>
              </li>

              {/* Step 2 */}
              <li className="flex gap-3">
                <span className="w-5 h-5 rounded-full bg-accent/30 text-accent-dark text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <div className="flex flex-col gap-2 text-xs text-muted leading-relaxed flex-1">
                  <span>
                    Open{" "}
                    <a
                      href={links.sql}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent-dark underline underline-offset-2"
                    >
                      SQL Editor
                    </a>
                    {" "}→ paste this and click Run:
                  </span>
                  {/* SQL block with copy button */}
                  <div className="relative">
                    <pre className="text-[10px] leading-relaxed text-muted bg-[#F5F5F5] rounded-input p-3 overflow-x-auto whitespace-pre-wrap break-words font-mono">
                      {STORAGE_SQL}
                    </pre>
                    <button
                      onClick={copySql}
                      className="absolute top-2 right-2 text-[10px] font-medium px-2 py-1 rounded-pill bg-accent text-ink"
                    >
                      {copied ? "Copied ✓" : "Copy"}
                    </button>
                  </div>
                </div>
              </li>
            </ol>

            {/* Retry button */}
            <button
              onClick={retryAllErrors}
              className="w-full py-3 rounded-pill bg-accent text-ink text-sm font-semibold active:scale-[0.97] transition-transform"
            >
              Done — retry uploads
            </button>
          </div>
        )}

        {/* Regular notice banner (non-bucket errors) */}
        {notice && (
          <div
            className={`rounded-input px-4 py-3 text-sm ${
              notice.type === "error"
                ? "bg-danger/10 text-danger"
                : "bg-warning/10 text-warning"
            }`}
          >
            {notice.text}
          </div>
        )}

        {/* Drop zone */}
        {!atMax && (
          <div
            role="button"
            tabIndex={0}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={(e) => { e.preventDefault(); setDragging(false); }}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              addFiles(Array.from(e.dataTransfer.files));
            }}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
            className={`flex flex-col items-center justify-center gap-3 rounded-card border-2 border-dashed py-10 cursor-pointer select-none transition-all duration-200 ${
              dragging
                ? "border-accent bg-accent/10"
                : "border-line bg-surface"
            }`}
          >
            <div className={`w-14 h-14 rounded-full bg-accent/20 flex items-center justify-center transition-transform duration-150 ${dragging ? "scale-110" : ""}`}>
              <CameraIcon className="w-7 h-7 text-accent-dark" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-ink">
                {dragging ? "Drop photos here" : "Tap to choose · or drag & drop"}
              </p>
              <p className="text-xs text-light mt-0.5">
                JPG · PNG · HEIC &nbsp;·&nbsp; max {MAX_MB} MB each
              </p>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(e) => {
                if (e.target.files) addFiles(Array.from(e.target.files));
                e.target.value = "";
              }}
            />
          </div>
        )}

        {/* Progress bar */}
        {label && (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span
                className={`text-xs font-medium ${
                  photos.length >= MIN ? "text-success" : "text-muted"
                }`}
              >
                {label}
              </span>
              <div className="flex items-center gap-2">
                {savingCount > 0 && (
                  <span className="text-xs text-light">saving {savingCount}…</span>
                )}
                {errorCount > 0 && savingCount === 0 && !setupNeeded && (
                  <span className="text-xs text-danger">
                    {errorCount} failed · tap ⚠️ to retry
                  </span>
                )}
              </div>
            </div>
            <div className="h-1.5 w-full rounded-full bg-line overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${
                  photos.length >= MIN ? "bg-success" : "bg-accent"
                }`}
                style={{ width: `${barPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Photo grid */}
        {photos.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="relative aspect-square rounded-card overflow-hidden bg-surface shadow-card"
              >
                {/* blob: URL — intentional <img>, not next/image */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.preview}
                  alt=""
                  className={`w-full h-full object-cover transition-opacity duration-300 ${
                    photo.status === "uploading" ? "opacity-50" : "opacity-100"
                  }`}
                />

                {/* Spinner */}
                {photo.status === "uploading" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                    <span className="w-7 h-7 rounded-full border-2 border-white/40 border-t-white animate-spin block" />
                  </div>
                )}

                {/* Error — tap to retry */}
                {photo.status === "error" && (
                  <button
                    onClick={() => retryUpload(photo.id)}
                    className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-danger/80 backdrop-blur-[1px] w-full"
                    title="Tap to retry"
                  >
                    <ExclamationTriangleIcon className="w-5 h-5 text-white" />
                    <span className="text-[9px] text-white font-medium">Tap to retry</span>
                  </button>
                )}

                {/* Done badge */}
                {photo.status === "done" && (
                  <div className="absolute bottom-1.5 right-1.5 w-5 h-5 rounded-full bg-success shadow-sm flex items-center justify-center pointer-events-none">
                    <CheckIcon className="w-3 h-3 text-white" strokeWidth={3} />
                  </div>
                )}

                {/* Remove */}
                <button
                  onClick={() => removePhoto(photo.id)}
                  aria-label="Remove photo"
                  className="absolute top-1.5 left-1.5 w-6 h-6 rounded-full bg-black/50 flex items-center justify-center z-10"
                >
                  <XMarkIcon className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
                </button>
              </div>
            ))}

            {/* Add-more tile */}
            {!atMax && (
              <button
                onClick={() => inputRef.current?.click()}
                className="aspect-square rounded-card border-2 border-dashed border-line bg-surface flex flex-col items-center justify-center gap-1"
                aria-label="Add more photos"
              >
                <PlusIcon className="w-5 h-5 text-light" />
                <span className="text-[10px] text-light">Add more</span>
              </button>
            )}
          </div>
        )}

        {/* Analyse button */}
        {canAnalyse && (
          <button
            onClick={handleAnalyse}
            disabled={analysing}
            className="w-full py-4 rounded-pill bg-accent text-ink font-bold text-base shadow-accent active:scale-[0.97] transition-transform disabled:opacity-60 disabled:pointer-events-none flex items-center justify-center gap-2"
          >
            {analysing ? (
              <>
                <span className="w-4 h-4 rounded-full border-2 border-ink/30 border-t-ink animate-spin block" />
                Preparing…
              </>
            ) : (
              "Analyse My Face →"
            )}
          </button>
        )}

        {photos.length === 0 && (
          <p className="text-center text-xs text-light pt-2">
            Photos are used only for analysis and are never shared.
          </p>
        )}
      </div>
    </main>
  );
}
