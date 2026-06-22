import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { XCircle, CheckCircle, MessageSquare, Camera, AlertCircle, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { formatCurrency, formatDate } from '@/utils/calculator';

export default function ApprovalDetail() {
  const { approvalId } = useParams<{ approvalId: string }>();
  const navigate = useNavigate();
  const approval = useStore(s => s.approvals.find(a => a.id === approvalId));
  const refundRequest = useStore(s =>
    approval ? s.refundRequests.find(r => r.id === approval.refundRequestId) : undefined
  );
  const customer = useStore(s =>
    refundRequest ? s.getCustomerById(refundRequest.customerId) : undefined
  );
  const approveRefund = useStore(s => s.approveRefund);

  const [comment, setComment] = useState('');
  const [processing, setProcessing] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  if (!approval || !refundRequest) {
    return (
      <div className="min-h-screen bg-champagne-50 flex items-center justify-center">
        <p className="text-champagne-400">未找到审批记录</p>
      </div>
    );
  }

  const isPending = approval.result === 'pending';

  const handleAction = async (approved: boolean) => {
    setProcessing(true);
    approveRefund(refundRequest.id, approved, comment);
    navigate('/approval');
  };

  return (
    <div className="min-h-screen bg-champagne-50 pb-28">
      <div className="bg-white px-4 pt-12 pb-4 shadow-card">
        <h1 className="text-xl font-semibold text-champagne-800">审批详情</h1>
      </div>

      <div className="px-4 pt-4 space-y-4">
        <div className="rounded-2xl bg-white p-4 shadow-card border border-champagne-100">
          <h2 className="text-sm font-medium text-champagne-500 mb-3">客户信息</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-champagne-500">姓名</span>
              <span className="text-sm font-medium text-champagne-800">{customer?.name || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-champagne-500">手机号</span>
              <span className="text-sm font-medium text-champagne-800">{customer?.phone || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-champagne-500">会员等级</span>
              <span className="text-sm font-medium text-champagne-800">{customer?.level || '-'}</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-card border border-champagne-100">
          <h2 className="text-sm font-medium text-champagne-500 mb-3">退款项目</h2>
          {refundRequest.refundItems.length > 0 ? (
            <div className="space-y-3">
              {refundRequest.refundItems.map((item, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-champagne-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-champagne-800">{item.itemName}</p>
                    <p className="text-xs text-champagne-400 mt-0.5">退 {item.refundSessions} 次</p>
                  </div>
                  <span className="text-sm font-semibold text-champagne-700">
                    {formatCurrency(item.refundAmount)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between pt-2 border-t border-champagne-200">
                <span className="text-sm font-medium text-champagne-600">退款总额</span>
                <span className="text-base font-bold text-champagne-800">
                  {formatCurrency(refundRequest.refundAmount)}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-champagne-400">暂无退款项</p>
          )}
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-card border border-champagne-100">
          <h2 className="text-sm font-medium text-champagne-500 mb-3">扣费明细</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-champagne-500">优惠券扣回</span>
              <span className="text-sm text-coral-500">-{formatCurrency(refundRequest.couponDeduction)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-champagne-500">赠品扣回</span>
              <span className="text-sm text-coral-500">-{formatCurrency(refundRequest.giftDeduction)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-champagne-500">积分影响</span>
              <span className="text-sm text-coral-500">{refundRequest.pointsImpact} 分</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-champagne-200">
              <span className="text-sm font-medium text-champagne-600">扣费合计</span>
              <span className="text-sm font-semibold text-coral-500">
                -{formatCurrency(refundRequest.deductionAmount)}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-card border border-champagne-100">
          <h2 className="text-sm font-medium text-champagne-500 mb-3">退款原因</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-champagne-500">原因</span>
              <span className="text-sm font-medium text-champagne-800">{refundRequest.reason}</span>
            </div>
            <p className="text-sm text-champagne-700 leading-relaxed">{refundRequest.reasonDetail}</p>
            <div className="flex justify-between">
              <span className="text-sm text-champagne-500">提交时间</span>
              <span className="text-sm text-champagne-700">{formatDate(refundRequest.createdAt)}</span>
            </div>
          </div>
        </div>

        {refundRequest.signatureDataUrl && (
          <div className="rounded-2xl bg-white p-4 shadow-card border border-champagne-100">
            <h2 className="text-sm font-medium text-champagne-500 mb-3">客户签名确认</h2>
            <img
              src={refundRequest.signatureDataUrl}
              alt="客户签名"
              className="w-full max-h-32 object-contain rounded-xl bg-champagne-50 border border-champagne-100"
            />
          </div>
        )}

        {refundRequest.photos && refundRequest.photos.length > 0 && (
          <div className="rounded-2xl bg-white p-4 shadow-card border border-champagne-100">
            <h2 className="text-sm font-medium text-champagne-500 mb-3">现场照片</h2>
            <div className="grid grid-cols-3 gap-2">
              {refundRequest.photos.map((photo, i) => (
                <div key={i} className="aspect-square rounded-xl overflow-hidden border border-champagne-200">
                  <img
                    src={photo}
                    alt={`现场照片${i + 1}`}
                    className="w-full h-full object-cover cursor-pointer"
                    onClick={() => setPreviewPhoto(photo)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {refundRequest.deductionDetails && refundRequest.deductionDetails.length > 0 && (
          <div className="rounded-2xl bg-white p-4 shadow-card border border-champagne-100">
            <h2 className="text-sm font-medium text-champagne-500 mb-3 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4" />
              扣回依据
            </h2>
            <div className="space-y-2">
              {refundRequest.deductionDetails.map((d, i) => (
                <div key={i} className="bg-coral-50 rounded-xl px-3 py-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className={`inline-block w-1.5 h-1.5 rounded-full ${d.type === 'gift' ? 'bg-coral-400' : 'bg-champagne-400'}`} />
                      <span className="text-sm font-medium text-champagne-800">{d.itemName}</span>
                      <span className="text-xs text-champagne-400">×{d.refundSessions}次</span>
                    </div>
                    <span className="text-sm font-medium text-coral-500">-{formatCurrency(d.deductionAmount)}</span>
                  </div>
                  <p className="text-xs text-champagne-500 mt-1 leading-relaxed">{d.basis}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {approval.result !== 'pending' && approval.comment && (
          <div className="rounded-2xl bg-white p-4 shadow-card border border-champagne-100">
            <h2 className="text-sm font-medium text-champagne-500 mb-3">审批意见</h2>
            <p className="text-sm text-champagne-700">{approval.comment}</p>
            {approval.approvedAt && (
              <p className="text-xs text-champagne-400 mt-2">审批时间：{formatDate(approval.approvedAt)}</p>
            )}
          </div>
        )}
      </div>

      {isPending && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-champagne-100 px-4 pt-3 pb-6 shadow-gold">
          <div className="mb-3">
            <div className="flex items-center gap-1.5 mb-1.5">
              <MessageSquare className="w-4 h-4 text-champagne-500" />
              <span className="text-xs text-champagne-500">审批意见</span>
            </div>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="请输入审批意见（选填）"
              rows={2}
              className="w-full rounded-xl border border-champagne-200 bg-champagne-50 px-3 py-2 text-sm text-champagne-800 placeholder:text-champagne-300 focus:outline-none focus:border-champagne-400 resize-none"
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => handleAction(false)}
              disabled={processing}
              className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-coral-50 py-3 text-sm font-semibold text-coral-500 active:bg-coral-100 transition-colors disabled:opacity-50"
            >
              <XCircle className="w-5 h-5" />
              驳回
            </button>
            <button
              onClick={() => handleAction(true)}
              disabled={processing}
              className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-mint-50 py-3 text-sm font-semibold text-mint-500 active:bg-mint-100 transition-colors disabled:opacity-50"
            >
              <CheckCircle className="w-5 h-5" />
              通过
            </button>
          </div>
        </div>
      )}

      {previewPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 animate-fade-in p-4"
          onClick={() => setPreviewPhoto(null)}
        >
          <div className="relative max-w-full max-h-full">
            <img src={previewPhoto} alt="照片预览" className="max-w-full max-h-[80vh] rounded-2xl" />
            <button
              onClick={() => setPreviewPhoto(null)}
              className="absolute top-2 right-2 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
