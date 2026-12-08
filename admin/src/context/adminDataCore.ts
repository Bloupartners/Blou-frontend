import { createContext, useContext } from 'react';
import type {
  AdminOrderRecord,
  AdminTask,
  AdminUpdateItem,
  ClientRecord,
  DriverSummary,
  MessageThread,
  OrderChannel,
  OrderStage,
  PartnerRecord,
  PartnerStatus,
  SaleRecord,
  TaskBucket,
  TaskCategory,
  TaskPriority,
  TimeRange,
} from '../data/mockAdminData';

export interface NewPartnerInput {
  name: string;
  nip: string;
  address: string;
  category: string;
  contactPerson: string;
  contactEmail: string;
  contractNumber: string;
}

export interface NewTaskInput {
  title: string;
  subtitle: string;
  bucket: TaskBucket;
  category: TaskCategory;
  priority: TaskPriority;
  dueLabel: string;
}

export interface NewOrderInput {
  customerName: string;
  partnerName: string;
  itemsText: string;
  channel: OrderChannel;
  total: number;
}

export interface AdminDataContextValue {
  timeRange: TimeRange;
  setTimeRange: (range: TimeRange) => void;
  partners: PartnerRecord[];
  clients: ClientRecord[];
  sales: SaleRecord[];
  drivers: DriverSummary[];
  tasks: AdminTask[];
  threads: MessageThread[];
  updates: AdminUpdateItem[];
  adminOrders: AdminOrderRecord[];
  unreadMessagesCount: number;
  updatePartnerStatus: (partnerId: string, status: PartnerStatus) => void;
  addPartner: (input: NewPartnerInput) => void;
  toggleTask: (taskId: string) => void;
  addTask: (input: NewTaskInput) => void;
  sendMessage: (threadId: string, text: string) => void;
  markThreadRead: (threadId: string) => void;
  markAllMessagesRead: () => void;
  toggleUpdateSaved: (updateId: string) => void;
  moveOrderStage: (orderId: string, nextStage: OrderStage) => void;
  addAdminOrder: (input: NewOrderInput) => void;
}

export const AdminDataContext = createContext<AdminDataContextValue | undefined>(undefined);

export function useAdminData(): AdminDataContextValue {
  const ctx = useContext(AdminDataContext);
  if (!ctx) {
    throw new Error('useAdminData must be used inside AdminDataProvider');
  }
  return ctx;
}
