import { create } from 'zustand';
import type { Notification } from '../types';
import {
  getNotifications,
  markNotificationReadOne,
  markNotificationsRead,
} from '../lib/services/notificationService';
import { supabase } from '../lib/supabase';

interface NotificationStoreState {
  notifications: Notification[];
  unreadCount: number;
  actions: {
    loadNotifications: () => Promise<void>;
    markAllRead: () => Promise<void>;
    markOneRead: (id: string) => Promise<void>;
    setFromRemote: (rows: Notification[], unread: number) => void;
  };
}

export const useNotificationStore = create<NotificationStoreState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  actions: {
    loadNotifications: async () => {
      const { data } = await supabase.auth.getSession();
      const uid = data.session?.user.id;
      if (!uid) {
        set({ notifications: [], unreadCount: 0 });
        return;
      }
      const rows = await getNotifications(uid);
      const unread = rows.filter((n) => !n.is_read).length;
      set({ notifications: rows, unreadCount: unread });
    },
    markAllRead: async () => {
      const { data } = await supabase.auth.getSession();
      const uid = data.session?.user.id;
      if (!uid) return;
      await markNotificationsRead(uid);
      set((s) => ({
        notifications: s.notifications.map((n) => ({ ...n, is_read: true })),
        unreadCount: 0,
      }));
    },
    markOneRead: async (id: string) => {
      const { data } = await supabase.auth.getSession();
      const uid = data.session?.user.id;
      if (!uid) return;
      await markNotificationReadOne(uid, id);
      const next = get().notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n));
      const unread = next.filter((n) => !n.is_read).length;
      set({ notifications: next, unreadCount: unread });
    },
    setFromRemote: (rows, unread) => set({ notifications: rows, unreadCount: unread }),
  },
}));
