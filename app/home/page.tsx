"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  RefreshCw,
  Heart,
  MessageCircle,
  X,
  Send,
  MoreVertical,
  User as UserIcon,
  UserPlus,
  UserCheck,
  Mail,
  FileText,
  Users,
  ChevronDown,
  Search,
  Flag,
} from "lucide-react";
import { BottomNav } from "@/components/BottomNav";

type BackendComment = {
  commentId?: number;
  userId?: number;
  username?: string;
  firstName?: string;
  lastName?: string;
  content?: string;
  createdDate?: string;
  profilePictureUrl?: string;
  email?: string;
  bio?: string;
  followerCount?: number;
  followingCount?: number;
  postCount?: number;
};

type BackendPost = {
  postId: number;
  userId: number;
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  bio?: string;
  profilePictureUrl?: string;
  title?: string;
  description?: string;
  contentUrl?: string;
  createdDate: string;
  likeCount: number;
  commentCount: number;
  likedByCurrentUser?: boolean;
  followerCount?: number;
  followingCount?: number;
  postCount?: number;
};

type PostComment = {
  id: string;
  userId: number;
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  bio?: string;
  userAvatar?: string;
  content: string;
  createdAt: string;
  followerCount?: number;
  followingCount?: number;
  postCount?: number;
};

type FeedPost = {
  id: string;
  userId: number;
  content: string;
  image?: string;
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  bio?: string;
  userAvatar?: string;
  createdAt: string;
  likesCount: number;
  commentsCount: number;
  isLiked: boolean;
  followerCount?: number;
  followingCount?: number;
  postCount?: number;
};

type UserProfile = {
  userId: number;
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  bio?: string;
  profilePictureUrl?: string;
  followerCount?: number;
  followingCount?: number;
  postCount?: number;
};

