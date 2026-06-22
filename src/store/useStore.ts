import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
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
  submitForApproval: (refundId: string) => void;
  approveRefund: (refundId: string, approved: boolean, comment: string) => void;
  advanceProgress: (refundId: string, financeRemark: string, voucherImage?: string) => void;
  getRefundProgress: (refundId: string) => ProgressNode[];
  searchCustomers: (query: string) => Customer[];
  simulateScanQr: () => { type: 'customer'; id: string } | { type: 'order'; id: string } | null;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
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
        }));
      },

      submitForApproval: (refundId: string) => {
        set(state => {
          const request = state.refundRequests.find(r => r.id === refundId);
          if (!request || request.isScriptOnly) return {};
          return {
            refundRequests: state.refundRequests.map(r =>
              r.id === refundId ? { ...r, status: 'pending_approval' } : r
            ),
            progressNodes: {
              ...state.progressNodes,
              [refundId]: [
                { id: `p_${refundId}_1`, refundRequestId: refundId, nodeName: '提交申请', status: 'completed', timestamp: new Date().toISOString(), remark: `咨询师${state.currentUser?.name || ''}提交` },
                { id: `p_${refundId}_2`, refundRequestId: refundId, nodeName: '主管审批', status: 'current', remark: '等待主管审批' },
                { id: `p_${refundId}_3`, refundRequestId: refundId, nodeName: '财务处理中', status: 'pending' },
                { id: `p_${refundId}_4`, refundRequestId: refundId, nodeName: '财务已处理', status: 'pending' },
                { id: `p_${refundId}_5`, refundRequestId: refundId, nodeName: '退款已到账', status: 'pending' },
              ],
            },
            approvals: [...state.approvals, {
              id: `a_${refundId}`,
              refundRequestId: refundId,
              supervisorId: 'u2',
              supervisorName: '李芳',
              result: 'pending',
              comment: '',
            }],
          };
        });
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
              ? { ...r, status: approved ? 'processing' : 'rejected' }
              : r
          ),
          progressNodes: {
            ...state.progressNodes,
            [refundId]: (state.progressNodes[refundId] || []).map((n, i) => {
              if (i === 1) {
                return {
                  ...n,
                  status: 'completed' as const,
                  timestamp: new Date().toISOString(),
                  remark: approved ? `主管已通过${comment ? '：' + comment : ''}` : `主管已驳回${comment ? '：' + comment : ''}`,
                };
              }
              if (i === 2 && approved) {
                return { ...n, status: 'current' as const, remark: '等待财务处理' };
              }
              if (!approved && i > 1) {
                return { ...n, status: 'pending' as const, remark: '' };
              }
              return n;
            }),
          },
        }));
      },

      advanceProgress: (refundId: string, financeRemark: string, voucherImage?: string) => {
        set(state => {
          const currentUser = state.currentUser;
          if (!currentUser || currentUser.role !== 'finance') return {};

          const nodes = state.progressNodes[refundId] || [];
          const currentIndex = nodes.findIndex(n => n.status === 'current');
          if (currentIndex < 0) return {};
          if (currentIndex < 2) return {};

          const now = new Date().toISOString();
          const isLast = currentIndex === nodes.length - 1;

          const remarkMap: Record<number, string> = {
            2: `财务${currentUser.name}已接收申请`,
            3: `财务${currentUser.name}已确认退款`,
            4: '款项已退回原支付账户',
          };

          const updatedNodes = nodes.map((n, i) => {
            if (i === currentIndex) {
              return {
                ...n,
                status: 'completed' as const,
                timestamp: now,
                remark: remarkMap[i] || n.remark,
                financeRemark: financeRemark || n.financeRemark,
                voucherImage: voucherImage || n.voucherImage,
              };
            }
            if (i === currentIndex + 1) {
              const nextRemarkMap: Record<number, string> = {
                2: '财务处理中，等待确认划款',
                3: '等待退款到账',
              };
              return { ...n, status: 'current' as const, remark: nextRemarkMap[i] || '' };
            }
            return n;
          });

          return {
            progressNodes: {
              ...state.progressNodes,
              [refundId]: updatedNodes,
            },
            refundRequests: state.refundRequests.map(r =>
              r.id === refundId
                ? { ...r, status: isLast ? 'completed' : 'processing' }
                : r
            ),
          };
        });
      },

      simulateScanQr: () => {
        const state = get();
        const rand = Math.random();
        if (rand < 0.5) {
          const customers = state.customers;
          const randomCustomer = customers[Math.floor(Math.random() * customers.length)];
          return { type: 'customer' as const, id: randomCustomer.id };
        } else {
          const orders = state.orders.filter(o => o.status === 'active');
          if (orders.length > 0) {
            const randomOrder = orders[Math.floor(Math.random() * orders.length)];
            return { type: 'order' as const, id: randomOrder.id };
          }
          return null;
        }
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
    }),
    {
      name: 'refund-assistant-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        currentUser: state.currentUser,
        refundRequests: state.refundRequests,
        approvals: state.approvals,
        progressNodes: state.progressNodes,
      }),
    }
  )
);
