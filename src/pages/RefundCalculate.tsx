import { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Minus, Plus, ChevronDown, ChevronUp, ArrowRight, AlertCircle, Gift } from 'lucide-react';
import { calculateRefund, formatCurrency, getAutoIncludedGifts, GIFT_MARKET_PRICES } from '@/utils/calculator';
import { useStore } from '@/store/useStore';
import type { OrderItem } from '@/types';

const REFUND_REASONS = ['过敏', '不满意', '换项目', '其他'] as const;
type RefundReason = (typeof REFUND_REASONS)[number];

export default function RefundCalculate() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { getOrderItems, getOrderCoupons, getOrderById, getCustomerById, addRefundRequest } = useStore();

  const order = getOrderById(orderId!);
  const items = getOrderItems(orderId!);
  const coupons = getOrderCoupons(orderId!);
  const customer = order ? getCustomerById(order.customerId) : undefined;

  const [selectedItems, setSelectedItems] = useState<Record<string, number>>({});
  const [refundReason, setRefundReason] = useState<RefundReason | ''>('');
  const [otherReason, setOtherReason] = useState('');
  const [reasonDetail, setReasonDetail] = useState('');
  const [panelExpanded, setPanelExpanded] = useState(false);

  const toggleItem = (item: OrderItem) => {
    setSelectedItems(prev => {
      const next = { ...prev };
      if (next[item.id] !== undefined) {
        delete next[item.id];
      } else {
        next[item.id] = item.totalSessions - item.usedSessions;
      }
      return next;
    });
  };

  const adjustSessions = (itemId: string, delta: number, item: OrderItem) => {
    setSelectedItems(prev => {
      const current = prev[itemId] ?? 0;
      const maxSessions = item.totalSessions - item.usedSessions;
      const next = Math.min(Math.max(current + delta, 1), maxSessions);
      return { ...prev, [itemId]: next };
    });
  };

  const calculation = useMemo(() => {
    const selected = items
      .filter(item => selectedItems[item.id] !== undefined)
      .map(item => ({ item, refundSessions: selectedItems[item.id] }));
    return calculateRefund(selected, coupons, items);
  }, [selectedItems, items, coupons]);

  const hasSelected = Object.keys(selectedItems).length > 0;

  const handleViewScripts = () => {
    if (!order) return;
    const refundId = 'r_' + Date.now();
    addRefundRequest({
      id: refundId,
      orderId: order.id,
      customerId: order.customerId,
      consultantId: 'u1',
      reason: refundReason ? (refundReason === '其他' ? otherReason : refundReason) : '查看话术',
      reasonDetail,
      refundItems: calculation.refundItems,
      refundAmount: calculation.totalRefund,
      deductionAmount: calculation.totalDeduction,
      couponDeduction: calculation.couponDeduction,
      giftDeduction: calculation.giftDeduction,
      pointsImpact: calculation.pointsImpact,
      deductionDetails: calculation.deductionDetails,
      status: 'draft',
      createdAt: new Date().toISOString(),
      transferSuggestion: calculation.transferSuggestions,
      isScriptOnly: true,
    });
    navigate(`/refund/scripts/${refundId}`);
  };

  const handleSubmit = () => {
    if (!order || !refundReason || !calculation.validRefund) return;
    const refundId = 'r_' + Date.now();
    addRefundRequest({
      id: refundId,
      orderId: order.id,
      customerId: order.customerId,
      consultantId: 'u1',
      reason: refundReason === '其他' ? otherReason : refundReason,
      reasonDetail,
      refundItems: calculation.refundItems,
      refundAmount: calculation.totalRefund,
      deductionAmount: calculation.totalDeduction,
      couponDeduction: calculation.couponDeduction,
      giftDeduction: calculation.giftDeduction,
      pointsImpact: calculation.pointsImpact,
      deductionDetails: calculation.deductionDetails,
      status: 'draft',
      createdAt: new Date().toISOString(),
      transferSuggestion: calculation.transferSuggestions,
    });
    navigate(`/refund/sign/${refundId}`);
  };

  return (
    <div className="min-h-screen bg-champagne-50 pb-52">
      <div className="bg-gradient-to-r from-champagne-600 to-champagne-500 px-4 pt-10 pb-4 text-white">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-serif text-lg">{customer?.name}</span>
            <span className="ml-3 text-champagne-100 text-sm">{customer?.level}</span>
          </div>
          <span className="text-champagne-100 text-xs font-mono">{order?.orderNo}</span>
        </div>
        <div className="mt-1 text-champagne-200 text-xs">
          订单金额 {formatCurrency(order?.totalAmount ?? 0)}
        </div>
      </div>

      <div className="px-4 pt-4">
        <h2 className="font-serif text-champagne-800 text-base mb-3">选择退项项目</h2>
        {items.filter(i => i.totalSessions - i.usedSessions > 0).length === 0 && (
          <div className="py-8 text-center text-sm text-champagne-400">
            该订单所有项目均已完成，无剩余可退项目
          </div>
        )}
        <div className="space-y-3">
          {items.filter(i => i.totalSessions - i.usedSessions > 0).map(item => {
            const isSelected = selectedItems[item.id] !== undefined;
            const remaining = item.totalSessions - item.usedSessions;
            return (
              <div
                key={item.id}
                className={`rounded-2xl border transition-all ${
                  isSelected
                    ? 'border-champagne-400 bg-champagne-50 shadow-card'
                    : 'border-champagne-200 bg-white'
                }`}
              >
                <div
                  className="flex items-center gap-3 px-4 py-3 cursor-pointer active:bg-champagne-50/50"
                  onClick={() => toggleItem(item)}
                >
                  <div
                    className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                      isSelected
                        ? 'bg-champagne-500 border-champagne-500'
                        : 'border-champagne-300'
                    }`}
                  >
                    {isSelected && (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-champagne-900 font-medium text-sm truncate">{item.itemName}</span>
                      {item.isGift && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-coral-100 text-coral-500 text-[10px] font-medium shrink-0">
                          <Gift className="w-3 h-3" />
                          赠品
                        </span>
                      )}
                    </div>
                    <div className="text-champagne-500 text-xs mt-0.5">
                      已做{item.usedSessions}/共{item.totalSessions}次
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-champagne-800 text-sm font-medium">
                      {item.isGift ? '赠' : formatCurrency(item.unitPrice)}
                    </div>
                    <div className="text-champagne-400 text-[10px]">/次</div>
                  </div>
                </div>

                {isSelected && !item.isGift && remaining > 0 && (
                  <div className="px-4 pb-3 pt-2 border-t border-champagne-100 flex items-center justify-between">
                    <span className="text-champagne-600 text-xs">退剩余次数</span>
                    <div className="flex items-center gap-3">
                      <button
                        className="w-7 h-7 rounded-full border border-champagne-300 flex items-center justify-center text-champagne-600 active:bg-champagne-100 transition-colors"
                        onClick={e => { e.stopPropagation(); adjustSessions(item.id, -1, item); }}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-champagne-800 text-sm font-medium tabular-nums">
                        {selectedItems[item.id] ?? remaining}
                      </span>
                      <button
                        className="w-7 h-7 rounded-full border border-champagne-300 flex items-center justify-center text-champagne-600 active:bg-champagne-100 transition-colors"
                        onClick={e => { e.stopPropagation(); adjustSessions(item.id, 1, item); }}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {isSelected && item.isGift && (
                  <div className="px-4 pb-3 pt-2 border-t border-champagne-100 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-coral-400 shrink-0" />
                    <span className="text-coral-500 text-xs">赠品将按比例扣回</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {getAutoIncludedGifts(Object.keys(selectedItems), items).length > 0 && (
          <div className="mt-3 rounded-2xl border border-coral-200 bg-coral-50/50 p-3">
            <div className="flex items-center gap-1.5 mb-2">
              <Gift className="w-4 h-4 text-coral-400" />
              <span className="text-sm font-medium text-coral-600">自动扣回赠品</span>
            </div>
            <p className="text-xs text-coral-400 mb-2">以下赠品未使用，系统将自动按市场价计入扣回</p>
            <div className="space-y-1.5">
              {getAutoIncludedGifts(Object.keys(selectedItems), items).map(gift => {
                const marketPrice = GIFT_MARKET_PRICES[gift.itemName] || 300;
                const remaining = gift.totalSessions - gift.usedSessions;
                return (
                  <div key={gift.id} className="flex items-center justify-between bg-white rounded-xl px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Gift className="w-3.5 h-3.5 text-coral-400" />
                      <span className="text-sm text-gray-700">{gift.itemName}</span>
                      <span className="text-xs text-gray-400">余{remaining}次</span>
                    </div>
                    <span className="text-sm font-medium text-coral-500">-{formatCurrency(marketPrice * remaining)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="px-4 pt-6">
        <h2 className="font-serif text-champagne-800 text-base mb-3">退款原因</h2>
        <div className="grid grid-cols-2 gap-2">
          {REFUND_REASONS.map(r => (
            <button
              key={r}
              className={`py-2.5 rounded-xl text-sm font-medium transition-all ${
                refundReason === r
                  ? 'bg-champagne-500 text-white shadow-gold'
                  : 'bg-white border border-champagne-200 text-champagne-700 active:bg-champagne-50'
              }`}
              onClick={() => setRefundReason(r)}
            >
              {r}
            </button>
          ))}
        </div>
        {refundReason === '其他' && (
          <input
            className="mt-2 w-full px-4 py-2.5 rounded-xl border border-champagne-200 bg-white text-sm text-champagne-800 placeholder:text-champagne-300 focus:outline-none focus:border-champagne-400 transition-colors"
            placeholder="请输入具体原因"
            value={otherReason}
            onChange={e => setOtherReason(e.target.value)}
          />
        )}
        <textarea
          className="mt-3 w-full px-4 py-3 rounded-xl border border-champagne-200 bg-white text-sm text-champagne-800 placeholder:text-champagne-300 focus:outline-none focus:border-champagne-400 resize-none transition-colors"
          rows={3}
          placeholder="详细说明退款原因（选填）"
          value={reasonDetail}
          onChange={e => setReasonDetail(e.target.value)}
        />
      </div>

      {hasSelected && (
        <div className="fixed bottom-0 left-0 right-0 z-50">
          <div className="bg-gradient-to-br from-champagne-800 via-champagne-700 to-champagne-900 rounded-t-3xl shadow-gold">
            <button
              className="w-full flex items-center justify-center py-2.5 text-champagne-300 active:text-champagne-100 transition-colors"
              onClick={() => setPanelExpanded(!panelExpanded)}
            >
              {panelExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
            </button>

            <div className="px-5 pb-2">
              <div className="flex items-end justify-between">
                <span className="text-champagne-300 text-xs">可退金额</span>
                <span className="font-serif text-3xl text-champagne-200 tracking-wider">
                  {formatCurrency(calculation.totalRefund)}
                </span>
              </div>
            </div>

            {panelExpanded && (
              <div className="px-5 pb-4 space-y-2.5">
                <div className="h-px bg-champagne-600/30" />
                <div className="flex justify-between text-sm">
                  <span className="text-champagne-400">优惠券扣回</span>
                  <span className="text-champagne-200">-{formatCurrency(calculation.couponDeduction)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-champagne-400">赠品扣回</span>
                  <span className="text-champagne-200">-{formatCurrency(calculation.giftDeduction)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-champagne-400">总扣回金额</span>
                  <span className="text-champagne-100 font-medium">-{formatCurrency(calculation.totalDeduction)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-champagne-400">积分影响</span>
                  <span className="text-coral-300 font-medium">{calculation.pointsImpact}</span>
                </div>

                {calculation.deductionDetails.length > 0 && (
                  <>
                    <div className="h-px bg-champagne-600/30 pt-1" />
                    <span className="text-champagne-300 text-xs">扣回明细</span>
                    <div className="space-y-2">
                      {calculation.deductionDetails.map((d, i) => (
                        <div key={i} className="bg-champagne-900/40 rounded-xl px-3 py-2.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <span className={`inline-block w-1.5 h-1.5 rounded-full ${d.type === 'gift' ? 'bg-coral-400' : 'bg-champagne-400'}`} />
                              <span className="text-champagne-200 text-sm font-medium">{d.itemName}</span>
                            </div>
                            <span className="text-coral-300 text-sm font-medium">-{formatCurrency(d.deductionAmount)}</span>
                          </div>
                          <p className="text-champagne-400 text-xs mt-1 leading-relaxed">{d.basis}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {!calculation.validRefund && hasSelected && (
                  <div className="bg-coral-500/20 rounded-xl px-3 py-2.5 border border-coral-500/30">
                    <p className="text-coral-300 text-xs flex items-start gap-1.5">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>当前选择无有效可退金额，请检查是否只选择了赠品项目或扣回已超过退款额</span>
                    </p>
                  </div>
                )}

                {calculation.transferSuggestions.length > 0 && (
                  <>
                    <div className="h-px bg-champagne-600/30 pt-1" />
                    <span className="text-champagne-300 text-xs">转项建议</span>
                    <div className="space-y-2">
                      {calculation.transferSuggestions.slice(0, 2).map((s, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between bg-champagne-900/40 rounded-xl px-3 py-2.5"
                        >
                          <span className="text-champagne-200 text-sm">{s.targetItemName}</span>
                          <span className="text-champagne-300 text-xs">
                            补差价{' '}
                            <span className={s.supplementAmount >= 0 ? 'text-coral-300' : 'text-mint-400'}>
                              {s.supplementAmount >= 0 ? '+' : ''}{formatCurrency(s.supplementAmount)}
                            </span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            <div className="px-5 pb-6 flex gap-3">
              <button
                className="flex-1 py-3 rounded-2xl border border-champagne-500 text-champagne-200 text-sm font-medium active:bg-champagne-700 transition-colors"
                onClick={handleViewScripts}
              >
                查看话术
              </button>
              <button
                className={`flex-1 py-3 rounded-2xl text-sm font-medium flex items-center justify-center gap-1 transition-all ${
                  refundReason && calculation.validRefund
                    ? 'bg-champagne-400 text-champagne-900 active:bg-champagne-300'
                    : 'bg-champagne-600 text-champagne-400 cursor-not-allowed'
                }`}
                disabled={!refundReason || !calculation.validRefund}
                onClick={handleSubmit}
              >
                提交审批
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
