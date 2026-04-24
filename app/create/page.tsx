"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles, ImagePlus, User as UserIcon } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";

type CurrentUser = {
  userId: number;
  username: string;
  firstName?: string;
  lastName?: string;
  profilePictureUrl?: string;
};

export default function CreatePostPage() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [content, setContent] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const maxChars = 500;
  const maxImageSizeMb = 12;
  const maxImageSizeBytes = maxImageSizeMb * 1024 * 1024;

  const getDisplayName = (user?: CurrentUser | null) => {
    if (!user) return "User";

    const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim();
    return fullName || user.username;
  };

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await fetch("http://localhost:8080/api/users/me", {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Failed to load user");
        }

        const data: CurrentUser = await response.json();
        setCurrentUser(data);
      } catch (err) {
        console.error("Error loading user:", err);
      }
    };

    loadUser();
  }, []);

  const handleSelectImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.size > maxImageSizeBytes) {
      setSelectedImage(null);
      setImagePreview(null);
      setError(`Image is too large. Max upload size is ${maxImageSizeMb} MB.`);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    setError("");
    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handlePost = async () => {
    if (!content.trim()) {
      setError("Write something before posting.");
      return;
    }

    if (selectedImage && selectedImage.size > maxImageSizeBytes) {
      setError(`Image is too large. Max upload size is ${maxImageSizeMb} MB.`);
      return;
    }

    try {
      setPosting(true);
      setError("");

      const formData = new FormData();
      formData.append("description", content.trim());

      if (selectedImage) {
        formData.append("image", selectedImage);
      }

      const response = await fetch("http://localhost:8080/api/posts", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Failed to create post: ${response.status}`);
      }

      window.location.href = "/home";
    } catch (err) {
      console.error("Error creating post:", err);
      setError("Could not create post.");
    } finally {
      setPosting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#edf4ef] pb-24">
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-[64px] max-w-5xl items-center justify-between px-4">
          <Link
            href="/home"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>

          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-emerald-500" />
            <h1 className="text-[18px] font-bold text-slate-900">
              Create Post
            </h1>
          </div>

          <button
            onClick={handlePost}
            disabled={posting}
            className="rounded-full bg-emerald-500 px-6 py-2 text-sm font-semibold text-white hover:bg-emerald-600 disabled:opacity-60"
          >
            {posting ? "Posting..." : "Post"}
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-4 py-4">
        <div className="mx-auto max-w-xl space-y-4">
          <div className="rounded-[22px] border border-gray-200 bg-white p-5 shadow">
            <div className="flex items-center gap-3">
              {currentUser?.profilePictureUrl ? (
                <img
                  src={currentUser.profilePictureUrl}
                  alt={currentUser.username}
                  className="h-12 w-12 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <UserIcon className="h-5 w-5" />
                </div>
              )}

              <div>
                <p className="text-sm font-bold text-slate-900">
                  {getDisplayName(currentUser)}
                </p>
                <p className="text-sm text-emerald-600">
                  @{currentUser?.username || "username"}
                </p>
              </div>
            </div>

            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value.slice(0, maxChars))}
              placeholder="What's on your mind? ✨"
              className="mt-5 h-[180px] w-full rounded-2xl bg-slate-50 px-4 py-4 text-sm outline-none"
            />

            {imagePreview && (
              <img
                src={imagePreview}
                alt="Preview"
                className="mt-4 h-[220px] w-full rounded-2xl object-cover"
              />
            )}

            {error && (
              <div className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <div className="my-5 border-t" />

            <div className="flex items-center justify-between">
              <div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 rounded-full bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-700"
                  type="button"
                >
                  <ImagePlus className="h-5 w-5" />
                  Add Photo
                </button>

                <p className="mt-2 text-xs text-slate-400">
                  Max image size: {maxImageSizeMb} MB
                </p>
              </div>

              <span className="text-sm text-slate-500">
                {content.length}/{maxChars}
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleSelectImage}
              className="hidden"
            />
          </div>
        </div>
      </section>

      <BottomNav />
    </main>
  );
}
