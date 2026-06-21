import type { OrderItem, Coupon, RefundItem, TransferSuggestion } from '@/types';

export function calculateRefund(
  selectedItems: { item: OrderItem; refundSessions: number }[],
  coupons: Coupon[]
): {
  refundItems: RefundItem[];
  totalRefund: number;
  couponDeduction: number;
  giftDeduction: number;
  totalDeduction: number;
  pointsImpact: number;
  transferSuggestions: TransferSuggestion[];
} {
  const refundItems: RefundItem[] = [];
  let totalRefund = 0;
  let giftDeduction = 0;

  for (const { item, refundSessions } of selectedItems) {
    if (item.isGift) {
      giftDeduction += item.unitPrice * refundSessions;
      continue;
    }
    const refundAmount = item.unitPrice * refundSessions;
    refundItems.push({
      orderItemId: item.id,
      refundSessions,
      refundAmount,
      itemName: item.itemName,
    });
    totalRefund += refundAmount;
  }

  const couponDeduction = coupons
    .filter(c => c.deducted)
    .reduce((sum, c) => {
      const ratio = Math.min(totalRefund / (totalRefund + giftDeduction + 1), 1);
      return sum + Math.round(c.amount * ratio);
    }, 0);

  const totalDeduction = couponDeduction + giftDeduction;
  const finalRefund = Math.max(totalRefund - totalDeduction, 0);
  const pointsImpact = -Math.round(finalRefund * 0.2);

  const transferSuggestions = generateTransferSuggestions(finalRefund);

  return {
    refundItems,
    totalRefund: finalRefund,
    couponDeduction,
    giftDeduction,
    totalDeduction,
    pointsImpact,
    transferSuggestions,
  };
}

function generateTransferSuggestions(remainingValue: number): TransferSuggestion[] {
  const transferOptions = [
    { name: '射频紧肤', price: 12800 },
    { name: '中胚层疗法', price: 8800 },
    { name: '热玛吉面部', price: 19800 },
    { name: '黄金微针', price: 6800 },
    { name: '超声刀局部', price: 9800 },
  ];

  return transferOptions
    .map(opt => ({
      targetItemName: opt.name,
      targetPrice: opt.price,
      remainingValue,
      supplementAmount: opt.price - remainingValue,
    }))
    .filter(opt => Math.abs(opt.supplementAmount) < remainingValue * 2)
    .sort((a, b) => Math.abs(a.supplementAmount) - Math.abs(b.supplementAmount))
    .slice(0, 3);
}

export function formatCurrency(amount: number): string {
  return `¥${amount.toLocaleString('zh-CN', { minimumFractionDigits: 0 })}`;
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
