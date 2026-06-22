import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { useNavigate } from 'react-router-dom';
import { QrCode, Search, Calculator, ClipboardCheck, Bell, ChevronRight, Clock } from 'lucide-react';
import { formatCurrency, formatDate } from '@/utils/calculator';
import ScanModal from '@/components/ScanModal';
import type { RefundRequest } from '@/types';

const roleLabels: Record<string, string> = {
  consultant: '咨询师',
  supervisor: '主管',
  finance: '财务',
};

function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

function isToday(dateStr: string): boolean {
  const d = new Date(dateStr);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
}

function isThisMonth(dateStr: string): boolean {
  const d = new Date(dateStr);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

function getStatusLabel(status: RefundRequest['status']): string {
  const map: Record<RefundRequest['status'], string> = {
    draft: '草稿',
    pending_approval: '待审批',
    approved: '已通过',
    rejected: '已驳回',
    processing: '处理中',
    completed: '已完成',
  };
  return map[status];
}

function getStatusColor(status: RefundRequest['status']): string {
  switch (status) {
    case 'pending_approval':
      return 'bg-coral-50 text-coral-500';
    case 'approved':
    case 'completed':
      return 'bg-mint-50 text-mint-500';
    case 'rejected':
      return 'bg-coral-50 text-coral-400';
    default:
      return 'bg-champagne-50 text-champagne-600';
  }
}

export default function Home() {
  const navigate = useNavigate();
  const [scanOpen, setScanOpen] = useState(false);
  const currentUser = useStore(s => s.currentUser);
  const refundRequests = useStore(s => s.refundRequests);
  const approvals = useStore(s => s.approvals);

  const todayRefundCount = refundRequests.filter(r => isToday(r.createdAt)).length;
  const pendingApprovalCount = approvals.filter(a => a.result === 'pending').length;
  const monthlyRefundTotal = refundRequests
    .filter(r => isThisMonth(r.createdAt))
    .reduce((sum, r) => sum + r.refundAmount, 0);
  const recentRequests = [...refundRequests]
    .filter(r => !r.isScriptOnly)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-champagne-50 pb-8">
      <div className="bg-gradient-to-br from-champagne-500 via-champagne-400 to-champagne-600 px-5 pt-12 pb-16 rounded-b-3xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-2xl text-white">
              你好，{currentUser?.name || '用户'}
            </h1>
            <div className="mt-2 flex items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-white/20 px-3 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
                {roleLabels[currentUser?.role || 'consultant']}
              </span>
              <span className="text-xs text-white/70">{getTodayStr()}</span>
            </div>
          </div>
          <div className="h-10 w-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <span className="text-white font-serif text-sm">
              {currentUser?.name?.charAt(0) || '?'}
            </span>
          </div>
        </div>
      </div>

      <div className="px-5 -mt-10">
        <button
          onClick={() => setScanOpen(true)}
          className="w-full flex flex-col items-center justify-center gap-3 rounded-2xl bg-gradient-to-br from-champagne-500 to-champagne-700 py-8 shadow-gold transition-all duration-300 active:scale-[0.98] hover:shadow-card-hover"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
            <QrCode className="h-8 w-8 text-white" strokeWidth={1.5} />
          </div>
          <span className="font-serif text-lg text-white">扫码查询客户</span>
          <span className="text-xs text-white/60">扫描客户二维码快速查询订单信息</span>
        </button>
      </div>

      <div className="mt-5 px-5">
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          <div className="min-w-[140px] flex-shrink-0 rounded-2xl bg-white p-4 shadow-card transition-shadow duration-300 hover:shadow-card-hover">
            <p className="text-xs text-gray-400">今日退项</p>
            <p className="mt-2 font-serif text-2xl text-champagne-600">{todayRefundCount}</p>
            <p className="mt-1 text-[10px] text-mint-400">↑ 今日新增</p>
          </div>
          <div className="min-w-[140px] flex-shrink-0 rounded-2xl bg-white p-4 shadow-card transition-shadow duration-300 hover:shadow-card-hover">
            <p className="text-xs text-gray-400">待审批</p>
            <p className="mt-2 font-serif text-2xl text-coral-400">{pendingApprovalCount}</p>
            <p className="mt-1 text-[10px] text-coral-400">需尽快处理</p>
          </div>
          <div className="min-w-[160px] flex-shrink-0 rounded-2xl bg-white p-4 shadow-card transition-shadow duration-300 hover:shadow-card-hover">
            <p className="text-xs text-gray-400">本月退款总额</p>
            <p className="mt-2 font-serif text-xl text-champagne-600">{formatCurrency(monthlyRefundTotal)}</p>
            <p className="mt-1 text-[10px] text-mint-400">本月累计</p>
          </div>
        </div>
      </div>

      <div className="mt-6 px-5">
        <h2 className="font-serif text-base text-gray-700">快捷操作</h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {[
            { icon: Search, label: '客户查询', path: '/customer/search', gradient: 'from-champagne-50 to-champagne-100', iconBg: 'bg-champagne-500', iconColor: 'text-white' },
            { icon: Calculator, label: '退项试算', path: '/customer/search', gradient: 'from-mint-50 to-mint-100', iconBg: 'bg-mint-400', iconColor: 'text-white' },
            { icon: ClipboardCheck, label: '审批管理', path: '/approval', gradient: 'from-coral-50 to-coral-100', iconBg: 'bg-coral-400', iconColor: 'text-white' },
            { icon: Bell, label: '进度查询', path: '/progress', gradient: 'from-rose-50 to-rose-100', iconBg: 'bg-champagne-600', iconColor: 'text-white' },
          ].map(item => (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center gap-2 rounded-2xl bg-gradient-to-br ${item.gradient} p-5 shadow-card transition-all duration-300 hover:shadow-card-hover active:scale-[0.97]`}
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.iconBg}`}>
                <item.icon className={`h-5 w-5 ${item.iconColor}`} strokeWidth={1.8} />
              </div>
              <span className="text-sm font-medium text-gray-700">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 px-5">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-base text-gray-700">最近退项申请</h2>
          <button className="flex items-center text-xs text-champagne-500 transition-colors duration-200 hover:text-champagne-700">
            查看全部
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-3 flex flex-col gap-3">
          {recentRequests.length === 0 && (
            <div className="rounded-2xl bg-white p-6 text-center text-sm text-gray-300 shadow-card">
              暂无退项申请
            </div>
          )}
          {recentRequests.map(req => (
            <div
              key={req.id}
              className="rounded-2xl bg-white p-4 shadow-card transition-shadow duration-300 hover:shadow-card-hover"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-medium ${getStatusColor(req.status)}`}>
                    {getStatusLabel(req.status)}
                  </span>
                  <span className="text-sm font-medium text-gray-700">{req.reason}</span>
                </div>
                <span className="font-serif text-sm text-champagne-600">{formatCurrency(req.refundAmount)}</span>
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-400">
                <Clock className="h-3 w-3" />
                <span>{formatDate(req.createdAt)}</span>
                <span className="mx-1">·</span>
                <span>退{req.refundItems.length}项</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <ScanModal isOpen={scanOpen} onClose={() => setScanOpen(false)} />
    </div>
  );
}
