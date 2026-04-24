"use client";

import Link from "next/link";
import { Heart, MessageCircle, MoreVertical } from "lucide-react";

interface Post {
  id: string;
  content: string;
  image?: string;
  username: string;
  userAvatar: string;
  createdAt: string;
  likesCount: number;
  commentsCount: number;
  isLiked?: boolean;
}

interface PostCardProps {
  post: Post;
  onLike: (postId: string) => void;
}

export default function PostCard({ post, onLike }: PostCardProps) {
  const formatTimeAgo = (dateString: string) => {
    const diff = Math.floor(
      (Date.now() - new Date(dateString).getTime()) / 60000,
    );
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    return `${Math.floor(diff / 1440)}d ago`;
  };

  return (
    <div className="overflow-hidden rounded-[24px] border border-[#d7ddd9] bg-white shadow-[0_4px_14px_rgba(0,0,0,0.08)]">
      <div className="flex items-start justify-between px-4 pt-4">
        <Link
          href={`/profile/${post.username}`}
          className="flex items-center gap-3"
        >
          <div className="relative shrink-0">
            <img
              src={post.userAvatar || "/default-avatar.png"}
              alt={post.username}
              className="h-11 w-11 rounded-full object-cover border border-gray-200"
            />
            <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
          </div>

          <div className="leading-tight">
            <p className="text-[15px] font-semibold text-slate-900">
              {post.username}
            </p>
            <p className="mt-1 text-[12px] text-slate-500">
              {formatTimeAgo(post.createdAt)}
            </p>
          </div>
        </Link>

        <button className="rounded-full p-1 text-slate-500 transition hover:bg-slate-100">
          <MoreVertical className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pb-5 pt-4">
        <p className="text-[15px] leading-relaxed text-slate-900">
          {post.content}
        </p>
      </div>

      {post.image && (
        <div className="px-4 pb-4">
          <img
            src={post.image}
            alt="Post content"
            className="h-[220px] w-full rounded-[18px] object-cover"
          />
        </div>
      )}

      <div className="border-t border-[#e5e7eb]" />

      <div className="flex items-center gap-8 px-4 py-4">
        <button
          onClick={() => onLike(post.id)}
          className="flex items-center gap-2"
        >
          <Heart
            className={`h-5 w-5 ${
              post.isLiked ? "fill-red-500 text-red-500" : "text-slate-500"
            }`}
          />
          <span className="text-[15px] font-medium text-slate-800">
            {post.likesCount}
          </span>
        </button>

        <Link href={`/post/${post.id}`} className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50">
            <MessageCircle className="h-4 w-4 text-emerald-600" />
          </div>
          <span className="text-[15px] font-medium text-slate-800">
            {post.commentsCount}
          </span>
        </Link>
      </div>
    </div>
  );
}
