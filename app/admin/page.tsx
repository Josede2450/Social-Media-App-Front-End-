"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Trash2,
  RefreshCw,
  MessageCircle,
  Flag,
  Search,
  ChevronDown,
  Users,
  Pencil,
  X,
  Save,
} from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { useRouter } from "next/navigation";

type AdminComment = {
  commentId: number;
  id?: number;
  postId: number;
  userId: number;
  username: string;
  firstName?: string;
  lastName?: string;
  content: string;
  createdDate: string;
};

type AdminPost = {
  postId: number;
  userId: number;
  username: string;
  firstName?: string;
  lastName?: string;
  title?: string;
  description?: string;
  contentUrl?: string;
  createdDate: string;
  likeCount: number;
  commentCount: number;
  comments?: AdminComment[];
};

type AdminReport = {
  reportId: number;
  postId: number;
  postContent?: string;
  reporterId: number;
  reporterUsername: string;
  reason: string;
};

type AdminUser = {
  userId: number;
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  bio?: string;
  phoneNumber?: string;
  profilePictureUrl?: string;
  role?: string;
  dateCreated?: string;
  lastLogin?: string;
};

type AdminSection = "reports" | "posts" | "users";

export default function AdminPage() {
  const router = useRouter();
  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [activeSection, setActiveSection] = useState<AdminSection>("reports");

  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);

  const [loadingPosts, setLoadingPosts] = useState(true);
  const [loadingReports, setLoadingReports] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [postSearch, setPostSearch] = useState("");
  const [reportSearch, setReportSearch] = useState("");
  const [userSearch, setUserSearch] = useState("");

  const [postSort, setPostSort] = useState("newest");
  const [reportSort, setReportSort] = useState("newest");
  const [userSort, setUserSort] = useState("newest");

  const [postPage, setPostPage] = useState(1);
  const [reportPage, setReportPage] = useState(1);
  const [userPage, setUserPage] = useState(1);

  const [editingPost, setEditingPost] = useState<AdminPost | null>(null);
  const [editingComment, setEditingComment] = useState<AdminComment | null>(
    null,
  );
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);

  const postsPerPage = 3;
  const reportsPerPage = 5;
  const usersPerPage = 5;

  const getDisplayName = (item: {
    firstName?: string;
    lastName?: string;
    username?: string;
  }) => {
    const fullName = `${item.firstName || ""} ${item.lastName || ""}`.trim();
    return fullName || item.username || "Unknown User";
  };

  const handleUnauthorizedAdminResponse = (res: Response) => {
    if (res.status === 401 || res.redirected) {
      router.replace("/signin");
      return true;
    }

    if (res.status === 403) {
      router.replace("/home");
      return true;
    }

    return false;
  };

  const checkAdminAccess = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/users/me", {
        credentials: "include",
      });

      if (res.status === 401 || res.redirected) {
        router.replace("/signin");
        return;
      }

      if (!res.ok) {
        router.replace("/signin");
        return;
      }

      const user = await res.json();

      if (user.role !== "ADMIN") {
        router.replace("/home");
        return;
      }

      setCheckingAdmin(false);
    } catch (error) {
      console.error("Error checking admin access:", error);
      router.replace("/signin");
    }
  };

  const loadPosts = async () => {
    try {
      setLoadingPosts(true);

      const res = await fetch("http://localhost:8080/api/admin/posts", {
        credentials: "include",
      });

      if (handleUnauthorizedAdminResponse(res)) return;

      if (!res.ok) {
        throw new Error(`Failed to load admin posts: ${res.status}`);
      }

      const data: AdminPost[] = await res.json();
      setPosts(data);
    } catch (err) {
      console.error("Error loading admin posts:", err);
      alert("Could not load admin posts.");
    } finally {
      setLoadingPosts(false);
    }
  };

  const loadReports = async () => {
    try {
      setLoadingReports(true);

      const res = await fetch("http://localhost:8080/api/admin/reports", {
        credentials: "include",
      });

      if (handleUnauthorizedAdminResponse(res)) return;

      if (!res.ok) {
        throw new Error(`Failed to load reports: ${res.status}`);
      }

      const data: AdminReport[] = await res.json();
      setReports(data);
    } catch (err) {
      console.error("Error loading reports:", err);
      alert("Could not load reports.");
    } finally {
      setLoadingReports(false);
    }
  };

  const loadUsers = async () => {
    try {
      setLoadingUsers(true);

      const res = await fetch("http://localhost:8080/api/admin/users", {
        credentials: "include",
      });

      if (handleUnauthorizedAdminResponse(res)) return;

      if (!res.ok) {
        throw new Error(`Failed to load users: ${res.status}`);
      }

      const data: AdminUser[] = await res.json();
      setUsers(data);
    } catch (err) {
      console.error("Error loading users:", err);
      alert("Could not load users.");
    } finally {
      setLoadingUsers(false);
    }
  };

  const refreshAll = async () => {
    await Promise.all([loadPosts(), loadReports(), loadUsers()]);
  };

  const filteredReports = useMemo(() => {
    const query = reportSearch.trim().toLowerCase();

    const filtered = reports.filter((report) => {
      if (!query) return true;

      return (
        String(report.reportId).includes(query) ||
        String(report.postId).includes(query) ||
        String(report.reporterId).includes(query) ||
        report.reporterUsername?.toLowerCase().includes(query) ||
        report.reason?.toLowerCase().includes(query) ||
        report.postContent?.toLowerCase().includes(query)
      );
    });

    filtered.sort((a, b) => {
      if (reportSort === "oldest") return a.reportId - b.reportId;
      if (reportSort === "postId") return a.postId - b.postId;
      return b.reportId - a.reportId;
    });

    return filtered;
  }, [reports, reportSearch, reportSort]);

  const filteredPosts = useMemo(() => {
    const query = postSearch.trim().toLowerCase();

    const filtered = posts.filter((post) => {
      const name = getDisplayName(post).toLowerCase();

      if (!query) return true;

      return (
        String(post.postId).includes(query) ||
        String(post.userId).includes(query) ||
        post.username?.toLowerCase().includes(query) ||
        name.includes(query) ||
        post.description?.toLowerCase().includes(query) ||
        post.title?.toLowerCase().includes(query) ||
        post.comments?.some((comment) =>
          comment.content?.toLowerCase().includes(query),
        )
      );
    });

    filtered.sort((a, b) => {
      if (postSort === "oldest") {
        return (
          new Date(a.createdDate).getTime() - new Date(b.createdDate).getTime()
        );
      }

      if (postSort === "mostComments") {
        return b.commentCount - a.commentCount;
      }

      if (postSort === "mostLikes") {
        return b.likeCount - a.likeCount;
      }

      return (
        new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()
      );
    });

    return filtered;
  }, [posts, postSearch, postSort]);

  const filteredUsers = useMemo(() => {
    const query = userSearch.trim().toLowerCase();

    const filtered = users.filter((user) => {
      const name = getDisplayName(user).toLowerCase();

      if (!query) return true;

      return (
        String(user.userId).includes(query) ||
        user.username?.toLowerCase().includes(query) ||
        name.includes(query) ||
        user.email?.toLowerCase().includes(query) ||
        user.role?.toLowerCase().includes(query) ||
        user.phoneNumber?.toLowerCase().includes(query)
      );
    });

    filtered.sort((a, b) => {
      if (userSort === "oldest") return a.userId - b.userId;
      if (userSort === "username") {
        return (a.username || "").localeCompare(b.username || "");
      }
      if (userSort === "role") {
        return (a.role || "").localeCompare(b.role || "");
      }

      return b.userId - a.userId;
    });

    return filtered;
  }, [users, userSearch, userSort]);

  const totalReportPages = Math.max(
    1,
    Math.ceil(filteredReports.length / reportsPerPage),
  );

  const totalPostPages = Math.max(
    1,
    Math.ceil(filteredPosts.length / postsPerPage),
  );

  const totalUserPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / usersPerPage),
  );

  const visibleReports = filteredReports.slice(
    (reportPage - 1) * reportsPerPage,
    reportPage * reportsPerPage,
  );

  const visiblePosts = filteredPosts.slice(
    (postPage - 1) * postsPerPage,
    postPage * postsPerPage,
  );

  const visibleUsers = filteredUsers.slice(
    (userPage - 1) * usersPerPage,
    userPage * usersPerPage,
  );

  const deletePost = async (postId: number) => {
    if (!confirm("Delete this post?")) return;

    const res = await fetch(`http://localhost:8080/api/admin/posts/${postId}`, {
      method: "DELETE",
      credentials: "include",
    });

    if (handleUnauthorizedAdminResponse(res)) return;

    if (!res.ok) {
      alert("Could not delete post.");
      return;
    }

    setPosts((prev) => prev.filter((post) => post.postId !== postId));
    setReports((prev) => prev.filter((report) => report.postId !== postId));
  };

  const updatePost = async () => {
    if (!editingPost) return;

    const res = await fetch(
      `http://localhost:8080/api/admin/posts/${editingPost.postId}`,
      {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: editingPost.title || "",
          description: editingPost.description || "",
        }),
      },
    );

    if (handleUnauthorizedAdminResponse(res)) return;

    if (!res.ok) {
      alert("Could not update post.");
      return;
    }

    const updated: AdminPost = await res.json();

    setPosts((prev) =>
      prev.map((post) => (post.postId === updated.postId ? updated : post)),
    );

    setEditingPost(null);
  };

  const deleteComment = async (postId: number, commentId: number) => {
    if (!confirm("Delete this comment?")) return;

    const res = await fetch(
      `http://localhost:8080/api/admin/comments/${commentId}`,
      {
        method: "DELETE",
        credentials: "include",
      },
    );

    if (handleUnauthorizedAdminResponse(res)) return;

    if (!res.ok) {
      alert("Could not delete comment.");
      return;
    }

    setPosts((prev) =>
      prev.map((post) =>
        post.postId === postId
          ? {
              ...post,
              commentCount: Math.max(0, post.commentCount - 1),
              comments: post.comments?.filter(
                (comment) => (comment.commentId ?? comment.id) !== commentId,
              ),
            }
          : post,
      ),
    );
  };

  const updateComment = async () => {
    if (!editingComment) return;

    const res = await fetch(
      `http://localhost:8080/api/admin/comments/${editingComment.commentId}`,
      {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: editingComment.content || "",
        }),
      },
    );

    if (handleUnauthorizedAdminResponse(res)) return;

    if (!res.ok) {
      alert("Could not update comment.");
      return;
    }

    const updated: AdminComment = await res.json();

    setPosts((prev) =>
      prev.map((post) =>
        post.postId === updated.postId
          ? {
              ...post,
              comments: post.comments?.map((comment) =>
                comment.commentId === updated.commentId ? updated : comment,
              ),
            }
          : post,
      ),
    );

    setEditingComment(null);
  };

  const deleteReport = async (reportId: number) => {
    if (!confirm("Delete this report?")) return;

    const res = await fetch(
      `http://localhost:8080/api/admin/reports/${reportId}`,
      {
        method: "DELETE",
        credentials: "include",
      },
    );

    if (handleUnauthorizedAdminResponse(res)) return;

    if (!res.ok) {
      alert("Could not delete report.");
      return;
    }

    setReports((prev) => prev.filter((report) => report.reportId !== reportId));
  };

  const deleteReportedPost = async (reportId: number, postId: number) => {
    if (!confirm("Delete the reported post?")) return;

    const res = await fetch(
      `http://localhost:8080/api/admin/reports/${reportId}/post`,
      {
        method: "DELETE",
        credentials: "include",
      },
    );

    if (handleUnauthorizedAdminResponse(res)) return;

    if (!res.ok) {
      alert("Could not delete reported post.");
      return;
    }

    setPosts((prev) => prev.filter((post) => post.postId !== postId));
    setReports((prev) => prev.filter((report) => report.reportId !== reportId));
  };

  const updateUser = async () => {
    if (!editingUser) return;

    const res = await fetch(
      `http://localhost:8080/api/admin/users/${editingUser.userId}`,
      {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: editingUser.username || "",
          firstName: editingUser.firstName || "",
          lastName: editingUser.lastName || "",
          email: editingUser.email || "",
          bio: editingUser.bio || "",
          phoneNumber: editingUser.phoneNumber || "",
          profilePictureUrl: editingUser.profilePictureUrl || "",
          role: editingUser.role || "USER",
        }),
      },
    );

    if (handleUnauthorizedAdminResponse(res)) return;

    if (!res.ok) {
      alert("Could not update user.");
      return;
    }

    const updated: AdminUser = await res.json();

    setUsers((prev) =>
      prev.map((user) => (user.userId === updated.userId ? updated : user)),
    );

    setEditingUser(null);
  };

  const deleteUser = async (userId: number) => {
    if (!confirm("Delete this user? This can also delete related data."))
      return;

    const res = await fetch(`http://localhost:8080/api/admin/users/${userId}`, {
      method: "DELETE",
      credentials: "include",
    });

    if (handleUnauthorizedAdminResponse(res)) return;

    if (!res.ok) {
      alert("Could not delete user.");
      return;
    }

    setUsers((prev) => prev.filter((user) => user.userId !== userId));
    setPosts((prev) => prev.filter((post) => post.userId !== userId));
    setReports((prev) => prev.filter((report) => report.reporterId !== userId));
  };

  useEffect(() => {
    checkAdminAccess();
  }, []);

  useEffect(() => {
    if (!checkingAdmin) {
      refreshAll();
    }
  }, [checkingAdmin]);

  useEffect(() => {
    setReportPage(1);
  }, [reportSearch, reportSort]);

  useEffect(() => {
    setPostPage(1);
  }, [postSearch, postSort]);

  useEffect(() => {
    setUserPage(1);
  }, [userSearch, userSort]);

  const Pagination = ({
    currentPage,
    totalPages,
    onChange,
  }: {
    currentPage: number;
    totalPages: number;
    onChange: (page: number) => void;
  }) => {
    return (
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        {Array.from({ length: totalPages }, (_, index) => index + 1).map(
          (page) => (
            <button
              key={page}
              type="button"
              onClick={() => onChange(page)}
              className={`h-9 min-w-9 rounded-full px-3 text-sm font-semibold ${
                currentPage === page
                  ? "bg-emerald-500 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {page}
            </button>
          ),
        )}
      </div>
    );
  };

  if (checkingAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#edf4ef]">
        <p className="text-sm text-slate-500">Checking admin access...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#edf4ef] pb-28">
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Admin Panel</h1>
            <p className="text-sm text-slate-500">
              Manage reports, posts, comments, and users
            </p>
          </div>

          <button
            onClick={refreshAll}
            className="flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600"
            type="button"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => setActiveSection("reports")}
            className={`rounded-2xl border px-5 py-4 text-left shadow-sm ${
              activeSection === "reports"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-gray-200 bg-white text-slate-700"
            }`}
          >
            <div className="flex items-center gap-2">
              <Flag className="h-5 w-5" />
              <span className="font-bold">Reports</span>
            </div>
            <p className="mt-1 text-sm opacity-80">{reports.length} total</p>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection("posts")}
            className={`rounded-2xl border px-5 py-4 text-left shadow-sm ${
              activeSection === "posts"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-gray-200 bg-white text-slate-700"
            }`}
          >
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              <span className="font-bold">Posts & Comments</span>
            </div>
            <p className="mt-1 text-sm opacity-80">{posts.length} total</p>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection("users")}
            className={`rounded-2xl border px-5 py-4 text-left shadow-sm ${
              activeSection === "users"
                ? "border-violet-200 bg-violet-50 text-violet-700"
                : "border-gray-200 bg-white text-slate-700"
            }`}
          >
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              <span className="font-bold">Users</span>
            </div>
            <p className="mt-1 text-sm opacity-80">{users.length} total</p>
          </button>
        </div>

        {activeSection === "reports" && (
          <section className="rounded-[28px] border border-red-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flag className="h-5 w-5 text-red-500" />
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Reports</h2>
                  <p className="text-xs text-slate-400">
                    Showing {visibleReports.length} of {filteredReports.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_230px]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={reportSearch}
                  onChange={(e) => setReportSearch(e.target.value)}
                  placeholder="Search reports..."
                  className="w-full rounded-2xl border border-red-100 bg-red-50/40 py-3 pl-10 pr-4 text-sm outline-none focus:border-red-300"
                />
              </div>

              <div className="relative">
                <select
                  value={reportSort}
                  onChange={(e) => setReportSort(e.target.value)}
                  className="w-full appearance-none rounded-2xl border border-red-100 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-red-300"
                >
                  <option value="newest">Newest reports first</option>
                  <option value="oldest">Oldest reports first</option>
                  <option value="postId">Order by Post ID</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            {loadingReports && (
              <p className="rounded-2xl bg-red-50 p-4 text-sm text-slate-500">
                Loading reports...
              </p>
            )}

            {!loadingReports && visibleReports.length === 0 && (
              <p className="rounded-2xl bg-red-50 p-4 text-sm text-slate-500">
                No reports found.
              </p>
            )}

            <div className="space-y-3">
              {visibleReports.map((report) => (
                <div
                  key={report.reportId}
                  className="rounded-2xl border border-red-100 bg-red-50 px-4 py-4"
                >
                  <p className="text-sm font-bold text-red-700">
                    Report ID: {report.reportId}
                  </p>

                  <p className="mt-2 text-sm text-slate-700">
                    <span className="font-semibold">Reason:</span>{" "}
                    {report.reason}
                  </p>

                  <p className="mt-1 text-sm text-slate-700">
                    <span className="font-semibold">Reported by:</span> @
                    {report.reporterUsername} | User ID: {report.reporterId}
                  </p>

                  <p className="mt-1 text-sm text-slate-700">
                    <span className="font-semibold">Post ID:</span>{" "}
                    {report.postId}
                  </p>

                  {report.postContent && (
                    <p className="mt-1 text-sm text-slate-700">
                      <span className="font-semibold">Post:</span>{" "}
                      {report.postContent}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => deleteReport(report.reportId)}
                      className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
                      type="button"
                    >
                      Delete Report
                    </button>

                    <button
                      onClick={() =>
                        deleteReportedPost(report.reportId, report.postId)
                      }
                      className="rounded-full bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600"
                      type="button"
                    >
                      Delete Post
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <Pagination
              currentPage={reportPage}
              totalPages={totalReportPages}
              onChange={setReportPage}
            />
          </section>
        )}

        {activeSection === "posts" && (
          <section className="rounded-[28px] border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-emerald-500" />
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Posts & Comments
                  </h2>
                  <p className="text-xs text-slate-400">
                    Showing {visiblePosts.length} of {filteredPosts.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={postSearch}
                  onChange={(e) => setPostSearch(e.target.value)}
                  placeholder="Search posts, users, comments..."
                  className="w-full rounded-2xl border border-emerald-100 bg-emerald-50/40 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-300"
                />
              </div>

              <div className="relative">
                <select
                  value={postSort}
                  onChange={(e) => setPostSort(e.target.value)}
                  className="w-full appearance-none rounded-2xl border border-emerald-100 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-emerald-300"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="mostComments">Most comments</option>
                  <option value="mostLikes">Most likes</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            {loadingPosts && (
              <div className="rounded-2xl bg-emerald-50 p-6 text-center text-slate-500">
                Loading posts...
              </div>
            )}

            {!loadingPosts && visiblePosts.length === 0 && (
              <div className="rounded-2xl bg-emerald-50 p-6 text-center text-slate-500">
                No posts found.
              </div>
            )}

            <div className="space-y-5">
              {visiblePosts.map((post) => (
                <div
                  key={post.postId}
                  className="rounded-[24px] border border-gray-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        {getDisplayName(post)}
                      </h2>

                      <p className="text-xs text-slate-400">
                        Post ID: {post.postId} | User ID: {post.userId}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditingPost(post)}
                        className="rounded-full bg-emerald-50 p-2 text-emerald-600 hover:bg-emerald-100"
                        type="button"
                      >
                        <Pencil className="h-5 w-5" />
                      </button>

                      <button
                        onClick={() => deletePost(post.postId)}
                        className="rounded-full bg-red-50 p-2 text-red-500 hover:bg-red-100"
                        type="button"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-4 text-lg text-slate-900">
                    {post.description || post.title || "No content"}
                  </p>

                  {post.contentUrl && (
                    <img
                      src={post.contentUrl}
                      alt="Post"
                      className="mt-4 max-h-[300px] w-full rounded-2xl object-contain"
                    />
                  )}

                  <div className="mt-4 flex gap-4 text-sm text-slate-500">
                    <span>{post.likeCount} likes</span>
                    <span>{post.commentCount} comments</span>
                  </div>

                  <div className="mt-5 rounded-2xl bg-slate-50 p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <MessageCircle className="h-4 w-4 text-emerald-500" />
                      <h3 className="font-bold text-slate-800">Comments</h3>
                    </div>

                    {post.comments?.length ? (
                      <div className="space-y-3">
                        {post.comments.map((comment) => {
                          const commentId = comment.commentId ?? comment.id;

                          return (
                            <div
                              key={commentId}
                              className="flex items-start justify-between gap-3 rounded-xl bg-white px-4 py-3"
                            >
                              <div>
                                <p className="text-sm font-semibold text-slate-900">
                                  {getDisplayName(comment)}
                                </p>

                                <p className="text-sm text-slate-700">
                                  {comment.content}
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                  Comment ID: {commentId}
                                </p>
                              </div>

                              <div className="flex gap-2">
                                <button
                                  onClick={() => setEditingComment(comment)}
                                  className="rounded-full bg-emerald-50 p-2 text-emerald-600 hover:bg-emerald-100"
                                  type="button"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>

                                <button
                                  onClick={() =>
                                    deleteComment(
                                      post.postId,
                                      Number(commentId),
                                    )
                                  }
                                  className="rounded-full bg-red-50 p-2 text-red-500 hover:bg-red-100"
                                  type="button"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-400">No comments.</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <Pagination
              currentPage={postPage}
              totalPages={totalPostPages}
              onChange={setPostPage}
            />
          </section>
        )}

        {activeSection === "users" && (
          <section className="rounded-[28px] border border-violet-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-violet-500" />
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Users</h2>
                  <p className="text-xs text-slate-400">
                    Showing {visibleUsers.length} of {filteredUsers.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search users..."
                  className="w-full rounded-2xl border border-violet-100 bg-violet-50/40 py-3 pl-10 pr-4 text-sm outline-none focus:border-violet-300"
                />
              </div>

              <div className="relative">
                <select
                  value={userSort}
                  onChange={(e) => setUserSort(e.target.value)}
                  className="w-full appearance-none rounded-2xl border border-violet-100 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-violet-300"
                >
                  <option value="newest">Newest ID first</option>
                  <option value="oldest">Oldest ID first</option>
                  <option value="username">Username A-Z</option>
                  <option value="role">Role A-Z</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            {loadingUsers && (
              <div className="rounded-2xl bg-violet-50 p-6 text-center text-slate-500">
                Loading users...
              </div>
            )}

            {!loadingUsers && visibleUsers.length === 0 && (
              <div className="rounded-2xl bg-violet-50 p-6 text-center text-slate-500">
                No users found.
              </div>
            )}

            <div className="space-y-3">
              {visibleUsers.map((user) => (
                <div
                  key={user.userId}
                  className="rounded-2xl border border-violet-100 bg-violet-50/60 p-4"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-center gap-3">
                      {user.profilePictureUrl ? (
                        <img
                          src={user.profilePictureUrl}
                          alt={user.username}
                          className="h-12 w-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-100 font-bold text-violet-600">
                          {getDisplayName(user).charAt(0)}
                        </div>
                      )}

                      <div>
                        <h3 className="font-bold text-slate-900">
                          {getDisplayName(user)}
                        </h3>
                        <p className="text-sm text-slate-500">
                          @{user.username} | User ID: {user.userId}
                        </p>
                        <p className="text-sm text-slate-500">
                          {user.email || "No email"}
                        </p>
                        <span className="mt-2 inline-flex rounded-full bg-white px-3 py-1 text-xs font-bold text-violet-700">
                          {user.role || "USER"}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingUser(user)}
                        className="rounded-full bg-white p-2 text-violet-600 hover:bg-violet-100"
                      >
                        <Pencil className="h-5 w-5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteUser(user.userId)}
                        className="rounded-full bg-white p-2 text-red-500 hover:bg-red-100"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Pagination
              currentPage={userPage}
              totalPages={totalUserPages}
              onChange={setUserPage}
            />
          </section>
        )}
      </section>

      {editingPost && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg rounded-[28px] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Edit Post</h3>
              <button
                type="button"
                onClick={() => setEditingPost(null)}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <input
              value={editingPost.title || ""}
              onChange={(e) =>
                setEditingPost({ ...editingPost, title: e.target.value })
              }
              placeholder="Title"
              className="mb-3 w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-400"
            />

            <textarea
              value={editingPost.description || ""}
              onChange={(e) =>
                setEditingPost({
                  ...editingPost,
                  description: e.target.value,
                })
              }
              placeholder="Description"
              className="min-h-[140px] w-full resize-none rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-400"
            />

            <button
              type="button"
              onClick={updatePost}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-600"
            >
              <Save className="h-4 w-4" />
              Save Post
            </button>
          </div>
        </div>
      )}

      {editingComment && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg rounded-[28px] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Edit Comment</h3>
              <button
                type="button"
                onClick={() => setEditingComment(null)}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <textarea
              value={editingComment.content || ""}
              onChange={(e) =>
                setEditingComment({
                  ...editingComment,
                  content: e.target.value,
                })
              }
              placeholder="Comment"
              className="min-h-[140px] w-full resize-none rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-400"
            />

            <button
              type="button"
              onClick={updateComment}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-600"
            >
              <Save className="h-4 w-4" />
              Save Comment
            </button>
          </div>
        </div>
      )}

      {editingUser && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/40 px-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Edit User</h3>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={editingUser.username || ""}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, username: e.target.value })
                }
                placeholder="Username"
                className="rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-violet-400"
              />

              <select
                value={editingUser.role || "USER"}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, role: e.target.value })
                }
                className="rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-violet-400"
              >
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
              </select>

              <input
                value={editingUser.firstName || ""}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, firstName: e.target.value })
                }
                placeholder="First name"
                className="rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-violet-400"
              />

              <input
                value={editingUser.lastName || ""}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, lastName: e.target.value })
                }
                placeholder="Last name"
                className="rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-violet-400"
              />

              <input
                value={editingUser.email || ""}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, email: e.target.value })
                }
                placeholder="Email"
                className="rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-violet-400"
              />

              <input
                value={editingUser.phoneNumber || ""}
                onChange={(e) =>
                  setEditingUser({
                    ...editingUser,
                    phoneNumber: e.target.value,
                  })
                }
                placeholder="Phone number"
                className="rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-violet-400"
              />

              <input
                value={editingUser.profilePictureUrl || ""}
                onChange={(e) =>
                  setEditingUser({
                    ...editingUser,
                    profilePictureUrl: e.target.value,
                  })
                }
                placeholder="Profile picture URL"
                className="rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-violet-400 sm:col-span-2"
              />

              <textarea
                value={editingUser.bio || ""}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, bio: e.target.value })
                }
                placeholder="Bio"
                className="min-h-[120px] resize-none rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-violet-400 sm:col-span-2"
              />
            </div>

            <button
              type="button"
              onClick={updateUser}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-500 px-4 py-3 text-sm font-bold text-white hover:bg-violet-600"
            >
              <Save className="h-4 w-4" />
              Save User
            </button>
          </div>
        </div>
      )}

      <BottomNav />
    </main>
  );
}
