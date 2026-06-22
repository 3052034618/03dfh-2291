export interface Customer {
  id: string;
  name: string;
  phone: string;
  level: string;
  points: number;
  avatar?: string;
}

export interface Order {
  id: string;
  customerId: string;
  orderNo: string;
  orderDate: string;
  totalAmount: number;
  status: 'active' | 'completed' | 'refunding';
}

export interface OrderItem {
  id: string;
  orderId: string;
  itemName: string;
  totalSessions: number;
  usedSessions: number;
  unitPrice: number;
  isGift: boolean;
  status: 'unused' | 'in_progress' | 'completed';
}

export interface Coupon {
  id: string;
  orderId: string;
  couponName: string;
  amount: number;
  deducted: boolean;
}

export interface RefundItem {
  orderItemId: string;
  refundSessions: number;
  refundAmount: number;
  itemName: string;
}

export interface DeductionDetail {
  itemName: string;
  refundSessions: number;
  unitPrice: number;
  deductionAmount: number;
  type: 'coupon' | 'gift';
  basis: string;
}

export interface RefundRequest {
  id: string;
  orderId: string;
  customerId: string;
  consultantId: string;
  reason: string;
  reasonDetail: string;
  refundItems: RefundItem[];
  refundAmount: number;
  deductionAmount: number;
  couponDeduction: number;
  giftDeduction: number;
  pointsImpact: number;
  deductionDetails: DeductionDetail[];
  status: 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'processing' | 'completed';
  createdAt: string;
  signatureDataUrl?: string;
  photos?: string[];
  transferSuggestion?: TransferSuggestion[];
  isScriptOnly?: boolean;
}

export interface TransferSuggestion {
  targetItemName: string;
  targetPrice: number;
  remainingValue: number;
  supplementAmount: number;
}

export interface Approval {
  id: string;
  refundRequestId: string;
  supervisorId: string;
  supervisorName: string;
  result: 'pending' | 'approved' | 'rejected';
  comment: string;
  approvedAt?: string;
}

export interface ProgressNode {
  id: string;
  refundRequestId: string;
  nodeName: string;
  status: 'completed' | 'current' | 'pending';
  timestamp?: string;
  remark?: string;
  financeRemark?: string;
  voucherImage?: string;
}

export interface User {
  id: string;
  name: string;
  role: 'consultant' | 'supervisor' | 'finance';
  employeeNo: string;
}

export interface ScriptTemplate {
  id: string;
  category: string;
  reason: string;
  content: string;
  transferSuggestion?: string;
}
