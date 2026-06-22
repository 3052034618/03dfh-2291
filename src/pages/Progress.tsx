import { useStore } from '@/store/useStore'
import { ChevronDown, ChevronUp, Clock, Circle, CheckCircle2, ArrowRight, AlertCircle } from 'lucide-react'
import { formatCurrency, formatDate } from '@/utils/calculator'
import { useState } from 'react'

const statusConfig: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  draft: { label: '草稿', bg: 'bg-gray-100', text: 'text-gray-500', dot: 'bg-gray-400' },
  pending_approval: { label: '待审批', bg: 'bg-champagne-50', text: 'text-champagne-600', dot: 'bg-champagne-500' },
  approved: { label: '已通过', bg: 'bg-mint-50', text: 'text-mint-500', dot: 'bg-mint-400' },
  rejected: { label: '已驳回', bg: 'bg-coral-50', text: 'text-coral-500', dot: 'bg-coral-400' },
  processing: { label: '处理中', bg: 'bg-blue-50', text: 'text-blue-500', dot: 'bg-blue-400' },
  completed: { label: '已完成', bg: 'bg-mint-50', text: 'text-mint-600', dot: 'bg-mint-400' },
}

export default function Progress() {
  const { refundRequests, getCustomerById, getRefundProgress, currentUser, advanceProgress } = useStore()
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [processingId, setProcessingId] = useState<string | null>(null)

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id))
  }

  const handleAdvance = async (refundId: string) => {
    setProcessingId(refundId)
    await new Promise(resolve => setTimeout(resolve, 500))
    advanceProgress(refundId)
    setProcessingId(null)
  }

  const isFinance = currentUser?.role === 'finance'

  const visibleRefunds = refundRequests.filter(r => !r.isScriptOnly).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )

  const getNodeIcon = (status: 'completed' | 'current' | 'pending') => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 size={18} className="text-mint-400" />
      case 'current':
        return (
          <span className="relative flex h-[18px] w-[18px]">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-champagne-400 opacity-50" />
            <Circle size={18} className="text-champagne-500 relative" />
          </span>
        )
      case 'pending':
        return <Circle size={18} className="text-gray-300" />
    }
  }

  const getNodeLineColor = (status: 'completed' | 'current' | 'pending') => {
    switch (status) {
      case 'completed':
        return 'bg-mint-300'
      case 'current':
        return 'bg-champagne-300'
      case 'pending':
        return 'bg-gray-200'
    }
  }

  return (
    <div className="min-h-screen bg-champagne-50">
      <div className="bg-gradient-to-b from-champagne-100 to-champagne-50 px-4 pt-6 pb-4">
        <h1 className="text-lg font-semibold text-champagne-800">退款进度</h1>
        <p className="text-xs text-champagne-500 mt-1">跟踪所有退款申请的处理状态</p>
      </div>

      <div className="px-4 space-y-3 pb-8">
        {isFinance && (
          <div className="bg-gradient-to-r from-champagne-100 to-rose-100 rounded-2xl p-4 shadow-card">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-champagne-600 flex-shrink-0" />
              <p className="text-sm text-champagne-700">
                财务账号可点击节点旁的<span className="font-semibold">推进按钮</span>更新处理状态
              </p>
            </div>
          </div>
        )}

        {visibleRefunds.map(refund => {
          const customer = getCustomerById(refund.customerId)
          const config = statusConfig[refund.status] || statusConfig.draft
          const isExpanded = expandedId === refund.id
          const progressNodes = getRefundProgress(refund.id)

          return (
            <div
              key={refund.id}
              className="bg-white shadow-card rounded-2xl overflow-hidden"
            >
              <button
                onClick={() => toggleExpand(refund.id)}
                className="w-full px-4 py-3.5 flex items-center gap-3"
              >
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-800 text-sm">
                      {customer?.name || '未知'}
                    </span>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-pill text-xs font-medium ${config.bg} ${config.text}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
                      {config.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-champagne-600 font-semibold text-lg">
                      {formatCurrency(refund.refundAmount)}
                    </span>
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Clock size={12} />
                      {formatDate(refund.createdAt)}
                    </span>
                  </div>
                </div>
                {isExpanded ? (
                  <ChevronUp size={18} className="text-champagne-400 flex-shrink-0" />
                ) : (
                  <ChevronDown size={18} className="text-champagne-400 flex-shrink-0" />
                )}
              </button>

              {isExpanded && progressNodes.length > 0 && (
                <div className="px-4 pb-4 pt-1 border-t border-champagne-50">
                  <div className="space-y-0">
                    {progressNodes.map((node, index) => (
                      <div key={node.id} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          {getNodeIcon(node.status)}
                          {index < progressNodes.length - 1 && (
                            <div className={`w-0.5 flex-1 min-h-[24px] my-1 ${getNodeLineColor(node.status)}`} />
                          )}
                        </div>
                        <div className="flex-1 pb-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-sm font-medium ${
                                  node.status === 'completed'
                                    ? 'text-mint-500'
                                    : node.status === 'current'
                                    ? 'text-champagne-700'
                                    : 'text-gray-400'
                                }`}
                              >
                                {node.nodeName}
                              </span>
                              {isFinance && node.status === 'current' && index >= 2 && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleAdvance(refund.id)
                                  }}
                                  disabled={processingId === refund.id}
                                  className="flex items-center gap-1 px-2 py-1 bg-champagne-500 text-white text-xs rounded-full active:bg-champagne-600 transition-colors disabled:opacity-50"
                                >
                                  {processingId === refund.id ? '处理中...' : '推进'}
                                  <ArrowRight size={12} />
                                </button>
                              )}
                            </div>
                            {node.timestamp && (
                              <span className="text-xs text-gray-400">
                                {formatDate(node.timestamp)}
                              </span>
                            )}
                          </div>
                          {node.remark && (
                            <p
                              className={`text-xs mt-0.5 ${
                                node.status === 'pending' ? 'text-gray-300' : 'text-gray-500'
                              }`}
                            >
                              {node.remark}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        })}

        {visibleRefunds.length === 0 && (
          <div className="text-center py-16 text-gray-400 text-sm">
            暂无退款申请
          </div>
        )}
      </div>
    </div>
  )
}