export default function HomePage() {
  const router = useRouter();

  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [selectedPost, setSelectedPost] = useState<FeedPost | null>(null);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const [sortOrder, setSortOrder] = useState("newest");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [following, setFollowing] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [checkingFollowStatus, setCheckingFollowStatus] = useState(false);
  const [creatingChat, setCreatingChat] = useState(false);

  const [reportPost, setReportPost] = useState<FeedPost | null>(null);
  const [reportReason, setReportReason] = useState("");
  const [reporting, setReporting] = useState(false);

  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");

  const formatTimeAgo = (dateString?: string) => {
    if (!dateString) return "Recently";

    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "Recently";

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();

    const minutes = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const getDisplayName = (user?: {
    firstName?: string;
    lastName?: string;
    username?: string;
  }) => {
    if (!user) return "Unknown User";

    const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim();
    return fullName || user.username || "Unknown User";
  };

  const mapPost = (post: BackendPost): FeedPost => ({
    id: String(post.postId),
    userId: post.userId,
    content: post.description || post.title || "No content",
    image: post.contentUrl || undefined,
    username: post.username || "unknown",
    firstName: post.firstName,
    lastName: post.lastName,
    email: post.email,
    bio: post.bio,
    userAvatar: post.profilePictureUrl,
    createdAt: post.createdDate,
    likesCount: post.likeCount ?? 0,
    commentsCount: post.commentCount ?? 0,
    isLiked: post.likedByCurrentUser ?? false,
    followerCount: post.followerCount ?? 0,
    followingCount: post.followingCount ?? 0,
    postCount: post.postCount ?? 0,
  });

  const mapComment = (comment: BackendComment, index: number): PostComment => {
    const safeUserId = comment.userId ?? 0;
    const safeCreatedAt = comment.createdDate ?? new Date().toISOString();
    const fallbackId = `${safeUserId}-${safeCreatedAt}-${index}`;

    return {
      id: String(comment.commentId ?? fallbackId),
      userId: safeUserId,
      username: comment.username || "unknown",
      firstName: comment.firstName,
      lastName: comment.lastName,
      email: comment.email,
      bio: comment.bio,
      userAvatar: comment.profilePictureUrl,
      content: comment.content || "",
      createdAt: safeCreatedAt,
      followerCount: comment.followerCount ?? 0,
      followingCount: comment.followingCount ?? 0,
      postCount: comment.postCount ?? 0,
    };
  };

  const filteredAndSortedPosts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = posts.filter((post) => {
      if (!normalizedQuery) return true;

      const fullName = getDisplayName(post).toLowerCase();
      const username = post.username.toLowerCase();

      return (
        fullName.includes(normalizedQuery) || username.includes(normalizedQuery)
      );
    });

    filtered.sort((a, b) => {
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();

      if (sortOrder === "oldest") {
        return timeA - timeB;
      }

      return timeB - timeA;
    });

    return filtered;
  }, [posts, sortOrder, searchQuery]);

  const loadPosts = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await fetch("http://localhost:8080/api/posts", {
        method: "GET",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(`Failed to load posts: ${response.status}`);
      }

      const data: BackendPost[] = await response.json();
      setPosts(data.map(mapPost));
    } catch (err) {
      console.error("Error loading posts:", err);
      setError("Could not load posts.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const getFollowStatus = async (userId: number) => {
    const response = await fetch(
      `http://localhost:8080/api/follows/status/${userId}`,
      {
        credentials: "include",
      },
    );

    if (!response.ok) {
      throw new Error(`Failed to check follow status: ${response.status}`);
    }

    const data: boolean = await response.json();
    return data;
  };

  const openUserModal = async (user: UserProfile) => {
    try {
      setCheckingFollowStatus(true);

      const userResponse = await fetch(
        `http://localhost:8080/api/users/${user.userId}`,
        {
          credentials: "include",
        },
      );

      if (!userResponse.ok) {
        throw new Error(`Failed to load user profile: ${userResponse.status}`);
      }

      const fullUser: UserProfile = await userResponse.json();

      setSelectedUser(fullUser);
      setShowUserModal(true);

      const followState = await getFollowStatus(user.userId);
      setIsFollowing(followState);
    } catch (error) {
      console.error("Error opening user modal:", error);

      setSelectedUser(user);
      setShowUserModal(true);
      setIsFollowing(false);
    } finally {
      setCheckingFollowStatus(false);
    }
  };

  const closeUserModal = () => {
    setShowUserModal(false);
    setSelectedUser(null);
    setIsFollowing(false);
    setFollowing(false);
    setCreatingChat(false);
    setCheckingFollowStatus(false);
  };

  const handleFollowToggle = async () => {
    if (!selectedUser) return;

    try {
      setFollowing(true);

      const response = await fetch(
        `http://localhost:8080/api/follows/${selectedUser.userId}`,
        {
          method: isFollowing ? "DELETE" : "POST",
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error(
          `Failed to ${isFollowing ? "unfollow" : "follow"} user: ${response.status}`,
        );
      }

      const newFollowState = !isFollowing;
      setIsFollowing(newFollowState);

      setSelectedUser((prev) =>
        prev
          ? {
              ...prev,
              followerCount: newFollowState
                ? (prev.followerCount ?? 0) + 1
                : Math.max(0, (prev.followerCount ?? 0) - 1),
            }
          : prev,
      );
    } catch (error) {
      console.error("Error updating follow state:", error);
      alert(`Could not ${isFollowing ? "unfollow" : "follow"} user`);
    } finally {
      setFollowing(false);
    }
  };

  const handleCreateChat = async () => {
    if (!selectedUser) return;

    try {
      setCreatingChat(true);

      const response = await fetch(
        `http://localhost:8080/api/chats/create/${selectedUser.userId}`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error(`Failed to create chat: ${response.status}`);
      }

      const chatId: number = await response.json();

      setShowUserModal(false);
      setSelectedUser(null);

      router.push(`/chat?open=${chatId}`);
    } catch (error) {
      console.error("Error creating chat:", error);
      alert("Could not create chat");
    } finally {
      setCreatingChat(false);
    }
  };

  const handleLike = async (postId: string) => {
    const targetPost = posts.find((post) => post.id === postId);
    if (!targetPost) return;

    const method = targetPost.isLiked ? "DELETE" : "POST";

    try {
      const response = await fetch(
        `http://localhost:8080/api/posts/${postId}/like`,
        {
          method,
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error(`Failed to update like: ${response.status}`);
      }

      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                isLiked: !post.isLiked,
                likesCount: post.isLiked
                  ? Math.max(0, post.likesCount - 1)
                  : post.likesCount + 1,
              }
            : post,
        ),
      );

      if (selectedPost?.id === postId) {
        setSelectedPost((prev) =>
          prev
            ? {
                ...prev,
                isLiked: !prev.isLiked,
                likesCount: prev.isLiked
                  ? Math.max(0, prev.likesCount - 1)
                  : prev.likesCount + 1,
              }
            : prev,
        );
      }
    } catch (err) {
      console.error("Error updating like:", err);
    }
  };

  const openCommentsModal = async (post: FeedPost) => {
    setSelectedPost(post);
    setCommentText("");
    setComments([]);
    setCommentsLoading(true);

    try {
      const response = await fetch(
        `http://localhost:8080/api/posts/${post.id}/comments`,
        {
          method: "GET",
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error(`Failed to load comments: ${response.status}`);
      }

      const data: BackendComment[] = await response.json();
      setComments(data.map((comment, index) => mapComment(comment, index)));
    } catch (err) {
      console.error("Error loading comments:", err);
      setComments([]);
    } finally {
      setCommentsLoading(false);
    }
  };

  const closeCommentsModal = () => {
    setSelectedPost(null);
    setComments([]);
    setCommentText("");
    setCommentsLoading(false);
    setSubmittingComment(false);
  };

  const handleAddComment = async () => {
    if (!selectedPost) return;

    const trimmed = commentText.trim();
    if (!trimmed) return;

    try {
      setSubmittingComment(true);

      const response = await fetch(
        `http://localhost:8080/api/posts/${selectedPost.id}/comments`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ content: trimmed }),
        },
      );

      if (!response.ok) {
        throw new Error(`Failed to add comment: ${response.status}`);
      }

      const createdComment: BackendComment = await response.json();
      const mappedComment = mapComment(createdComment, comments.length);

      setComments((prev) => [...prev, mappedComment]);
      setCommentText("");

      setPosts((prev) =>
        prev.map((post) =>
          post.id === selectedPost.id
            ? {
                ...post,
                commentsCount: post.commentsCount + 1,
              }
            : post,
        ),
      );

      setSelectedPost((prev) =>
        prev
          ? {
              ...prev,
              commentsCount: prev.commentsCount + 1,
            }
          : prev,
      );
    } catch (err) {
      console.error("Error adding comment:", err);
    } finally {
      setSubmittingComment(false);
    }
  };

  const showToast = (
    message: string,
    type: "success" | "error" = "success",
  ) => {
    setToastMessage(message);
    setToastType(type);

    window.setTimeout(() => {
      setToastMessage("");
    }, 3000);
  };

  const handleReportPost = async () => {
    if (!reportPost) return;

    const reason = reportReason.trim();

    if (!reason) {
      showToast("Please write a reason for the report.", "error");
      return;
    }

    try {
      setReporting(true);

      const response = await fetch(
        `http://localhost:8080/api/posts/${reportPost.id}/report?reason=${encodeURIComponent(reason)}`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      if (!response.ok) {
        if (response.status === 400) {
          throw new Error("You already reported this post.");
        }

        throw new Error(`Could not report this post: ${response.status}`);
      }

      setReportPost(null);
      setReportReason("");
      showToast("Post has been reported.", "success");
    } catch (error) {
      console.error("Error reporting post:", error);
      showToast(
        error instanceof Error ? error.message : "Could not report this post.",
        "error",
      );
    } finally {
      setReporting(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  return (
    <div className="min-h-screen bg-[#edf4ef] pb-24">
      {toastMessage && (
        <div className="fixed left-1/2 top-5 z-[200] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 px-4">
          <div
            className={`rounded-2xl px-5 py-4 text-center text-sm font-semibold text-white shadow-xl ${
              toastType === "success" ? "bg-emerald-500" : "bg-red-500"
            }`}
          >
            {toastMessage}
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-sm font-bold text-white shadow-sm">
                ✦
              </div>
              <h1 className="text-lg font-bold tracking-tight text-gray-900">
                SocialHub
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="appearance-none rounded-full border border-gray-200 bg-white py-2 pl-4 pr-10 text-sm font-medium text-gray-700 outline-none transition focus:border-emerald-500"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              </div>

              <button
                onClick={() => loadPosts(true)}
                className="rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-emerald-500"
                disabled={refreshing}
                type="button"
              >
                <RefreshCw
                  className={`h-5 w-5 ${refreshing ? "animate-spin" : ""}`}
                />
              </button>
            </div>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or username..."
              className="w-full rounded-2xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm text-gray-700 outline-none transition focus:border-emerald-500"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1200px] px-3 py-5 sm:px-4">
        <div className="mx-auto max-w-xl space-y-4">
          {loading && (
            <div className="rounded-2xl bg-white p-6 text-center text-gray-500 shadow-sm">
              Loading posts...
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl bg-white p-6 text-center text-red-500 shadow-sm">
              {error}
            </div>
          )}

          {!loading && !error && filteredAndSortedPosts.length === 0 && (
            <div className="rounded-2xl bg-white p-6 text-center text-gray-500 shadow-sm">
              No posts found.
            </div>
          )}

          {!loading &&
            !error &&
            filteredAndSortedPosts.map((post) => (
              <article
                key={post.id}
                className="overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-sm"
              >
                <div className="flex items-start justify-between px-4 pt-4">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        openUserModal({
                          userId: post.userId,
                          username: post.username,
                          firstName: post.firstName,
                          lastName: post.lastName,
                          email: post.email,
                          bio: post.bio,
                          profilePictureUrl: post.userAvatar,
                          followerCount: post.followerCount,
                          followingCount: post.followingCount,
                          postCount: post.postCount,
                        })
                      }
                      className="relative"
                    >
                      {post.userAvatar ? (
                        <img
                          src={post.userAvatar}
                          alt={post.username}
                          className="h-11 w-11 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                          <UserIcon className="h-5 w-5" />
                        </div>
                      )}
                      <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-400" />
                    </button>

                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          openUserModal({
                            userId: post.userId,
                            username: post.username,
                            firstName: post.firstName,
                            lastName: post.lastName,
                            email: post.email,
                            bio: post.bio,
                            profilePictureUrl: post.userAvatar,
                            followerCount: post.followerCount,
                            followingCount: post.followingCount,
                            postCount: post.postCount,
                          })
                        }
                        className="text-left"
                      >
                        <h2 className="text-lg font-bold leading-none text-gray-900 hover:text-emerald-600">
                          {getDisplayName(post)}
                        </h2>
                      </button>

                      <p className="mt-1 text-sm text-gray-500">
                        {formatTimeAgo(post.createdAt)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setReportPost(post);
                      setReportReason("");
                    }}
                    className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-red-500"
                  >
                    <MoreVertical className="h-5 w-5" />
                  </button>
                </div>

                <div className="px-4 pb-5 pt-4">
                  <p className="text-[28px] leading-relaxed text-gray-900">
                    {post.content}
                  </p>

                  {post.image && (
                    <img
                      src={post.image}
                      alt="Post"
                      className="mt-4 h-auto max-h-[420px] w-full rounded-2xl bg-slate-50 object-contain"
                    />
                  )}
                </div>

                <div className="flex items-center gap-8 border-t border-gray-200 px-4 py-4">
                  <button
                    type="button"
                    onClick={() => handleLike(post.id)}
                    className="flex items-center gap-2 text-gray-700 transition hover:opacity-80"
                  >
                    <Heart
                      className={`h-5 w-5 ${
                        post.isLiked
                          ? "fill-red-500 text-red-500"
                          : "text-slate-500"
                      }`}
                    />
                    <span className="text-base font-medium">
                      {post.likesCount}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openCommentsModal(post)}
                    className="flex items-center gap-2 text-gray-700 transition hover:opacity-80"
                  >
                    <MessageCircle className="h-5 w-5 text-emerald-500" />
                    <span className="text-base font-medium">
                      {post.commentsCount}
                    </span>
                  </button>
                </div>
              </article>
            ))}
        </div>
      </main>

      {selectedPost && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 sm:items-center">
          <div className="flex h-[85vh] w-full max-w-2xl flex-col rounded-t-3xl bg-white shadow-2xl sm:h-[80vh] sm:rounded-3xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-4 py-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Comments</h3>
                <p className="text-sm text-gray-500">
                  {getDisplayName(selectedPost)}
                </p>
              </div>

              <button
                type="button"
                onClick={closeCommentsModal}
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-gray-200 px-4 py-4">
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() =>
                    openUserModal({
                      userId: selectedPost.userId,
                      username: selectedPost.username,
                      firstName: selectedPost.firstName,
                      lastName: selectedPost.lastName,
                      email: selectedPost.email,
                      bio: selectedPost.bio,
                      profilePictureUrl: selectedPost.userAvatar,
                      followerCount: selectedPost.followerCount,
                      followingCount: selectedPost.followingCount,
                      postCount: selectedPost.postCount,
                    })
                  }
                >
                  {selectedPost.userAvatar ? (
                    <img
                      src={selectedPost.userAvatar}
                      alt={selectedPost.username}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                      <UserIcon className="h-4 w-4" />
                    </div>
                  )}
                </button>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        openUserModal({
                          userId: selectedPost.userId,
                          username: selectedPost.username,
                          firstName: selectedPost.firstName,
                          lastName: selectedPost.lastName,
                          email: selectedPost.email,
                          bio: selectedPost.bio,
                          profilePictureUrl: selectedPost.userAvatar,
                          followerCount: selectedPost.followerCount,
                          followingCount: selectedPost.followingCount,
                          postCount: selectedPost.postCount,
                        })
                      }
                      className="text-left"
                    >
                      <span className="font-semibold text-gray-900 hover:text-emerald-600">
                        {getDisplayName(selectedPost)}
                      </span>
                    </button>

                    <span className="text-xs text-gray-500">
                      {formatTimeAgo(selectedPost.createdAt)}
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-gray-700">
                    {selectedPost.content}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {commentsLoading && (
                <div className="rounded-2xl bg-gray-50 p-4 text-center text-gray-500">
                  Loading comments...
                </div>
              )}

              {!commentsLoading && comments.length === 0 && (
                <div className="rounded-2xl bg-gray-50 p-4 text-center text-gray-500">
                  No comments yet. Be the first to comment.
                </div>
              )}

              {!commentsLoading &&
                comments.map((comment, index) => (
                  <div
                    key={
                      comment.id ||
                      `${comment.userId}-${comment.createdAt}-${index}`
                    }
                    className="flex items-start gap-3"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        openUserModal({
                          userId: comment.userId,
                          username: comment.username,
                          firstName: comment.firstName,
                          lastName: comment.lastName,
                          email: comment.email,
                          bio: comment.bio,
                          profilePictureUrl: comment.userAvatar,
                          followerCount: comment.followerCount,
                          followingCount: comment.followingCount,
                          postCount: comment.postCount,
                        })
                      }
                    >
                      {comment.userAvatar ? (
                        <img
                          src={comment.userAvatar}
                          alt={comment.username}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                          <UserIcon className="h-4 w-4" />
                        </div>
                      )}
                    </button>

                    <div className="flex-1 rounded-2xl bg-gray-50 px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            openUserModal({
                              userId: comment.userId,
                              username: comment.username,
                              firstName: comment.firstName,
                              lastName: comment.lastName,
                              email: comment.email,
                              bio: comment.bio,
                              profilePictureUrl: comment.userAvatar,
                              followerCount: comment.followerCount,
                              followingCount: comment.followingCount,
                              postCount: comment.postCount,
                            })
                          }
                          className="text-left"
                        >
                          <span className="font-semibold text-gray-900 hover:text-emerald-600">
                            {getDisplayName(comment)}
                          </span>
                        </button>

                        <span className="text-xs text-gray-500">
                          {formatTimeAgo(comment.createdAt)}
                        </span>
                      </div>

                      <p className="mt-1 text-sm leading-relaxed text-gray-700">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                ))}
            </div>

            <div className="border-t border-gray-200 px-4 py-4">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddComment();
                    }
                  }}
                  placeholder="Write a comment..."
                  className="h-12 flex-1 rounded-full border border-gray-200 px-4 text-sm outline-none transition focus:border-emerald-500"
                />

                <button
                  type="button"
                  onClick={handleAddComment}
                  disabled={submittingComment || !commentText.trim()}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showUserModal && selectedUser && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-2xl font-bold text-slate-800">
                User Profile
              </h3>
              <button
                onClick={closeUserModal}
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="text-center">
              {selectedUser.profilePictureUrl ? (
                <img
                  src={selectedUser.profilePictureUrl}
                  alt={selectedUser.username}
                  className="mx-auto h-24 w-24 rounded-full border-4 border-white object-cover shadow-md"
                />
              ) : (
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-violet-100 text-violet-600 shadow-md">
                  <UserIcon className="h-8 w-8" />
                </div>
              )}

              <p className="mt-4 text-xl font-bold text-slate-900">
                @{selectedUser.username}
              </p>

              {selectedUser.bio?.trim() ? (
                <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-slate-600">
                  {selectedUser.bio}
                </p>
              ) : (
                <p className="mt-4 text-sm text-slate-400">
                  This user has not added a bio yet.
                </p>
              )}

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-slate-50 px-3 py-3">
                  <p className="text-lg font-bold text-slate-900">
                    {selectedUser.postCount ?? 0}
                  </p>
                  <p className="text-xs text-slate-500">Posts</p>
                </div>

                <div className="rounded-2xl bg-slate-50 px-3 py-3">
                  <p className="text-lg font-bold text-slate-900">
                    {selectedUser.followerCount ?? 0}
                  </p>
                  <p className="text-xs text-slate-500">Followers</p>
                </div>

                <div className="rounded-2xl bg-slate-50 px-3 py-3">
                  <p className="text-lg font-bold text-slate-900">
                    {selectedUser.followingCount ?? 0}
                  </p>
                  <p className="text-xs text-slate-500">Following</p>
                </div>
              </div>

              <div className="mt-5 space-y-3 text-left">
                {selectedUser.email && (
                  <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3">
                    <Mail className="h-4 w-4 text-violet-500" />
                    <span className="text-sm text-slate-700">
                      {selectedUser.email}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3">
                  <FileText className="h-4 w-4 text-violet-500" />
                  <span className="text-sm text-slate-700">
                    Username: @{selectedUser.username}
                  </span>
                </div>

                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3">
                  <Users className="h-4 w-4 text-violet-500" />
                  <span className="text-sm text-slate-700">
                    Connect with this user
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                onClick={handleFollowToggle}
                disabled={following || checkingFollowStatus}
                className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-70 ${
                  isFollowing
                    ? "bg-slate-700 hover:bg-slate-800"
                    : "bg-violet-600 hover:bg-violet-700"
                }`}
              >
                {checkingFollowStatus ? (
                  "Checking..."
                ) : isFollowing ? (
                  <>
                    <UserCheck className="h-4 w-4" />
                    {following ? "Updating..." : "Following"}
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    {following ? "Updating..." : "Follow"}
                  </>
                )}
              </button>

              <button
                onClick={handleCreateChat}
                disabled={creatingChat}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-70"
              >
                <MessageCircle className="h-4 w-4" />
                {creatingChat ? "Opening..." : "Message"}
              </button>
            </div>
          </div>
        </div>
      )}

      {reportPost && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flag className="h-5 w-5 text-red-500" />
                <h3 className="text-xl font-bold text-slate-900">
                  Report Post
                </h3>
              </div>

              <button
                type="button"
                onClick={() => {
                  setReportPost(null);
                  setReportReason("");
                }}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mb-4 text-sm text-slate-500">
              Tell us why you want to report this post.
            </p>

            <div className="mb-4 rounded-2xl bg-slate-50 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Reporting
              </p>
              <p className="mt-1 line-clamp-2 text-sm text-slate-700">
                {reportPost.content}
              </p>
            </div>

            <textarea
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Example: Spam, harassment, inappropriate content..."
              className="min-h-[120px] w-full resize-none rounded-2xl border border-gray-200 p-4 text-sm outline-none transition focus:border-red-400"
            />

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setReportPost(null);
                  setReportReason("");
                }}
                className="rounded-2xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-200"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleReportPost}
                disabled={reporting || !reportReason.trim()}
                className="rounded-2xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {reporting ? "Reporting..." : "Report"}
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
