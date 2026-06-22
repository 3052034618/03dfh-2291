import { useStore } from '@/store/useStore'
import { ChevronDown, ChevronUp, Clock, Circle, CheckCircle2, ArrowRight, AlertCircle, MessageSquare, Camera, X, Image as ImageIcon } from 'lucide-react'
import { formatCurrency, formatDate } from '@/utils/calculator'
import { useRef, useState } from 'react'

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
  const [financeRemark, setFinanceRemark] = useState('')
  const [showRemarkInput, setShowRemarkInput] = useState<string | null>(null)
  const [voucherPreview, setVoucherPreview] = useState<string>('')
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id))
    setShowRemarkInput(null)
    setFinanceRemark('')
    setVoucherPreview('')
  }

  const handleVoucherSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setVoucherPreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const clearVoucherPreview = () => {
    setVoucherPreview('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleAdvance = (refundId: string) => {
    advanceProgress(refundId, financeRemark, voucherPreview || undefined)
    setProcessingId(null)
    setShowRemarkInput(null)
    setFinanceRemark('')
    setVoucherPreview('')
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
                财务账号可点击<span className="font-semibold">推进</span>按钮更新处理状态，可填写备注并上传凭证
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
                                    setShowRemarkInput(showRemarkInput === node.id ? null : node.id)
                                    setFinanceRemark('')
                                    setVoucherPreview('')
                                  }}
                                  className="flex items-center gap-1 px-2 py-1 bg-champagne-500 text-white text-xs rounded-full active:bg-champagne-600 transition-colors"
                                >
                                  推进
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
                          {node.financeRemark && (
                            <div className="mt-1.5 flex items-start gap-1.5 bg-champagne-50 rounded-lg px-2.5 py-1.5">
                              <MessageSquare className="w-3 h-3 text-champagne-500 mt-0.5 shrink-0" />
                              <p className="text-xs text-champagne-700 leading-relaxed">{node.financeRemark}</p>
                            </div>
                          )}
                          {node.voucherImage && (
                            <div className="mt-1.5 flex items-start gap-1.5 bg-mint-50 rounded-lg px-2.5 py-1.5">
                              <ImageIcon className="w-3 h-3 text-mint-500 mt-0.5 shrink-0" />
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setPreviewImage(node.voucherImage || null)
                                }}
                                className="text-xs text-mint-700 underline hover:text-mint-600 transition-colors flex items-center gap-1"
                              >
                                查看凭证图片
                              </button>
                            </div>
                          )}
                          {showRemarkInput === node.id && isFinance && node.status === 'current' && (
                            <div className="mt-2 space-y-2">
                              <textarea
                                value={financeRemark}
                                onChange={e => setFinanceRemark(e.target.value)}
                                placeholder="填写处理备注（如：已核实退款金额、凭证编号等）"
                                rows={2}
                                className="w-full rounded-xl border border-champagne-200 bg-white px-3 py-2 text-sm text-champagne-800 placeholder:text-champagne-300 focus:outline-none focus:border-champagne-400 resize-none"
                              />
                              <div>
                                <p className="text-xs text-champagne-500 mb-1.5">上传凭证图片（可选）</p>
                                {voucherPreview ? (
                                  <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-champagne-200">
                                    <img src={voucherPreview} alt="凭证预览" className="w-full h-full object-cover" />
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        clearVoucherPreview()
                                      }}
                                      className="absolute top-1 right-1 w-5 h-5 bg-coral-400 text-white rounded-full flex items-center justify-center text-xs"
                                    >
                                      <X size={12} />
                                    </button>
                                  </div>
                                ) : (
                                  <label className="w-24 h-24 rounded-xl border-2 border-dashed border-champagne-200 flex flex-col items-center justify-center gap-1 text-champagne-400 hover:border-champagne-400 hover:text-champagne-600 transition-colors cursor-pointer">
                                    <Camera size={18} />
                                    <span className="text-xs">上传凭证</span>
                                    <input
                                      ref={fileInputRef}
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={handleVoucherSelect}
                                    />
                                  </label>
                                )}
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setShowRemarkInput(null)
                                    setFinanceRemark('')
                                    setVoucherPreview('')
                                  }}
                                  className="flex-1 py-2 rounded-xl border border-champagne-200 text-champagne-600 text-xs font-medium active:bg-champagne-50 transition-colors"
                                >
                                  取消
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setProcessingId(refund.id)
                                    handleAdvance(refund.id)
                                  }}
                                  disabled={processingId === refund.id}
                                  className="flex-1 py-2 rounded-xl bg-champagne-500 text-white text-xs font-medium active:bg-champagne-600 transition-colors disabled:opacity-50"
                                >
                                  {processingId === refund.id ? '处理中...' : '确认推进'}
                                </button>
                              </div>
                            </div>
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

      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 animate-fade-in p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-full max-h-full">
            <img src={previewImage} alt="凭证" className="max-w-full max-h-[80vh] rounded-2xl" />
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute top-2 right-2 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
