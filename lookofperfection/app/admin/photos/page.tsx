"use client";

import { useState } from "react";

const categories = [
  { value: "logo", label: "Logo / Brand" },
  { value: "lashes", label: "Lashes" },
  { value: "photography", label: "Photography" },
];

export default function AdminPhotosPage() {
  const [password, setPassword] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("photography");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [isFeatured, setIsFeatured] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [status, setStatus] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  function handleFileChange(selectedFile: File | null) {
    setFile(selectedFile);

    if (!selectedFile) {
      setPreviewUrl("");
      return;
    }

    setPreviewUrl(URL.createObjectURL(selectedFile));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!file) {
      setStatus("Choose a photo first.");
      return;
    }

    setIsUploading(true);
    setStatus("Uploading photo...");

    const formData = new FormData();
    formData.append("password", password);
    formData.append("title", title);
    formData.append("category", category);
    formData.append("displayOrder", displayOrder);
    formData.append("isFeatured", String(isFeatured));
    formData.append("file", file);

    const response = await fetch("/api/admin/photos", {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
      setStatus(result.error || "Upload failed.");
      setIsUploading(false);
      return;
    }

    setStatus("Photo uploaded successfully.");
    setTitle("");
    setDisplayOrder("0");
    setIsFeatured(false);
    setFile(null);
    setPreviewUrl("");

    const input = document.getElementById("photo-file") as HTMLInputElement;
    if (input) input.value = "";

    setIsUploading(false);
  }

  return (
    <main className="min-h-screen bg-[#030202] px-4 py-10 text-white">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <p className="text-xs font-black uppercase tracking-[0.35em] text-[#FFD700]">
            Admin
          </p>
          <h1 className="mt-3 text-4xl font-black text-[#FFF1B8]">
            Upload Site Photos
          </h1>
          <p className="mt-3 text-sm leading-7 text-white/60">
            Upload logo, lash photos, and photography portfolio images for Look
            Of Perfection.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-[2rem] border border-[#FFD700]/25 bg-white/[0.05] p-6 shadow-[0_30px_100px_rgba(0,0,0,0.45)]"
        >
          <div className="grid gap-5">
            <label className="grid gap-2">
              <span className="text-sm font-bold text-[#FFF1B8]">
                Admin Password
              </span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-white outline-none focus:border-[#FFD700]"
                placeholder="Enter admin password"
                required
              />
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-bold text-[#FFF1B8]">
                Photo Title
              </span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-white outline-none focus:border-[#FFD700]"
                placeholder="Example: Graduation Glam"
              />
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-bold text-[#FFF1B8]">
                Category
              </span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-white outline-none focus:border-[#FFD700]"
              >
                {categories.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-bold text-[#FFF1B8]">
                Display Order
              </span>
              <input
                type="number"
                value={displayOrder}
                onChange={(event) => setDisplayOrder(event.target.value)}
                className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-white outline-none focus:border-[#FFD700]"
              />
            </label>

            <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/25 p-4">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(event) => setIsFeatured(event.target.checked)}
              />
              <span className="text-sm font-semibold text-white/75">
                Mark as featured
              </span>
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-bold text-[#FFF1B8]">
                Upload Image
              </span>
              <input
                id="photo-file"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) =>
                  handleFileChange(event.target.files?.[0] || null)
                }
                className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-white outline-none focus:border-[#FFD700]"
                required
              />
            </label>

            {previewUrl && (
              <div className="overflow-hidden rounded-[1.5rem] border border-[#FFD700]/20">
                <img
                  src={previewUrl}
                  alt="Photo preview"
                  className="max-h-[420px] w-full object-cover"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isUploading}
              className="rounded-full bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] px-6 py-4 text-sm font-black uppercase tracking-[0.14em] text-black disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isUploading ? "Uploading..." : "Upload Photo"}
            </button>

            {status && (
              <p className="rounded-2xl border border-white/10 bg-black/25 p-4 text-sm text-white/75">
                {status}
              </p>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}