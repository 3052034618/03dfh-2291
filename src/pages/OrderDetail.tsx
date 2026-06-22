import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { ArrowLeft, Gift, Clock, Package, ChevronRight, Tag, User } from 'lucide-react';
import { formatCurrency } from '@/utils/calculator';
import type { OrderItem, Coupon } from '@/types';

const orderStatusConfig: Record<string, { bg: string; text: string; label: string }> = {
  active: { bg: 'bg-mint-50', text: 'text-mint-400', label: '生效中' },
  completed: { bg: 'bg-gray-100', text: 'text-gray-400', label: '已完成' },
  refunding: { bg: 'bg-coral-50', text: 'text-coral-400', label: '退款中' },
};

const itemStatusConfig: Record<string, { color: string; label: string }> = {
  unused: { color: 'text-mint-400', label: '未使用' },
  in_progress: { color: 'text-champagne-500', label: '进行中' },
  completed: { color: 'text-gray-400', label: '已完成' },
};

const levelConfig: Record<string, string> = {
  '钻石会员': 'bg-champagne-500 text-white',
  '金卡会员': 'bg-yellow-500 text-white',
  '银卡会员': 'bg-gray-400 text-white',
  '普通会员': 'bg-gray-300 text-gray-600',
};

function OrderItemRow({ item }: { item: OrderItem }) {
  const remaining = item.totalSessions - item.usedSessions;
  const status = itemStatusConfig[item.status];

  return (
    <div className="flex items-center py-3 border-b border-champagne-50 last:border-b-0">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-800 font-medium truncate">{item.itemName}</span>
          {item.isGift && (
            <span className="inline-flex items-center gap-0.5 text-xs text-coral-400 bg-coral-50 px-1.5 py-0.5 rounded-full">
              <Gift className="w-3 h-3" />
              赠品
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-gray-400">
            总{item.totalSessions}次 / 已用{item.usedSessions}次 / 余{remaining}次
          </span>
        </div>
      </div>
      <div className="text-right shrink-0 ml-3">
        <div className="text-sm text-gray-800">{formatCurrency(item.unitPrice)}/次</div>
        <div className={`text-xs ${status.color}`}>{status.label}</div>
      </div>
    </div>
  );
}

function CouponRow({ coupon }: { coupon: Coupon }) {
  return (
    <div className="flex items-center py-2.5 border-b border-champagne-50 last:border-b-0">
      <Tag className="w-4 h-4 text-champagne-500 shrink-0" />
      <span className="ml-2 text-sm text-gray-700 flex-1 truncate">{coupon.couponName}</span>
      <span className="text-sm text-coral-400 font-medium shrink-0">-{formatCurrency(coupon.amount)}</span>
    </div>
  );
}

export default function OrderDetail() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { getOrderById, getOrderItems, getOrderCoupons, getCustomerById } = useStore();

  const order = orderId ? getOrderById(orderId) : undefined;
  const items = orderId ? getOrderItems(orderId) : [];
  const coupons = orderId ? getOrderCoupons(orderId) : [];
  const customer = order ? getCustomerById(order.customerId) : undefined;

  if (!order) {
    return (
      <div className="min-h-screen bg-champagne-50 flex items-center justify-center">
        <p className="text-gray-400 text-sm">未找到订单信息</p>
      </div>
    );
  }

  const orderStatus = orderStatusConfig[order.status];

  return (
    <div className="min-h-screen bg-champagne-50 pb-24">
      <div className="bg-gradient-to-b from-champagne-500 to-champagne-600 px-4 pt-4 pb-8">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => navigate(-1)} className="w-8 h-8 flex items-center justify-center rounded-full bg-white/20 active:bg-white/30 transition-colors">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <span className="font-serif text-white text-lg font-bold">订单详情</span>
        </div>

        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-white/80" />
              <span className="text-sm font-semibold text-white">{order.orderNo}</span>
            </div>
            <div className="flex items-center gap-1.5 mt-1.5">
              <Clock className="w-3.5 h-3.5 text-white/60" />
              <span className="text-xs text-white/70">{order.orderDate}</span>
            </div>
          </div>
          <div className="text-right">
            <span className={`text-xs px-2.5 py-1 rounded-full ${orderStatus.bg} ${orderStatus.text}`}>
              {orderStatus.label}
            </span>
            <div className="mt-1.5 font-serif text-white text-xl font-bold">
              {formatCurrency(order.totalAmount)}
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-4 space-y-4">
        {customer && (
          <div className="bg-white shadow-card rounded-2xl px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-champagne-100 flex items-center justify-center shrink-0">
                <User className="w-5 h-5 text-champagne-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate(`/customer/${customer.id}`)}
                    className="text-sm font-semibold text-gray-800 hover:text-champagne-600 active:text-champagne-700 transition-colors"
                  >
                    {customer.name}
                  </button>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${levelConfig[customer.level] || 'bg-gray-300 text-gray-600'}`}>
                    {customer.level}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-gray-400">{customer.phone}</span>
                  <span className="text-xs text-champagne-500">{formatCurrency(customer.points)}积分</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 shrink-0" />
            </div>
          </div>
        )}

        <div className="bg-white shadow-card rounded-2xl px-4 py-3.5">
          <div className="flex items-center gap-2 mb-3">
            <Package className="w-4 h-4 text-champagne-500" />
            <span className="text-sm font-semibold text-gray-800">订单项目</span>
            <span className="text-xs text-gray-400 ml-auto">{items.length}项</span>
          </div>
          {items.map(item => (
            <OrderItemRow key={item.id} item={item} />
          ))}
        </div>

        {coupons.length > 0 && (
          <div className="bg-white shadow-card rounded-2xl px-4 py-3.5">
            <div className="flex items-center gap-2 mb-2">
              <Tag className="w-4 h-4 text-champagne-500" />
              <span className="text-sm font-semibold text-gray-800">优惠券</span>
              <span className="text-xs text-gray-400 ml-auto">{coupons.length}张</span>
            </div>
            {coupons.map(coupon => (
              <CouponRow key={coupon.id} coupon={coupon} />
            ))}
          </div>
        )}
      </div>

      {order.status === 'active' && (
        <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur border-t border-champagne-100 px-4 py-3 z-50">
          <button
            onClick={() => navigate(`/refund/calculate/${order.id}`)}
            className="w-full py-3 bg-champagne-500 text-white text-sm font-semibold rounded-xl active:bg-champagne-600 transition-colors flex items-center justify-center gap-1"
          >
            发起退项
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
