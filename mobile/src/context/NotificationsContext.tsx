import React, { createContext, useContext, useEffect, useState } from 'react';
import { getSocket } from '@/lib/socket';

export type AppNotification = {
  id: string;
  type: 'event:created' | 'purchase:created' | string;
  title: string;
  body?: string;
  ts: number;
};

type Ctx = {
  notifications: AppNotification[];
  add: (n: AppNotification) => void;
  clear: () => void;
};

const NotificationsContext = createContext<Ctx | undefined>(undefined);

export const NotificationsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onEventCreated = (payload: any) => {
      setNotifications((list) => [
        { id: `${Date.now()}`, type: 'event:created', title: `Event created: ${payload?.title || payload?.id}`, ts: Date.now() },
        ...list,
      ]);
    };
    const onPurchaseCreated = (payload: any) => {
      setNotifications((list) => [
        { id: `${Date.now()}`, type: 'purchase:created', title: `Purchase confirmed`, body: `Total: $${payload?.total}`, ts: Date.now() },
        ...list,
      ]);
    };

    socket.on('event:created', onEventCreated);
    socket.on('purchase:created', onPurchaseCreated);

    return () => {
      try { socket.off('event:created', onEventCreated); } catch {}
      try { socket.off('purchase:created', onPurchaseCreated); } catch {}
    };
  }, []);

  return (
    <NotificationsContext.Provider value={{ notifications, add: (n) => setNotifications((l) => [n, ...l]), clear: () => setNotifications([]) }}>
      {children}
    </NotificationsContext.Provider>
  );
};

export const useNotifications = () => {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationsProvider');
  return ctx;
};
