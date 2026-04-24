"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Sparkles,
  X,
  UserPlus,
  UserCheck,
  Mail,
  FileText,
  Users,
  MessageCircle,
  User as UserIcon,
} from "lucide-react";
import { BottomNav } from "@/components/BottomNav";

type FoundUser = {
  userId: number;
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  googleId?: string;
  bio?: string;
  profilePictureUrl?: string;
  followerCount?: number;
  followingCount?: number;
  postCount?: number;
};

type CurrentUser = {
  userId: number;
  username: string;
};

export default function SearchPage() {
  const router = useRouter();

  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<FoundUser[]>([]);
  const [searchedUser, setSearchedUser] = useState<FoundUser | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [loadingUser, setLoadingUser] = useState(false);

  const [following, setFollowing] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [checkingFollowStatus, setCheckingFollowStatus] = useState(false);

  const [creatingChat, setCreatingChat] = useState(false);

  const [followStatusMap, setFollowStatusMap] = useState<
    Record<number, boolean>
  >({});

  const getDisplayName = (user: FoundUser) => {
    const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim();
    return fullName || user.username;
  };

  const getUserAvatar = (user: FoundUser) => {
    return user.profilePictureUrl || "";
  };

  const isOwnerUser = (user?: FoundUser | null) => {
    if (!user || !currentUser) return false;
    return user.userId === currentUser.userId;
  };

  const loadCurrentUser = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/users/me", {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(`Failed to load current user: ${response.status}`);
      }

      const data: CurrentUser = await response.json();
      setCurrentUser(data);
    } catch (error) {
      console.error("Error loading current user:", error);
      setCurrentUser(null);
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

  const fetchFollowStatuses = async (users: FoundUser[]) => {
    if (users.length === 0) {
      setFollowStatusMap({});
      return;
    }

    try {
      const statusResults = await Promise.all(
        users.map(async (user) => {
          try {
            if (currentUser && user.userId === currentUser.userId) {
              return [user.userId, false] as const;
            }

            const status = await getFollowStatus(user.userId);
            return [user.userId, status] as const;
          } catch (error) {
            console.error(
              `Error checking follow status for user ${user.userId}:`,
              error,
            );
            return [user.userId, false] as const;
          }
        }),
      );

      const nextMap: Record<number, boolean> = {};

      statusResults.forEach(([userId, status]) => {
        nextMap[userId] = status;
      });

      setFollowStatusMap(nextMap);
    } catch (error) {
      console.error("Error loading follow statuses:", error);
      setFollowStatusMap({});
    }
  };

  useEffect(() => {
    loadCurrentUser();
  }, []);

  useEffect(() => {
    const fetchUsers = async () => {
      const trimmedQuery = query.trim();

      if (!trimmedQuery) {
        setResults([]);
        setFollowStatusMap({});
        return;
      }

      try {
        setLoadingUser(true);

        const response = await fetch(
          `http://localhost:8080/api/users/search?username=${encodeURIComponent(trimmedQuery)}`,
          {
            credentials: "include",
          },
        );

        if (!response.ok) {
          throw new Error(`Failed to search users: ${response.status}`);
        }

        const data: FoundUser[] = await response.json();
        setResults(data);
        await fetchFollowStatuses(data);
      } catch (error) {
        console.error("Error searching users:", error);
        setResults([]);
        setFollowStatusMap({});
      } finally {
        setLoadingUser(false);
      }
    };

    const timeout = setTimeout(() => {
      fetchUsers();
    }, 300);

    return () => clearTimeout(timeout);
  }, [query, currentUser]);

  const checkFollowStatus = async (userId: number) => {
    try {
      setCheckingFollowStatus(true);

      if (currentUser && userId === currentUser.userId) {
        setIsFollowing(false);
        return;
      }

      const freshStatus = await getFollowStatus(userId);

      setIsFollowing(freshStatus);
      setFollowStatusMap((prev) => ({
        ...prev,
        [userId]: freshStatus,
      }));
    } catch (error) {
      console.error("Error checking follow status:", error);
      setIsFollowing(false);
    } finally {
      setCheckingFollowStatus(false);
    }
  };

  const handleUserClick = async (user: FoundUser) => {
    setSearchedUser(user);
    setShowUserModal(true);

    if (currentUser && user.userId === currentUser.userId) {
      setIsFollowing(false);
      return;
    }

    await checkFollowStatus(user.userId);
  };

  const handleFollowToggle = async () => {
    if (!searchedUser || isOwnerUser(searchedUser)) return;

    try {
      setFollowing(true);

      const response = await fetch(
        `http://localhost:8080/api/follows/${searchedUser.userId}`,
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

      setFollowStatusMap((prev) => ({
        ...prev,
        [searchedUser.userId]: newFollowState,
      }));

      setSearchedUser((prev) => {
        if (!prev) return prev;

        const currentFollowers = prev.followerCount ?? 0;

        return {
          ...prev,
          followerCount: newFollowState
            ? currentFollowers + 1
            : Math.max(0, currentFollowers - 1),
        };
      });

      setResults((prev) =>
        prev.map((user) => {
          if (user.userId !== searchedUser.userId) return user;

          const currentFollowers = user.followerCount ?? 0;

          return {
            ...user,
            followerCount: newFollowState
              ? currentFollowers + 1
              : Math.max(0, currentFollowers - 1),
          };
        }),
      );
    } catch (error) {
      console.error("Error updating follow state:", error);
      alert(`Could not ${isFollowing ? "unfollow" : "follow"} user`);
    } finally {
      setFollowing(false);
    }
  };

  const handleCreateChat = async () => {
    if (!searchedUser || isOwnerUser(searchedUser)) return;

    try {
      setCreatingChat(true);

      const response = await fetch(
        `http://localhost:8080/api/chats/create/${searchedUser.userId}`,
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
      setSearchedUser(null);

      router.push(`/chat?open=${chatId}`);
    } catch (error) {
      console.error("Error creating chat:", error);
      alert("Could not create chat");
    } finally {
      setCreatingChat(false);
    }
  };

  const closeModal = () => {
    setShowUserModal(false);
    setSearchedUser(null);
  };

  return (
    <main className="min-h-screen bg-[#f6eff5] pb-24">
      <section className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-purple-700 px-4 pb-5 pt-6 shadow-md">
        <div className="mx-auto max-w-2xl">
          <div className="mb-5 flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-white" />
            <h1 className="text-3xl font-bold text-white">Search</h1>
          </div>

          <div className="relative">
            <div className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-sm">
              <Search className="h-5 w-5 text-violet-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search people by username..."
                className="w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
              />
            </div>

            {query.trim() && (
              <div className="absolute left-0 right-0 top-full z-30 mt-2 max-h-80 overflow-y-auto rounded-2xl border border-purple-100 bg-white shadow-xl">
                {loadingUser ? (
                  <div className="px-4 py-4 text-sm text-slate-500">
                    Searching users...
                  </div>
                ) : results.length === 0 ? (
                  <div className="px-4 py-4 text-sm text-slate-500">
                    No users found
                  </div>
                ) : (
                  results.map((user) => {
                    const alreadyFollowing =
                      followStatusMap[user.userId] === true;
                    const isMe = isOwnerUser(user);

                    return (
                      <button
                        key={user.userId}
                        onClick={() => handleUserClick(user)}
                        className="flex w-full items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 text-left transition hover:bg-violet-50 last:border-b-0"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {getUserAvatar(user) ? (
                            <img
                              src={getUserAvatar(user)}
                              alt={user.username}
                              className="h-11 w-11 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                              <UserIcon className="h-5 w-5" />
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-slate-800">
                              {getDisplayName(user)}
                            </p>
                            <p className="text-sm text-violet-600">
                              @{user.username}
                            </p>
                            {user.bio?.trim() && (
                              <p className="mt-1 truncate text-xs text-slate-500">
                                {user.bio}
                              </p>
                            )}
                          </div>
                        </div>

                        {isMe ? (
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                            You
                          </span>
                        ) : alreadyFollowing ? (
                          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                            Following
                          </span>
                        ) : null}
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="px-4 pt-4">
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="rounded-[28px] border border-purple-100 bg-white px-6 py-10 text-center shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
            <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-pink-500 shadow-lg">
              <Search className="h-11 w-11 text-white" />
            </div>

            <h2 className="text-2xl font-bold text-slate-800">Find People</h2>
            <p className="mt-3 text-base text-slate-500">
              Search for users, follow them, or start a private chat
            </p>
          </div>
        </div>
      </section>

      {showUserModal && searchedUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-2xl font-bold text-slate-800">
                User Profile
              </h3>
              <button
                onClick={closeModal}
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="text-center">
              {searchedUser.profilePictureUrl ? (
                <img
                  src={searchedUser.profilePictureUrl}
                  alt={searchedUser.username}
                  className="mx-auto h-24 w-24 rounded-full border-4 border-white object-cover shadow-md"
                />
              ) : (
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-violet-100 text-violet-600 shadow-md">
                  <UserIcon className="h-8 w-8" />
                </div>
              )}

              <h4 className="mt-4 text-xl font-bold text-slate-900">
                {getDisplayName(searchedUser)}
              </h4>

              <p className="mt-1 text-sm font-semibold text-violet-600">
                @{searchedUser.username}
              </p>

              {searchedUser.bio?.trim() ? (
                <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-slate-600">
                  {searchedUser.bio}
                </p>
              ) : (
                <p className="mt-4 text-sm text-slate-400">
                  This user has not added a bio yet.
                </p>
              )}

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-slate-50 px-3 py-3">
                  <p className="text-lg font-bold text-slate-900">
                    {searchedUser.postCount ?? 0}
                  </p>
                  <p className="text-xs text-slate-500">Posts</p>
                </div>

                <div className="rounded-2xl bg-slate-50 px-3 py-3">
                  <p className="text-lg font-bold text-slate-900">
                    {searchedUser.followerCount ?? 0}
                  </p>
                  <p className="text-xs text-slate-500">Followers</p>
                </div>

                <div className="rounded-2xl bg-slate-50 px-3 py-3">
                  <p className="text-lg font-bold text-slate-900">
                    {searchedUser.followingCount ?? 0}
                  </p>
                  <p className="text-xs text-slate-500">Following</p>
                </div>
              </div>

              <div className="mt-5 space-y-3 text-left">
                {searchedUser.email && (
                  <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3">
                    <Mail className="h-4 w-4 text-violet-500" />
                    <span className="text-sm text-slate-700">
                      {searchedUser.email}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3">
                  <FileText className="h-4 w-4 text-violet-500" />
                  <span className="text-sm text-slate-700">
                    Username: @{searchedUser.username}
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

            {!isOwnerUser(searchedUser) && (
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
            )}
          </div>
        </div>
      )}

      <BottomNav />
    </main>
  );
}
