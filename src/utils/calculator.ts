import type { OrderItem, Coupon, RefundItem, TransferSuggestion, DeductionDetail } from '@/types';

export const GIFT_MARKET_PRICES: Record<string, number> = {
  '小气泡清洁': 380,
  '水光针体验': 580,
  '敷麻体验': 200,
  '光子嫩肤体验': 380,
};

export function calculateRefund(
  selectedItems: { item: OrderItem; refundSessions: number }[],
  coupons: Coupon[],
  allItems: OrderItem[]
): {
  refundItems: RefundItem[];
  totalRefund: number;
  couponDeduction: number;
  giftDeduction: number;
  totalDeduction: number;
  pointsImpact: number;
  transferSuggestions: TransferSuggestion[];
  deductionDetails: DeductionDetail[];
  validRefund: boolean;
} {
  const refundItems: RefundItem[] = [];
  const deductionDetails: DeductionDetail[] = [];
  let totalRefund = 0;
  let giftDeduction = 0;
  const selectedItemIds = new Set(selectedItems.map(si => si.item.id));

  for (const { item, refundSessions } of selectedItems) {
    if (item.isGift) {
      const marketPrice = GIFT_MARKET_PRICES[item.itemName] || Math.round(item.unitPrice * 0.8) || 300;
      const deductionAmount = marketPrice * refundSessions;
      giftDeduction += deductionAmount;
      deductionDetails.push({
        itemName: item.itemName,
        refundSessions,
        unitPrice: marketPrice,
        deductionAmount,
        type: 'gift',
        basis: `赠品${item.itemName}市场价${marketPrice}元/次，未使用${refundSessions}次需按市场价扣回`,
      });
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

  const autoGifts = allItems.filter(
    item => item.isGift && !selectedItemIds.has(item.id) && item.totalSessions - item.usedSessions > 0
  );

  for (const gift of autoGifts) {
    const remainingSessions = gift.totalSessions - gift.usedSessions;
    const marketPrice = GIFT_MARKET_PRICES[gift.itemName] || Math.round(gift.unitPrice * 0.8) || 300;
    const deductionAmount = marketPrice * remainingSessions;
    giftDeduction += deductionAmount;
    deductionDetails.push({
      itemName: gift.itemName,
      refundSessions: remainingSessions,
      unitPrice: marketPrice,
      deductionAmount,
      type: 'gift',
      basis: `赠品${gift.itemName}市场价${marketPrice}元/次，剩余未使用${remainingSessions}次自动按市场价扣回`,
    });
  }

  const nonGiftItemsTotal = refundItems.reduce((sum, r) => sum + r.refundAmount, 0);
  const couponDeduction = coupons
    .filter(c => c.deducted)
    .reduce((sum, c) => {
      const ratio = nonGiftItemsTotal > 0 ? Math.min(totalRefund / (nonGiftItemsTotal + giftDeduction + 1), 1) : 0;
      const deduction = Math.round(c.amount * ratio);
      if (deduction > 0) {
        deductionDetails.push({
          itemName: c.couponName,
          refundSessions: 1,
          unitPrice: c.amount,
          deductionAmount: deduction,
          type: 'coupon',
          basis: `订单使用了"${c.couponName}"优惠${c.amount}元，按退款比例扣回${Math.round(ratio * 100)}%`,
        });
      }
      return sum + deduction;
    }, 0);

  const totalDeduction = couponDeduction + giftDeduction;
  const finalRefund = Math.max(totalRefund - totalDeduction, 0);
  const pointsImpact = -Math.round(finalRefund * 0.2);
  const validRefund = refundItems.length > 0 && finalRefund > 0;

  const transferSuggestions = generateTransferSuggestions(finalRefund);

  return {
    refundItems,
    totalRefund: finalRefund,
    couponDeduction,
    giftDeduction,
    totalDeduction,
    pointsImpact,
    transferSuggestions,
    deductionDetails,
    validRefund,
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

export function getAutoIncludedGifts(selectedItemIds: string[], allItems: OrderItem[]): OrderItem[] {
  return allItems.filter(item =>
    item.isGift &&
    !selectedItemIds.includes(item.id) &&
    item.totalSessions - item.usedSessions > 0
  );
}
