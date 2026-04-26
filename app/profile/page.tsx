"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LogOut,
  Pencil,
  Grid3X3,
  Sparkles,
  Heart,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  X,
  User as UserIcon,
  ImagePlus,
  UserPlus,
  UserCheck,
  Mail,
  FileText,
  Users,
} from "lucide-react";
import { BottomNav } from "@/components/BottomNav";

type User = {
  userId: number;
  username: string;
  firstName?: string;
  lastName?: string;
  bio?: string;
  email?: string;
  followerCount?: number;
  followingCount?: number;
  postCount?: number;
  profilePictureUrl?: string;
};

type Post = {
  postId: number;
  userId: number;
  title?: string;
  description?: string;
  contentUrl?: string;
  likeCount?: number;
  commentCount?: number;
};

type Comment = {
  id: number;
  content: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  postId?: number;
};

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const [expandedPostId, setExpandedPostId] = useState<number | null>(null);
  const [commentsByPost, setCommentsByPost] = useState<
    Record<number, Comment[]>
  >({});
  const [loadingComments, setLoadingComments] = useState<
    Record<number, boolean>
  >({});

  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [editDescription, setEditDescription] = useState("");
  const [editPostImageFile, setEditPostImageFile] = useState<File | null>(null);
  const [editPostImagePreview, setEditPostImagePreview] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const editPostImageInputRef = useRef<HTMLInputElement | null>(null);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editFirstName, setEditFirstName] = useState("");
  const [editLastName, setEditLastName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [profilePictureFile, setProfilePictureFile] = useState<File | null>(
    null,
  );
  const [profilePicturePreview, setProfilePicturePreview] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [following, setFollowing] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [checkingFollowStatus, setCheckingFollowStatus] = useState(false);
  const [creatingChat, setCreatingChat] = useState(false);

  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [followers, setFollowers] = useState<User[]>([]);
  const [followingUsers, setFollowingUsers] = useState<User[]>([]);
  const [loadingFollowers, setLoadingFollowers] = useState(false);
  const [loadingFollowing, setLoadingFollowing] = useState(false);

  const BIO_MAX_LENGTH = 500;

  const getDisplayName = (targetUser?: User | Comment | null) => {
    if (!targetUser) return "Profile";

    const fullName =
      `${targetUser.firstName || ""} ${targetUser.lastName || ""}`.trim();

    return fullName || targetUser.username || "Profile";
  };

  const loadData = async () => {
    try {
      setLoading(true);

      const userRes = await fetch("http://localhost:8080/api/users/me", {
        credentials: "include",
      });

      if (!userRes.ok) {
        throw new Error(`Failed to load user: ${userRes.status}`);
      }

      const userData: User = await userRes.json();
      setUser(userData);

      const postsRes = await fetch("http://localhost:8080/api/posts", {
        credentials: "include",
      });

      if (!postsRes.ok) {
        throw new Error(`Failed to load posts: ${postsRes.status}`);
      }

      const postsData: Post[] = await postsRes.json();

      const myPosts = postsData.filter(
        (post) => post.userId === userData.userId,
      );

      setPosts(myPosts);
    } catch (err) {
      console.error("Error loading profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async (postId: number) => {
    if (commentsByPost[postId]) return;

    try {
      setLoadingComments((prev) => ({ ...prev, [postId]: true }));

      const res = await fetch(
        `http://localhost:8080/api/posts/${postId}/comments`,
        {
          credentials: "include",
        },
      );

      if (!res.ok) {
        throw new Error(`Failed to load comments: ${res.status}`);
      }

      const data: Comment[] = await res.json();

      setCommentsByPost((prev) => ({
        ...prev,
        [postId]: data,
      }));
    } catch (err) {
      console.error("Error loading comments:", err);
    } finally {
      setLoadingComments((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const handleTogglePost = async (postId: number) => {
    if (expandedPostId === postId) {
      setExpandedPostId(null);
      return;
    }

    setExpandedPostId(postId);
    await loadComments(postId);
  };

  const openEditModal = (post: Post) => {
    setEditingPost(post);
    setEditDescription(post.description || "");
    setEditPostImageFile(null);
    setEditPostImagePreview(post.contentUrl || "");
  };

  const closeEditModal = () => {
    setEditingPost(null);
    setEditDescription("");
    setEditPostImageFile(null);
    setEditPostImagePreview("");
  };

  const openProfileEditModal = () => {
    setEditFirstName(user?.firstName || "");
    setEditLastName(user?.lastName || "");
    setEditBio(user?.bio || "");
    setProfilePictureFile(null);
    setProfilePicturePreview(user?.profilePictureUrl || "");
    setIsEditingProfile(true);
  };

  const closeProfileEditModal = () => {
    setIsEditingProfile(false);
    setEditFirstName(user?.firstName || "");
    setEditLastName(user?.lastName || "");
    setEditBio(user?.bio || "");
    setProfilePictureFile(null);
    setProfilePicturePreview(user?.profilePictureUrl || "");
  };

  const handleSelectProfilePicture = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setProfilePictureFile(file);
    setProfilePicturePreview(URL.createObjectURL(file));
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    const trimmedBio = editBio.trim();

    if (trimmedBio.length > BIO_MAX_LENGTH) {
      alert("Bio cannot be more than 500 characters");
      return;
    }

    try {
      setSavingProfile(true);

      const formData = new FormData();
      formData.append("firstName", editFirstName.trim());
      formData.append("lastName", editLastName.trim());
      formData.append("bio", trimmedBio);

      if (profilePictureFile) {
        formData.append("profilePicture", profilePictureFile);
      }

      const response = await fetch(
        "http://localhost:8080/api/users/me/profile",
        {
          method: "PUT",
          credentials: "include",
          body: formData,
        },
      );

      if (!response.ok) {
        throw new Error(`Failed to update profile: ${response.status}`);
      }

      const updatedUser: User = await response.json();

      setUser((prev) =>
        prev
          ? {
              ...prev,
              ...updatedUser,
            }
          : updatedUser,
      );

      setIsEditingProfile(false);
      setProfilePictureFile(null);
    } catch (err) {
      console.error("Error updating profile:", err);
      alert("Could not update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSelectEditPostImage = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setEditPostImageFile(file);
    setEditPostImagePreview(URL.createObjectURL(file));
  };

  const handleSaveEdit = async () => {
    if (!editingPost) return;

    try {
      setSavingEdit(true);

      const formData = new FormData();
      formData.append("title", editingPost.title || "");
      formData.append("description", editDescription.trim());

      if (editPostImageFile) {
        formData.append("image", editPostImageFile);
      }

      const response = await fetch(
        `http://localhost:8080/api/posts/${editingPost.postId}`,
        {
          method: "PUT",
          credentials: "include",
          body: formData,
        },
      );

      if (!response.ok) {
        throw new Error(`Failed to update post: ${response.status}`);
      }

      const updatedPost: Post = await response.json();

      setPosts((prev) =>
        prev.map((post) =>
          post.postId === updatedPost.postId
            ? {
                ...post,
                ...updatedPost,
              }
            : post,
        ),
      );

      closeEditModal();
    } catch (err) {
      console.error("Error updating post:", err);
      alert("Could not update post");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleLogout = async () => {
    try {
      const response = await fetch("http://localhost:8080/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(`Logout failed: ${response.status}`);
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      console.error("Logout error:", err);
      alert("Could not log out");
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

  const openUserModal = async (targetUser: User) => {
    try {
      setCheckingFollowStatus(true);

      const userResponse = await fetch(
        `http://localhost:8080/api/users/${targetUser.userId}`,
        {
          credentials: "include",
        },
      );

      if (!userResponse.ok) {
        throw new Error(`Failed to load user profile: ${userResponse.status}`);
      }

      const fullUser: User = await userResponse.json();

      setSelectedUser(fullUser);
      setShowUserModal(true);

      const followState = await getFollowStatus(targetUser.userId);
      setIsFollowing(followState);
    } catch (error) {
      console.error("Error opening user modal:", error);
      setSelectedUser(targetUser);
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

  const openFollowersModal = async () => {
    if (!user) return;

    try {
      setLoadingFollowers(true);
      setShowFollowersModal(true);

      const response = await fetch(
        `http://localhost:8080/api/follows/followers/${user.userId}`,
        {
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error(`Failed to load followers: ${response.status}`);
      }

      const data: User[] = await response.json();
      setFollowers(data);
    } catch (error) {
      console.error("Error loading followers:", error);
      setFollowers([]);
    } finally {
      setLoadingFollowers(false);
    }
  };

  const openFollowingModal = async () => {
    if (!user) return;

    try {
      setLoadingFollowing(true);
      setShowFollowingModal(true);

      const response = await fetch(
        `http://localhost:8080/api/follows/following/${user.userId}`,
        {
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error(`Failed to load following: ${response.status}`);
      }

      const data: User[] = await response.json();
      setFollowingUsers(data);
    } catch (error) {
      console.error("Error loading following:", error);
      setFollowingUsers([]);
    } finally {
      setLoadingFollowing(false);
    }
  };

  const closeFollowListModal = () => {
    setShowFollowersModal(false);
    setShowFollowingModal(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-[#edf4ef] pb-24">
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-[62px] max-w-5xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-emerald-500" />
            <h1 className="text-[18px] font-bold text-slate-900">
              {getDisplayName(user)}
            </h1>
          </div>

          <div className="flex items-center gap-5">
            <button
              onClick={handleLogout}
              className="text-red-500 transition hover:text-red-600"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-5">
        <div className="mx-auto max-w-xl space-y-4">
          <section className="overflow-hidden rounded-[22px] border border-gray-200 bg-white shadow-[0_6px_20px_rgba(0,0,0,0.08)]">
            <div className="h-28 bg-emerald-500" />

            <div className="relative px-4 pb-6 pt-12">
              <div className="absolute -top-14 left-4">
                <div className="relative">
                  {user?.profilePictureUrl ? (
                    <img
                      src={user.profilePictureUrl}
                      alt="Profile"
                      className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-md"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-emerald-50 text-emerald-600 shadow-md">
                      <UserIcon className="h-8 w-8" />
                    </div>
                  )}
                  <span className="absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-white bg-emerald-500" />
                </div>
              </div>

              <div className="absolute right-4 top-4">
                <button
                  onClick={openProfileEditModal}
                  className="flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-emerald-600"
                >
                  <Pencil className="h-4 w-4" />
                  Edit Profile
                </button>
              </div>

              <div className="space-y-2">
                <h2 className="text-[17px] font-bold text-slate-900">
                  {getDisplayName(user)}
                </h2>

                <p className="text-sm font-semibold text-emerald-600">
                  @{user?.username || "username"}
                </p>

                <p className="text-sm text-slate-600">
                  {user?.bio?.trim()
                    ? user.bio
                    : "Add a bio so people can know more about you."}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-gray-200 bg-slate-50 py-4 text-center">
                  <p className="text-[18px] font-bold text-slate-900">
                    {user?.postCount ?? posts.length}
                  </p>
                  <p className="text-xs text-slate-600">Posts</p>
                </div>

                <button
                  onClick={openFollowersModal}
                  className="rounded-2xl border border-gray-200 bg-slate-50 py-4 text-center"
                >
                  <p className="text-[18px] font-bold text-slate-900">
                    {user?.followerCount ?? 0}
                  </p>
                  <p className="text-xs text-slate-600">Followers</p>
                </button>

                <button
                  onClick={openFollowingModal}
                  className="rounded-2xl border border-gray-200 bg-slate-50 py-4 text-center"
                >
                  <p className="text-[18px] font-bold text-slate-900">
                    {user?.followingCount ?? 0}
                  </p>
                  <p className="text-xs text-slate-600">Following</p>
                </button>
              </div>
            </div>
          </section>

          <section className="rounded-[22px] border border-gray-200 bg-white px-4 py-4 shadow-[0_6px_20px_rgba(0,0,0,0.08)]">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100">
                <Grid3X3 className="h-4 w-4 text-emerald-600" />
              </div>
              <h3 className="text-[15px] font-bold text-slate-900">My Posts</h3>
            </div>
          </section>

          {loading && (
            <section className="rounded-[20px] border border-gray-200 bg-white px-6 py-9 text-center shadow-[0_6px_20px_rgba(0,0,0,0.08)]">
              <p className="text-sm text-slate-500">Loading profile...</p>
            </section>
          )}

          {!loading && posts.length === 0 && (
            <section className="mx-auto mt-10 max-w-[300px] rounded-[20px] border border-gray-200 bg-white px-6 py-9 text-center shadow-[0_6px_20px_rgba(0,0,0,0.08)]">
              <div className="mx-auto mb-5 flex h-18 w-18 items-center justify-center rounded-full bg-emerald-100">
                <Grid3X3 className="h-8 w-8 text-emerald-600" />
              </div>

              <h4 className="text-[16px] font-bold text-slate-900">
                No Posts Yet
              </h4>
              <p className="mt-3 text-sm text-slate-500">
                Share your first post with the world!
              </p>

              <Link
                href="/create"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
              >
                <Sparkles className="h-4 w-4" />
                Create Post
              </Link>
            </section>
          )}

          {!loading &&
            posts.length > 0 &&
            posts.map((post) => {
              const isExpanded = expandedPostId === post.postId;
              const isOwner = user?.userId === post.userId;
              const comments = commentsByPost[post.postId] || [];

              return (
                <section
                  key={post.postId}
                  className="overflow-hidden rounded-[22px] border border-gray-200 bg-white p-4 shadow-[0_6px_20px_rgba(0,0,0,0.08)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <p className="text-sm text-slate-800">
                        {post.description || "No content"}
                      </p>
                    </div>

                    {isOwner && (
                      <button
                        onClick={() => openEditModal(post)}
                        className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                    )}
                  </div>

                  {post.contentUrl && (
                    <img
                      src={post.contentUrl}
                      alt="Post"
                      className="mt-4 w-full rounded-2xl object-cover"
                    />
                  )}

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Heart className="h-4 w-4" />
                        <span>{post.likeCount ?? 0} likes</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <MessageCircle className="h-4 w-4" />
                        <span>{post.commentCount ?? 0} comments</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleTogglePost(post.postId)}
                      className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-emerald-600 transition hover:bg-emerald-50"
                    >
                      {isExpanded ? (
                        <>
                          Hide details <ChevronUp className="h-4 w-4" />
                        </>
                      ) : (
                        <>
                          View details <ChevronDown className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <h4 className="mb-3 text-sm font-bold text-slate-900">
                        Comments
                      </h4>

                      {loadingComments[post.postId] ? (
                        <p className="text-sm text-slate-500">
                          Loading comments...
                        </p>
                      ) : comments.length === 0 ? (
                        <p className="text-sm text-slate-500">
                          No comments yet.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {comments.map((comment) => (
                            <div
                              key={comment.id}
                              className="rounded-xl bg-white p-3 shadow-sm"
                            >
                              <p className="text-xs font-semibold text-emerald-600">
                                {getDisplayName(comment)}
                              </p>
                              <p className="mt-1 text-sm text-slate-700">
                                {comment.content}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </section>
              );
            })}
        </div>
      </main>

      {showFollowersModal && (
        <div className="fixed inset-0 z-[101] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg rounded-[24px] bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Followers</h3>
              <button
                onClick={closeFollowListModal}
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[60vh] space-y-3 overflow-y-auto">
              {loadingFollowers ? (
                <p className="text-sm text-slate-500">Loading followers...</p>
              ) : followers.length === 0 ? (
                <p className="text-sm text-slate-500">No followers found.</p>
              ) : (
                followers.map((follower) => (
                  <button
                    key={follower.userId}
                    onClick={() => {
                      closeFollowListModal();
                      openUserModal(follower);
                    }}
                    className="flex w-full items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-left transition hover:bg-slate-100"
                  >
                    {follower.profilePictureUrl ? (
                      <img
                        src={follower.profilePictureUrl}
                        alt={follower.username}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                        <UserIcon className="h-5 w-5" />
                      </div>
                    )}

                    <div>
                      <p className="font-semibold text-slate-900">
                        {getDisplayName(follower)}
                      </p>
                      <p className="text-sm text-emerald-600">
                        @{follower.username}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {showFollowingModal && (
        <div className="fixed inset-0 z-[101] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg rounded-[24px] bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Following</h3>
              <button
                onClick={closeFollowListModal}
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[60vh] space-y-3 overflow-y-auto">
              {loadingFollowing ? (
                <p className="text-sm text-slate-500">Loading following...</p>
              ) : followingUsers.length === 0 ? (
                <p className="text-sm text-slate-500">No following found.</p>
              ) : (
                followingUsers.map((followedUser) => (
                  <button
                    key={followedUser.userId}
                    onClick={() => {
                      closeFollowListModal();
                      openUserModal(followedUser);
                    }}
                    className="flex w-full items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-left transition hover:bg-slate-100"
                  >
                    {followedUser.profilePictureUrl ? (
                      <img
                        src={followedUser.profilePictureUrl}
                        alt={followedUser.username}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                        <UserIcon className="h-5 w-5" />
                      </div>
                    )}

                    <div>
                      <p className="font-semibold text-slate-900">
                        {getDisplayName(followedUser)}
                      </p>
                      <p className="text-sm text-emerald-600">
                        @{followedUser.username}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {showUserModal && selectedUser && (
        <div className="fixed inset-0 z-[102] flex items-center justify-center bg-black/40 px-4">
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

              <h4 className="mt-4 text-xl font-bold text-slate-900">
                {getDisplayName(selectedUser)}
              </h4>

              <p className="mt-1 text-sm font-semibold text-violet-600">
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

      {isEditingProfile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg rounded-[24px] bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Edit Profile</h3>
              <button
                onClick={closeProfileEditModal}
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col items-center gap-3">
                {profilePicturePreview ? (
                  <img
                    src={profilePicturePreview}
                    alt="Profile Preview"
                    className="h-24 w-24 rounded-full object-cover shadow-md"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 shadow-md">
                    <UserIcon className="h-8 w-8" />
                  </div>
                )}

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100">
                  <ImagePlus className="h-4 w-4" />
                  Upload Profile Picture
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSelectProfilePicture}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  First Name
                </label>
                <input
                  type="text"
                  value={editFirstName}
                  onChange={(e) => setEditFirstName(e.target.value)}
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                  placeholder="Enter your first name"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Last Name
                </label>
                <input
                  type="text"
                  value={editLastName}
                  onChange={(e) => setEditLastName(e.target.value)}
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                  placeholder="Enter your last name"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Bio
                </label>
                <textarea
                  value={editBio}
                  onChange={(e) =>
                    setEditBio(e.target.value.slice(0, BIO_MAX_LENGTH))
                  }
                  rows={6}
                  maxLength={BIO_MAX_LENGTH}
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                  placeholder="Tell people a little about yourself..."
                />
                <div className="mt-2 flex justify-between text-xs">
                  <span className="text-slate-500">Maximum 500 characters</span>
                  <span
                    className={
                      editBio.length >= BIO_MAX_LENGTH
                        ? "font-semibold text-red-500"
                        : "text-slate-500"
                    }
                  >
                    {editBio.length}/{BIO_MAX_LENGTH}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={closeProfileEditModal}
                  className="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  onClick={handleSaveProfile}
                  disabled={savingProfile || editBio.length > BIO_MAX_LENGTH}
                  className="rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingProfile ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {editingPost && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg rounded-[24px] bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Edit Post</h3>
              <button
                onClick={closeEditModal}
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  rows={4}
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                  placeholder="Write something..."
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Post Image
                </label>

                {editPostImagePreview ? (
                  <img
                    src={editPostImagePreview}
                    alt="Post preview"
                    className="mb-3 h-[180px] w-full rounded-2xl object-cover"
                  />
                ) : (
                  <div className="mb-3 flex h-[180px] w-full items-center justify-center rounded-2xl border border-dashed border-emerald-300 bg-emerald-50 text-sm font-semibold text-emerald-700">
                    Drop or upload an image for this post
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => editPostImageInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
                >
                  <ImagePlus className="h-4 w-4" />
                  Upload Image
                </button>

                <input
                  ref={editPostImageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleSelectEditPostImage}
                  className="hidden"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={closeEditModal}
                  className="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  onClick={handleSaveEdit}
                  disabled={savingEdit}
                  className="rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
