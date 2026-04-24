"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Search,
  PlusSquare,
  MessageCircle,
  User,
  Bell,
  X,
  Shield,
} from "lucide-react";

type NotificationItem = {
  notificationId?: number;
  notification_id?: number;
  id?: number;
  message?: string;
  notificationMessage?: string;
  notification_message?: string;
  text?: string;
  content?: string;
  type?: string;
  createdDate?: string;
  created_date?: string;
  createdAt?: string;
  created_at?: string;
  [key: string]: unknown;
};

type CurrentUser = {
  userId?: number;
  user_id?: number;
  id?: number;
  role?: string;
};

export function BottomNav() {
  const pathname = usePathname();

  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const loadCurrentUser = async () => {
      try {
        const response = await fetch("http://localhost:8080/api/users/me", {
          credentials: "include",
        });

        if (!response.ok) return;

        const user: CurrentUser = await response.json();
        setIsAdmin(user.role === "ADMIN");
      } catch (error) {
        console.error("Error loading current user:", error);
      }
    };

    loadCurrentUser();
  }, []);

  const getNotificationId = (notification: NotificationItem, index: number) =>
    notification.notificationId ??
    notification.notification_id ??
    notification.id ??
    index;

  const getNotificationMessage = (notification: NotificationItem) => {
    const directMessage =
      notification.message ??
      notification.notificationMessage ??
      notification.notification_message ??
      notification.text ??
      notification.content;

    if (typeof directMessage === "string" && directMessage.trim()) {
      return directMessage;
    }

    return "Notification received";
  };

  const getNotificationDate = (notification: NotificationItem) =>
    notification.createdDate ??
    notification.created_date ??
    notification.createdAt ??
    notification.created_at;

  const formatTimeAgo = (dateString?: string) => {
    if (!dateString) return "Recently";

    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "Recently";

    const diffMs = new Date().getTime() - date.getTime();
    const minutes = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const loadNotifications = async () => {
    try {
      setLoadingNotifications(true);
      setNotificationError("");

      const userResponse = await fetch("http://localhost:8080/api/users/me", {
        credentials: "include",
      });

      if (!userResponse.ok) {
        throw new Error("Could not load current user.");
      }

      const currentUser: CurrentUser = await userResponse.json();
      const currentUserId =
        currentUser.userId ?? currentUser.user_id ?? currentUser.id;

      if (!currentUserId) {
        throw new Error("Current user id was not found.");
      }

      const response = await fetch(
        `http://localhost:8080/api/notifications/${currentUserId}`,
        { credentials: "include" },
      );

      if (!response.ok) {
        throw new Error("Could not load notifications.");
      }

      const data: NotificationItem[] = await response.json();

      const sortedNotifications = [...data].sort((a, b) => {
        const dateA = new Date(String(getNotificationDate(a) || "")).getTime();
        const dateB = new Date(String(getNotificationDate(b) || "")).getTime();

        if (Number.isNaN(dateA) && Number.isNaN(dateB)) return 0;
        if (Number.isNaN(dateA)) return 1;
        if (Number.isNaN(dateB)) return -1;

        return dateB - dateA;
      });

      setNotifications(sortedNotifications);
    } catch (error) {
      console.error("Error loading notifications:", error);
      setNotificationError(
        error instanceof Error
          ? error.message
          : "Could not load notifications.",
      );
    } finally {
      setLoadingNotifications(false);
    }
  };

  const openNotifications = () => {
    setShowNotifications(true);
    loadNotifications();
  };

  const NavLink = ({
    path,
    icon: Icon,
    label,
    isCenter = false,
  }: {
    path: string;
    icon: typeof Home;
    label: string;
    isCenter?: boolean;
  }) => {
    const isActive = pathname.startsWith(path);

    return (
      <Link
        href={path}
        className="flex h-full flex-col items-center justify-center gap-1"
      >
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl transition ${
            isCenter
              ? "bg-emerald-500 text-white shadow-md"
              : isActive
                ? "text-emerald-600"
                : "text-gray-500"
          }`}
        >
          <Icon className="h-6 w-6" />
        </div>

        <span
          className={`text-xs ${
            isCenter
              ? "font-medium text-gray-600"
              : isActive
                ? "font-medium text-emerald-600"
                : "text-gray-500"
          }`}
        >
          {label}
        </span>
      </Link>
    );
  };

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-[999] border-t border-gray-200 bg-white/95 shadow-lg backdrop-blur-md">
        <div
          className={`mx-auto grid h-20 max-w-[1200px] items-center px-4 ${
            isAdmin ? "grid-cols-7" : "grid-cols-6"
          }`}
        >
          <NavLink path="/home" icon={Home} label="Home" />
          <NavLink path="/search" icon={Search} label="Search" />
          <NavLink path="/create" icon={PlusSquare} label="Create" isCenter />
          <NavLink path="/chat" icon={MessageCircle} label="Chat" />

          <button
            type="button"
            onClick={openNotifications}
            className="flex h-full flex-col items-center justify-center gap-1"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl text-gray-500 transition hover:text-emerald-600">
              <Bell className="h-6 w-6" />
            </div>

            <span className="text-xs text-gray-500">Alerts</span>
          </button>

          {isAdmin && <NavLink path="/admin" icon={Shield} label="Admin" />}

          <NavLink path="/profile" icon={User} label="Profile" />
        </div>
      </nav>

      {showNotifications && (
        <div className="fixed inset-0 z-[1200] flex items-end justify-center bg-black/40 px-4 sm:items-center">
          <div className="flex max-h-[80vh] w-full max-w-md flex-col rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]">
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-emerald-500" />
                <h2 className="text-xl font-bold text-slate-900">
                  Notifications
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {loadingNotifications && (
                <div className="rounded-2xl bg-slate-50 p-4 text-center text-sm text-slate-500">
                  Loading notifications...
                </div>
              )}

              {!loadingNotifications && notificationError && (
                <div className="rounded-2xl bg-red-50 p-4 text-center text-sm text-red-600">
                  {notificationError}
                </div>
              )}

              {!loadingNotifications &&
                !notificationError &&
                notifications.length === 0 && (
                  <div className="rounded-2xl bg-slate-50 p-4 text-center text-sm text-slate-500">
                    No notifications yet.
                  </div>
                )}

              {!loadingNotifications &&
                !notificationError &&
                notifications.map((notification, index) => (
                  <div
                    key={getNotificationId(notification, index)}
                    className="mb-3 rounded-2xl border border-gray-100 bg-slate-50 px-4 py-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                        <Bell className="h-4 w-4" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-semibold text-slate-900">
                          {getNotificationMessage(notification)}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {formatTimeAgo(
                            String(getNotificationDate(notification) || ""),
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
