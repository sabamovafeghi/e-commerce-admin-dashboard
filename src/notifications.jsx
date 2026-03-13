import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { initialNotifications } from "./data";

const STORAGE_KEY = "commerceiq-notifications";
const NotificationsContext = createContext(null);

function getInitialNotifications() {
  if (typeof window === "undefined") {
    return initialNotifications;
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return initialNotifications;
  }

  try {
    return JSON.parse(stored);
  } catch {
    return initialNotifications;
  }
}

export function NotificationsProvider({ children }) {
  const [notifications, setNotifications] = useState(getInitialNotifications);
  const [activeToasts, setActiveToasts] = useState([]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
  }, [notifications]);

  const value = useMemo(
    () => ({
      notifications,
      activeToasts,
      unreadCount: notifications.filter((item) => !item.read).length,
      pushNotification({ title, message, tone = "info" }) {
        const nextNotification = {
          id: `NTF-${Date.now()}`,
          title,
          message,
          tone,
          read: false,
          createdAt: new Date().toISOString(),
        };

        setNotifications((current) => [nextNotification, ...current]);
        setActiveToasts((current) => [nextNotification, ...current].slice(0, 3));
      },
      markAsRead(id) {
        setNotifications((current) => current.map((item) => (item.id === id ? { ...item, read: true } : item)));
      },
      markAllRead() {
        setNotifications((current) => current.map((item) => ({ ...item, read: true })));
      },
      dismissToast(id) {
        setActiveToasts((current) => current.filter((item) => item.id !== id));
      },
    }),
    [activeToasts, notifications],
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error("useNotifications must be used within NotificationsProvider");
  }

  return context;
}
