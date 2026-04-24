"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  MessageCircle,
  X,
  Send,
  User as UserIcon,
  UserPlus,
  UserCheck,
  Mail,
  FileText,
  Users,
} from "lucide-react";
import { BottomNav } from "@/components/BottomNav";

type BackendChat = {
  chatId: number;
  otherUserId: number;
  otherUsername: string;
  otherFirstName?: string;
  otherLastName?: string;
  otherEmail?: string;
  otherBio?: string;
  otherProfileImage?: string;
  otherFollowerCount?: number;
  otherFollowingCount?: number;
  otherPostCount?: number;
};

type BackendMessage = {
  messageId: number;
  senderId: number;
  senderUsername: string;
  senderFirstName?: string;
  senderLastName?: string;
  content: string;
  createdDate: string;
};

type CurrentUser = {
  userId: number;
  username: string;
  firstName?: string;
  lastName?: string;
};

type UiMessage = {
  id: string;
  senderId: number;
  senderUsername: string;
  senderFirstName?: string;
  senderLastName?: string;
  content: string;
  createdDate: string;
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

type ChatListItem = {
  id: string;
  userId: number;
  title: string;
  username: string;
  firstName?: string;
  lastName?: string;
  subtitle: string;
  time: string;
  profileImage?: string;
  email?: string;
  bio?: string;
  followerCount?: number;
  followingCount?: number;
  postCount?: number;
};

export default function ChatPage() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [chats, setChats] = useState<BackendChat[]>([]);
  const [loadingChats, setLoadingChats] = useState(true);
  const [chatSearch, setChatSearch] = useState("");

  const [selectedChatId, setSelectedChatId] = useState<number | null>(null);
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);

  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [following, setFollowing] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [checkingFollowStatus, setCheckingFollowStatus] = useState(false);
  const [creatingChat, setCreatingChat] = useState(false);

  const formatFullTime = (dateString?: string) => {
    if (!dateString) return "";

    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleString();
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

  const loadCurrentUser = async () => {
    const response = await fetch("http://localhost:8080/api/users/me", {
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error(`Failed to load current user: ${response.status}`);
    }

    const data: CurrentUser = await response.json();
    setCurrentUser(data);
  };

  const loadChats = async () => {
    try {
      setLoadingChats(true);

      const response = await fetch("http://localhost:8080/api/chats/me", {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(`Failed to load chats: ${response.status}`);
      }

      const data: BackendChat[] = await response.json();
      setChats(data);
    } catch (error) {
      console.error("Error loading chats:", error);
      setChats([]);
    } finally {
      setLoadingChats(false);
    }
  };

  const loadMessages = async (chatId: number) => {
    try {
      setLoadingMessages(true);

      const response = await fetch(
        `http://localhost:8080/api/chats/${chatId}/messages`,
        {
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error(`Failed to load messages: ${response.status}`);
      }

      const data: BackendMessage[] = await response.json();

      const mapped: UiMessage[] = data.map((msg) => ({
        id: String(msg.messageId),
        senderId: msg.senderId,
        senderUsername: msg.senderUsername,
        senderFirstName: msg.senderFirstName,
        senderLastName: msg.senderLastName,
        content: msg.content,
        createdDate: msg.createdDate,
      }));

      setMessages(mapped);
    } catch (error) {
      console.error("Error loading messages:", error);
      setMessages([]);
    } finally {
      setLoadingMessages(false);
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
      setSelectedChatId(chatId);
      setMessageText("");
      setMessages([]);
      await loadMessages(chatId);
      await loadChats();
    } catch (error) {
      console.error("Error creating chat:", error);
      alert("Could not create chat");
    } finally {
      setCreatingChat(false);
    }
  };

  const openChatModal = async (chatId: number) => {
    setSelectedChatId(chatId);
    setMessageText("");
    setMessages([]);
    await loadMessages(chatId);
  };

  const closeChatModal = () => {
    setSelectedChatId(null);
    setMessages([]);
    setMessageText("");
    setLoadingMessages(false);
    setSendingMessage(false);
  };

  const handleSendMessage = async () => {
    if (!selectedChatId) return;

    const trimmed = messageText.trim();
    if (!trimmed) return;

    try {
      setSendingMessage(true);

      const response = await fetch(
        `http://localhost:8080/api/chats/${selectedChatId}/messages`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content: trimmed,
          }),
        },
      );

      if (!response.ok) {
        throw new Error(`Failed to send message: ${response.status}`);
      }

      setMessageText("");
      await loadMessages(selectedChatId);
      await loadChats();
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Could not send message");
    } finally {
      setSendingMessage(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        await loadCurrentUser();
        await loadChats();
      } catch (error) {
        console.error("Error initializing chat page:", error);
      }
    };

    init();
  }, []);

  const chatItems: ChatListItem[] = useMemo(() => {
    return chats.map((chat) => ({
      id: String(chat.chatId),
      userId: chat.otherUserId,
      title: getDisplayName({
        firstName: chat.otherFirstName,
        lastName: chat.otherLastName,
        username: chat.otherUsername,
      }),
      username: chat.otherUsername,
      firstName: chat.otherFirstName,
      lastName: chat.otherLastName,
      subtitle: "Tap to open conversation",
      time: "",
      profileImage: chat.otherProfileImage,
      email: chat.otherEmail,
      bio: chat.otherBio,
      followerCount: chat.otherFollowerCount,
      followingCount: chat.otherFollowingCount,
      postCount: chat.otherPostCount,
    }));
  }, [chats]);

  const filteredChats = useMemo(() => {
    const trimmed = chatSearch.trim().toLowerCase();

    if (!trimmed) return chatItems;

    return chatItems.filter((chat) => {
      const fullName = chat.title.toLowerCase();
      const username = chat.username.toLowerCase();

      return (
        fullName.includes(trimmed) ||
        username.includes(trimmed) ||
        chat.subtitle.toLowerCase().includes(trimmed)
      );
    });
  }, [chatItems, chatSearch]);

  const selectedChat = useMemo(() => {
    return chatItems.find((chat) => Number(chat.id) === selectedChatId) || null;
  }, [chatItems, selectedChatId]);

  return (
    <div className="min-h-screen bg-[#edf4ef] pb-24">
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm">
              <MessageCircle className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Messages</h1>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[1200px] px-4 pb-4">
          <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
            <Search className="h-5 w-5 text-emerald-500" />
            <input
              type="text"
              value={chatSearch}
              onChange={(e) => setChatSearch(e.target.value)}
              placeholder="Search chats..."
              className="w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1200px] px-4 py-4">
        <div className="mx-auto max-w-[1100px] space-y-4">
          {loadingChats && (
            <div className="rounded-[28px] border border-gray-200 bg-white px-4 py-6 text-center text-slate-500 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
              Loading chats...
            </div>
          )}

          {!loadingChats && filteredChats.length === 0 && (
            <div className="rounded-[28px] border border-gray-200 bg-white px-4 py-6 text-center text-slate-500 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
              No chats found.
            </div>
          )}

          {!loadingChats &&
            filteredChats.map((chat) => (
              <div
                key={chat.id}
                className="block w-full rounded-[28px] border border-gray-200 bg-white px-4 py-4 text-left shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        openUserModal({
                          userId: chat.userId,
                          username: chat.username,
                          firstName: chat.firstName,
                          lastName: chat.lastName,
                          email: chat.email,
                          bio: chat.bio,
                          profilePictureUrl: chat.profileImage,
                          followerCount: chat.followerCount,
                          followingCount: chat.followingCount,
                          postCount: chat.postCount,
                        })
                      }
                      className="relative shrink-0"
                    >
                      <div className="rounded-full border-2 border-emerald-100 p-[2px]">
                        {chat.profileImage ? (
                          <img
                            src={chat.profileImage}
                            alt={chat.title}
                            className="h-14 w-14 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                            <UserIcon className="h-6 w-6" />
                          </div>
                        )}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => openChatModal(Number(chat.id))}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate text-xl font-bold text-slate-900">
                        {chat.title}
                      </p>
                      <p className="truncate text-base text-slate-600">
                        {chat.subtitle}
                      </p>
                    </button>
                  </div>

                  <div className="shrink-0 text-sm font-medium text-emerald-500">
                    {chat.time}
                  </div>
                </div>
              </div>
            ))}
        </div>
      </main>

      {selectedChatId && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 sm:items-center">
          <div className="flex h-[85vh] w-full max-w-2xl flex-col rounded-t-3xl bg-white shadow-2xl sm:h-[80vh] sm:rounded-3xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-4 py-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    selectedChat &&
                    openUserModal({
                      userId: selectedChat.userId,
                      username: selectedChat.username,
                      firstName: selectedChat.firstName,
                      lastName: selectedChat.lastName,
                      email: selectedChat.email,
                      bio: selectedChat.bio,
                      profilePictureUrl: selectedChat.profileImage,
                      followerCount: selectedChat.followerCount,
                      followingCount: selectedChat.followingCount,
                      postCount: selectedChat.postCount,
                    })
                  }
                >
                  {selectedChat?.profileImage ? (
                    <img
                      src={selectedChat.profileImage}
                      alt={selectedChat.title}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                      <UserIcon className="h-5 w-5" />
                    </div>
                  )}
                </button>

                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    {selectedChat?.title || `Chat #${selectedChatId}`}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {currentUser ? `Logged in as @${currentUser.username}` : ""}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeChatModal}
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto bg-[#f7faf8] px-4 py-4">
              {loadingMessages && (
                <div className="rounded-2xl bg-white p-4 text-center text-gray-500">
                  Loading messages...
                </div>
              )}

              {!loadingMessages && messages.length === 0 && (
                <div className="rounded-2xl bg-white p-4 text-center text-gray-500">
                  No messages yet. Start the conversation.
                </div>
              )}

              {!loadingMessages &&
                messages.map((message) => {
                  const isMine = currentUser?.userId === message.senderId;

                  return (
                    <div
                      key={message.id}
                      className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-3xl px-4 py-3 shadow-sm ${
                          isMine
                            ? "rounded-br-md bg-emerald-500 text-white"
                            : "rounded-bl-md bg-white text-slate-900"
                        }`}
                      >
                        {!isMine && (
                          <p className="mb-1 text-xs font-semibold text-emerald-600">
                            {getDisplayName({
                              firstName: message.senderFirstName,
                              lastName: message.senderLastName,
                              username: message.senderUsername,
                            })}
                          </p>
                        )}

                        <p className="text-sm leading-relaxed">
                          {message.content}
                        </p>

                        <p
                          className={`mt-2 text-[11px] ${
                            isMine ? "text-emerald-100" : "text-slate-400"
                          }`}
                        >
                          {formatFullTime(message.createdDate)}
                        </p>
                      </div>
                    </div>
                  );
                })}
            </div>

            <div className="border-t border-gray-200 bg-white px-4 py-4">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Write a message..."
                  className="h-12 flex-1 rounded-full border border-gray-200 px-4 text-sm outline-none transition focus:border-emerald-500"
                />

                <button
                  type="button"
                  onClick={handleSendMessage}
                  disabled={sendingMessage || !messageText.trim()}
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

      <BottomNav />
    </div>
  );
}
