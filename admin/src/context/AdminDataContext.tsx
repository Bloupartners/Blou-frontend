import { useCallback, useMemo, useState, type ReactNode } from 'react';
import {
  AdminDataContext,
  type AdminDataContextValue,
  type NewOrderInput,
  type NewPartnerInput,
  type NewTaskInput,
} from './adminDataCore';
import {
  INITIAL_ADMIN_ORDERS,
  INITIAL_CLIENTS,
  INITIAL_DRIVERS,
  INITIAL_PARTNERS,
  INITIAL_SALES,
  INITIAL_TASKS,
  INITIAL_THREADS,
  INITIAL_UPDATES,
  type AdminOrderRecord,
  type AdminTask,
  type AdminUpdateItem,
  type MessageThread,
  type OrderStage,
  type PartnerRecord,
  type PartnerStatus,
  type TimeRange,
} from '../data/mockAdminData';

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const [timeRange, setTimeRange] = useState<TimeRange>('Quarter');
  const [partners, setPartners] = useState<PartnerRecord[]>(INITIAL_PARTNERS);
  const [clients] = useState(INITIAL_CLIENTS);
  const [sales] = useState(INITIAL_SALES);
  const [drivers] = useState(INITIAL_DRIVERS);
  const [tasks, setTasks] = useState<AdminTask[]>(INITIAL_TASKS);
  const [threads, setThreads] = useState<MessageThread[]>(INITIAL_THREADS);
  const [updates, setUpdates] = useState<AdminUpdateItem[]>(INITIAL_UPDATES);
  const [adminOrders, setAdminOrders] = useState<AdminOrderRecord[]>(INITIAL_ADMIN_ORDERS);

  const updatePartnerStatus = useCallback((partnerId: string, status: PartnerStatus) => {
    setPartners((prev) =>
      prev.map((partner) => (partner.id === partnerId ? { ...partner, status } : partner))
    );
  }, []);

  const addPartner = useCallback((input: NewPartnerInput) => {
    const created: PartnerRecord = {
      id: `p-${Date.now()}`,
      name: input.name.trim(),
      nip: input.nip.trim(),
      address: input.address.trim(),
      category: input.category.trim() || 'Campus Kitchen',
      contactPerson: input.contactPerson.trim(),
      contactEmail: input.contactEmail.trim(),
      status: 'Pending Contract',
      monthlyRevenue: 0,
      ordersCount: 0,
      rating: 4.8,
      contractNumber: input.contractNumber.trim() || `REQ-${new Date().getFullYear()}`,
    };
    setPartners((prev) => [created, ...prev]);
  }, []);

  const toggleTask = useCallback((taskId: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        const completed = !task.completed;
        return {
          ...task,
          completed,
          bucket: completed ? 'completed' : 'today',
        };
      })
    );
  }, []);

  const addTask = useCallback((input: NewTaskInput) => {
    const created: AdminTask = {
      id: `t-${Date.now()}`,
      title: input.title.trim(),
      subtitle: input.subtitle.trim(),
      bucket: input.bucket,
      category: input.category,
      priority: input.priority,
      dueLabel: input.dueLabel.trim() || 'Today',
      assigneeInitials: 'AD',
      completed: input.bucket === 'completed',
    };
    setTasks((prev) => [created, ...prev]);
  }, []);

  const sendMessage = useCallback((threadId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setThreads((prev) =>
      prev.map((thread) =>
        thread.id === threadId
          ? {
              ...thread,
              unreadCount: 0,
              messages: [
                ...thread.messages,
                { id: `msg-${Date.now()}`, sender: 'admin', text: clean, time },
              ],
            }
          : thread
      )
    );
  }, []);

  const markThreadRead = useCallback((threadId: string) => {
    setThreads((prev) =>
      prev.map((thread) => (thread.id === threadId ? { ...thread, unreadCount: 0 } : thread))
    );
  }, []);

  const markAllMessagesRead = useCallback(() => {
    setThreads((prev) => prev.map((thread) => ({ ...thread, unreadCount: 0 })));
  }, []);

  const toggleUpdateSaved = useCallback((updateId: string) => {
    setUpdates((prev) =>
      prev.map((item) => (item.id === updateId ? { ...item, saved: !item.saved } : item))
    );
  }, []);

  const moveOrderStage = useCallback((orderId: string, nextStage: OrderStage) => {
    setAdminOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              stage: nextStage,
              paymentStatus: nextStage === 'returned' ? 'Refunded' : 'Paid',
            }
          : order
      )
    );
  }, []);

  const addAdminOrder = useCallback(
    (input: NewOrderInput) => {
      const cleanName = input.customerName.trim() || 'Campus Student';
      const initials = cleanName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() || '')
        .join('');
      const parsedItems = input.itemsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const nextNum = 4839 + adminOrders.length;
      const created: AdminOrderRecord = {
        id: `ao-${Date.now()}`,
        orderCode: `BL-${nextNum}`,
        customerName: cleanName,
        customerInitials: initials || 'CS',
        partnerName: input.partnerName.trim() || 'Bistro Sąsiedzkie',
        items: parsedItems.length > 0 ? parsedItems : ['1 × Daily Lunch Box'],
        placedLabel: 'Just now',
        channel: input.channel,
        total: Math.max(10, Number(input.total) || 38),
        stage: 'to_pack',
        paymentStatus: 'Paid',
      };
      setAdminOrders((prev) => [created, ...prev]);
    },
    [adminOrders.length]
  );

  const unreadMessagesCount = useMemo(
    () => threads.reduce((sum, thread) => sum + thread.unreadCount, 0),
    [threads]
  );

  const value = useMemo<AdminDataContextValue>(
    () => ({
      timeRange,
      setTimeRange,
      partners,
      clients,
      sales,
      drivers,
      tasks,
      threads,
      updates,
      adminOrders,
      unreadMessagesCount,
      updatePartnerStatus,
      addPartner,
      toggleTask,
      addTask,
      sendMessage,
      markThreadRead,
      markAllMessagesRead,
      toggleUpdateSaved,
      moveOrderStage,
      addAdminOrder,
    }),
    [
      timeRange,
      partners,
      clients,
      sales,
      drivers,
      tasks,
      threads,
      updates,
      adminOrders,
      unreadMessagesCount,
      updatePartnerStatus,
      addPartner,
      toggleTask,
      addTask,
      sendMessage,
      markThreadRead,
      markAllMessagesRead,
      toggleUpdateSaved,
      moveOrderStage,
      addAdminOrder,
    ]
  );

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
}
