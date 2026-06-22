import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ChevronRight } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { formatCurrency } from '@/utils/calculator';

type TabType = 'pending' | 'done';

const statusConfig: Record<string, { label: string; bg: string; text: string }> = {
  pending: { label: '待审批', bg: 'bg-champagne-50', text: 'text-champagne-700' },
  approved: { label: '已通过', bg: 'bg-mint-50', text: 'text-mint-500' },
  rejected: { label: '已驳回', bg: 'bg-coral-50', text: 'text-coral-500' },
};

function getTimeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffMin < 1) return '刚刚';
  if (diffMin < 60) return `${diffMin}分钟前`;
  if (diffHour < 24) return `${diffHour}小时前`;
  return `${diffDay}天前`;
}

export default function ApprovalList() {
  const navigate = useNavigate();
  const approvals = useStore(s => s.approvals);
  const refundRequests = useStore(s => s.refundRequests);
  const customers = useStore(s => s.customers);
  const [activeTab, setActiveTab] = useState<TabType>('pending');

  const filteredApprovals = approvals.filter(a => {
    if (activeTab === 'pending' ? a.result !== 'pending' : a.result === 'pending') return false;
    const req = refundRequests.find(r => r.id === a.refundRequestId);
    return req && !req.isScriptOnly;
  });

  return (
    <div className="min-h-screen bg-champagne-50">
      <div className="bg-white pt-12 pb-0 shadow-card">
        <h1 className="px-4 text-xl font-semibold text-champagne-800">审批中心</h1>
        <div className="flex mt-4 border-b border-champagne-100">
          <button
            onClick={() => setActiveTab('pending')}
            className={`flex-1 pb-3 text-sm font-medium transition-all relative ${
              activeTab === 'pending' ? 'text-champagne-700' : 'text-champagne-400'
            }`}
          >
            待审批
            {approvals.filter(a => a.result === 'pending').length > 0 && (
              <span className="ml-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-coral-400 text-xs text-white">
                {approvals.filter(a => a.result === 'pending').length}
              </span>
            )}
            {activeTab === 'pending' && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 w-12 rounded-full bg-champagne-500" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('done')}
            className={`flex-1 pb-3 text-sm font-medium transition-all relative ${
              activeTab === 'done' ? 'text-champagne-700' : 'text-champagne-400'
            }`}
          >
            已审批
            {activeTab === 'done' && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 w-12 rounded-full bg-champagne-500" />
            )}
          </button>
        </div>
      </div>

      <div className="px-4 pt-4 space-y-3">
        {filteredApprovals.length === 0 && (
          <div className="py-16 text-center text-sm text-champagne-400">
            暂无{activeTab === 'pending' ? '待审批' : '已审批'}记录
          </div>
        )}
        {filteredApprovals.map(approval => {
          const refundRequest = refundRequests.find(r => r.id === approval.refundRequestId);
          const customer = refundRequest
            ? customers.find(c => c.id === refundRequest.customerId)
            : undefined;
          const config = statusConfig[approval.result];
          const isPending = approval.result === 'pending';

          return (
            <div
              key={approval.id}
              onClick={() => navigate(`/approval/${approval.id}`)}
              className={`rounded-2xl bg-white p-4 shadow-card border border-champagne-100 cursor-pointer active:scale-[0.98] transition-transform ${
                isPending ? 'animate-pulse-subtle' : ''
              }`}
              style={
                isPending
                  ? { animation: 'pulse-subtle 2.5s ease-in-out infinite' }
                  : undefined
              }
            >
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-semibold text-champagne-800 truncate">
                      {customer?.name || '未知客户'}
                    </span>
                    <span className={`shrink-0 rounded-pill px-2 py-0.5 text-xs font-medium ${config.bg} ${config.text}`}>
                      {config.label}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-3">
                    <span className="text-lg font-bold text-champagne-600">
                      {refundRequest ? formatCurrency(refundRequest.refundAmount) : '¥0'}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-3 text-xs text-champagne-400">
                    <span className="truncate max-w-[120px]">{refundRequest?.reason || '-'}</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {refundRequest ? getTimeAgo(refundRequest.createdAt) : '-'}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-champagne-300 shrink-0" />
              </div>
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes pulse-subtle {
          0%, 100% { box-shadow: 0 2px 12px rgba(201, 169, 110, 0.08); }
          50% { box-shadow: 0 2px 20px rgba(201, 169, 110, 0.2); }
        }
      `}</style>
    </div>
  );
}
