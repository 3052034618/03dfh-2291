import { create } from 'zustand';
import type { Customer, Order, OrderItem, Coupon, RefundRequest, Approval, ProgressNode, User } from '@/types';
import { mockCustomers, mockOrders, mockOrderItems, mockCoupons, mockRefundRequests, mockApprovals, mockProgressNodes, mockUsers } from '@/data/mockData';

interface AppState {
  currentUser: User | null;
  customers: Customer[];
  orders: Order[];
  orderItems: OrderItem[];
  coupons: Coupon[];
  refundRequests: RefundRequest[];
  approvals: Approval[];
  progressNodes: Record<string, ProgressNode[]>;

  login: (employeeNo: string, password: string) => boolean;
  logout: () => void;
  getCustomerOrders: (customerId: string) => Order[];
  getOrderItems: (orderId: string) => OrderItem[];
  getOrderCoupons: (orderId: string) => Coupon[];
  getCustomerById: (id: string) => Customer | undefined;
  getOrderById: (id: string) => Order | undefined;
  addRefundRequest: (request: RefundRequest) => void;
  updateRefundRequest: (id: string, updates: Partial<RefundRequest>) => void;
  approveRefund: (refundId: string, approved: boolean, comment: string) => void;
  getRefundProgress: (refundId: string) => ProgressNode[];
  searchCustomers: (query: string) => Customer[];
}

export const useStore = create<AppState>((set, get) => ({
  currentUser: null,
  customers: mockCustomers,
  orders: mockOrders,
  orderItems: mockOrderItems,
  coupons: mockCoupons,
  refundRequests: mockRefundRequests,
  approvals: mockApprovals,
  progressNodes: mockProgressNodes,

  login: (employeeNo: string, _password: string) => {
    const user = mockUsers.find(u => u.employeeNo === employeeNo);
    if (user) {
      set({ currentUser: user });
      return true;
    }
    return false;
  },

  logout: () => {
    set({ currentUser: null });
  },

  getCustomerOrders: (customerId: string) => {
    return get().orders.filter(o => o.customerId === customerId);
  },

  getOrderItems: (orderId: string) => {
    return get().orderItems.filter(i => i.orderId === orderId);
  },

  getOrderCoupons: (orderId: string) => {
    return get().coupons.filter(c => c.orderId === orderId);
  },

  getCustomerById: (id: string) => {
    return get().customers.find(c => c.id === id);
  },

  getOrderById: (id: string) => {
    return get().orders.find(o => o.id === id);
  },

  addRefundRequest: (request: RefundRequest) => {
    set(state => ({
      refundRequests: [...state.refundRequests, request],
      progressNodes: {
        ...state.progressNodes,
        [request.id]: [
          { id: `p_${request.id}_1`, refundRequestId: request.id, nodeName: '提交申请', status: 'completed', timestamp: new Date().toISOString(), remark: `咨询师${state.currentUser?.name || ''}提交` },
          { id: `p_${request.id}_2`, refundRequestId: request.id, nodeName: '主管审批', status: 'current', remark: '等待主管审批' },
          { id: `p_${request.id}_3`, refundRequestId: request.id, nodeName: '财务处理', status: 'pending' },
          { id: `p_${request.id}_4`, refundRequestId: request.id, nodeName: '退款到账', status: 'pending' },
        ],
      },
      approvals: [...state.approvals, {
        id: `a_${request.id}`,
        refundRequestId: request.id,
        supervisorId: 'u2',
        supervisorName: '李芳',
        result: 'pending',
        comment: '',
      }],
    }));
  },

  updateRefundRequest: (id: string, updates: Partial<RefundRequest>) => {
    set(state => ({
      refundRequests: state.refundRequests.map(r =>
        r.id === id ? { ...r, ...updates } : r
      ),
    }));
  },

  approveRefund: (refundId: string, approved: boolean, comment: string) => {
    set(state => ({
      approvals: state.approvals.map(a =>
        a.refundRequestId === refundId
          ? { ...a, result: approved ? 'approved' : 'rejected', comment, approvedAt: new Date().toISOString() }
          : a
      ),
      refundRequests: state.refundRequests.map(r =>
        r.id === refundId
          ? { ...r, status: approved ? 'approved' : 'rejected' }
          : r
      ),
      progressNodes: {
        ...state.progressNodes,
        [refundId]: (state.progressNodes[refundId] || []).map((n, i) => {
          if (i === 0) return { ...n, status: 'completed' as const };
          if (i === 1) return { ...n, status: approved ? 'completed' as const : 'completed' as const, timestamp: new Date().toISOString(), remark: approved ? '主管已通过' : '主管已驳回' };
          if (i === 2 && approved) return { ...n, status: 'current' as const };
          return n;
        }),
      },
    }));
  },

  getRefundProgress: (refundId: string) => {
    return get().progressNodes[refundId] || [];
  },

  searchCustomers: (query: string) => {
    const q = query.toLowerCase();
    return get().customers.filter(
      c => c.name.toLowerCase().includes(q) || c.phone.includes(q)
    );
  },
}));
