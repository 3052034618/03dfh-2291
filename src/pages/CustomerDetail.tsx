import { useParams, useNavigate } from 'react-router-dom';
import { ChevronRight, Gift, Clock, Package } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { formatCurrency } from '@/utils/calculator';
import type { OrderItem, Order } from '@/types';

const levelConfig: Record<string, string> = {
  '钻石会员': 'bg-champagne-500 text-white',
  '金卡会员': 'bg-yellow-500 text-white',
  '银卡会员': 'bg-gray-400 text-white',
  '普通会员': 'bg-gray-300 text-gray-600',
};

const itemStatusConfig: Record<string, { color: string; label: string }> = {
  unused: { color: 'text-mint-400', label: '未使用' },
  in_progress: { color: 'text-champagne-500', label: '进行中' },
  completed: { color: 'text-gray-400', label: '已完成' },
};

const orderStatusConfig: Record<string, { color: string; label: string }> = {
  active: { color: 'text-mint-400', label: '生效中' },
  completed: { color: 'text-gray-400', label: '已完成' },
  refunding: { color: 'text-coral-400', label: '退款中' },
};

function OrderItemRow({ item }: { item: OrderItem }) {
  const remaining = item.totalSessions - item.usedSessions;
  const status = itemStatusConfig[item.status];

  return (
    <div className="flex items-center py-3 border-b border-champagne-50 last:border-b-0">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-800 font-medium truncate">
            {item.itemName}
          </span>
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

function OrderCard({ order, onRefund }: { order: Order; onRefund: () => void }) {
  const { getOrderItems } = useStore();
  const items = getOrderItems(order.id);
  const orderStatus = orderStatusConfig[order.status];

  return (
    <div className="bg-white shadow-card rounded-2xl overflow-hidden">
      <div className="px-4 pt-4 pb-2 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-champagne-500" />
            <span className="text-sm font-semibold text-gray-800">{order.orderNo}</span>
          </div>
          <div className="flex items-center gap-1.5 mt-1">
            <Clock className="w-3.5 h-3.5 text-gray-300" />
            <span className="text-xs text-gray-400">{order.orderDate}</span>
            <span className={`text-xs ${orderStatus.color}`}>{orderStatus.label}</span>
          </div>
        </div>
        <div className="text-right">
          <span className="text-base font-serif font-bold text-champagne-700">
            {formatCurrency(order.totalAmount)}
          </span>
        </div>
      </div>

      <div className="px-4 pb-3">
        {items.map(item => (
          <OrderItemRow key={item.id} item={item} />
        ))}
      </div>

      {order.status === 'active' && (
        <div className="px-4 pb-4">
          <button
            onClick={onRefund}
            className="w-full py-2.5 bg-champagne-500 text-white text-sm font-semibold rounded-xl active:bg-champagne-600 transition-colors flex items-center justify-center gap-1"
          >
            发起退项
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function CustomerDetail() {
  const { customerId } = useParams<{ customerId: string }>();
  const navigate = useNavigate();
  const { getCustomerById, getCustomerOrders } = useStore();

  const customer = customerId ? getCustomerById(customerId) : undefined;
  const orders = customerId ? getCustomerOrders(customerId) : [];

  if (!customer) {
    return (
      <div className="min-h-screen bg-champagne-50 flex items-center justify-center">
        <p className="text-gray-400 text-sm">未找到客户信息</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-champagne-50 pb-24">
      <div className="bg-gradient-to-b from-champagne-500 to-champagne-600 px-4 pt-6 pb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur flex items-center justify-center text-white font-serif text-2xl font-bold shrink-0">
            {customer.name[0]}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-serif text-white text-xl font-bold">{customer.name}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${levelConfig[customer.level] || 'bg-gray-300 text-gray-600'}`}>
                {customer.level}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-1.5">
              <span className="text-sm text-white/80">{customer.phone}</span>
              <span className="text-sm text-champagne-100">{formatCurrency(customer.points)}积分</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-4 space-y-4">
        {orders.map(order => (
          <OrderCard
            key={order.id}
            order={order}
            onRefund={() => navigate(`/refund/calculate/${order.id}`)}
          />
        ))}

        {orders.length === 0 && (
          <div className="flex flex-col items-center justify-center pt-16 text-center">
            <div className="w-20 h-20 bg-champagne-100 rounded-full flex items-center justify-center mb-4">
              <Package className="w-8 h-8 text-champagne-300" />
            </div>
            <p className="text-gray-400 text-sm">暂无订单记录</p>
          </div>
        )}
      </div>
    </div>
  );
}
