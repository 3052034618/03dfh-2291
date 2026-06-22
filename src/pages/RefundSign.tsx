import { useStore } from '@/store/useStore'
import { useNavigate, useParams } from 'react-router-dom'
import { RotateCcw, Camera, Check, AlertCircle, X } from 'lucide-react'
import SignatureCanvas from 'react-signature-canvas'
import { formatCurrency } from '@/utils/calculator'
import { useRef, useState, useEffect } from 'react'

export default function RefundSign() {
  const { refundId } = useParams<{ refundId: string }>()
  const navigate = useNavigate()
  const { refundRequests, getCustomerById, updateRefundRequest, submitForApproval } = useStore()
  const sigCanvas = useRef<SignatureCanvas>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isSigned, setIsSigned] = useState(false)
  const [photos, setPhotos] = useState<string[]>([])
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null)

  const refund = refundRequests.find(r => r.id === refundId)

  useEffect(() => {
    if (refund && refund.photos && refund.photos.length > 0) {
      setPhotos(refund.photos)
    }
  }, [refund?.id])

  if (!refund) {
    return (
      <div className="flex items-center justify-center h-screen text-gray-400">
        未找到退款申请
      </div>
    )
  }

  const customer = getCustomerById(refund.customerId)

  const handleClear = () => {
    sigCanvas.current?.clear()
    setIsSigned(false)
  }

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    const remaining = 4 - photos.length
    const toRead = Array.from(files).slice(0, remaining)
    toRead.forEach(file => {
      const reader = new FileReader()
      reader.onload = () => {
        setPhotos(prev => [...prev, reader.result as string].slice(0, 4))
      }
      reader.readAsDataURL(file)
    })
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleRemovePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = () => {
    const signatureDataUrl = sigCanvas.current?.toDataURL() || ''
    updateRefundRequest(refund.id, {
      signatureDataUrl,
      photos,
    })
    submitForApproval(refund.id)
    navigate('/progress')
  }

  return (
    <div className="min-h-screen bg-champagne-50 pb-28">
      <div className="bg-gradient-to-b from-champagne-100 to-champagne-50 px-4 pt-6 pb-4">
        <h1 className="text-lg font-semibold text-champagne-800 mb-4">客户确认</h1>

        <div className="bg-white shadow-card rounded-2xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">客户姓名</span>
            <span className="font-medium text-gray-800">{customer?.name || '未知'}</span>
          </div>

          <div className="text-center py-2">
            <span className="text-sm text-gray-500">退款金额</span>
            <div className="text-3xl font-bold text-champagne-600 mt-1">
              {formatCurrency(refund.refundAmount)}
            </div>
          </div>

          {refund.refundItems.length > 0 && (
            <div className="border-t border-champagne-100 pt-3">
              <p className="text-xs text-gray-400 mb-2">退项明细</p>
              {refund.refundItems.map((item, i) => (
                <div key={i} className="flex items-center justify-between py-1.5">
                  <span className="text-sm text-gray-700">{item.itemName}</span>
                  <span className="text-sm text-gray-500">×{item.refundSessions}次</span>
                  <span className="text-sm font-medium text-coral-400">-{formatCurrency(item.refundAmount)}</span>
                </div>
              ))}
            </div>
          )}

          {refund.deductionDetails && refund.deductionDetails.length > 0 && (
            <div className="border-t border-champagne-100 pt-3">
              <p className="text-xs text-coral-500 mb-2 flex items-center gap-1">
                <AlertCircle size={12} />
                扣回明细
              </p>
              {refund.deductionDetails.map((d, i) => (
                <div key={i} className="bg-coral-50 rounded-xl px-3 py-2.5 mb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className={`inline-block w-1.5 h-1.5 rounded-full ${d.type === 'gift' ? 'bg-coral-400' : 'bg-champagne-400'}`} />
                      <span className="text-sm text-gray-700 font-medium">{d.itemName}</span>
                    </div>
                    <span className="text-sm font-medium text-coral-500">-{formatCurrency(d.deductionAmount)}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{d.basis}</p>
                </div>
              ))}
            </div>
          )}

          {refund.deductionAmount > 0 && (
            <div className="border-t border-champagne-100 pt-3 flex items-center justify-between">
              <span className="text-sm text-gray-500">扣款合计</span>
              <span className="text-sm font-medium text-coral-500">-{formatCurrency(refund.deductionAmount)}</span>
            </div>
          )}
        </div>
      </div>

      <div className="px-4 mt-6">
        <h2 className="text-sm font-medium text-champagne-700 mb-3">客户签名</h2>
        <div className="relative">
          <div className="bg-white border border-champagne-200 rounded-2xl overflow-hidden">
            {!isSigned && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                <span className="text-gray-300 text-sm">请客户在此签名</span>
              </div>
            )}
            <SignatureCanvas
              ref={sigCanvas}
              canvasProps={{ className: 'w-full h-40' }}
              onEnd={() => setIsSigned(true)}
            />
          </div>
          <div className="flex items-center justify-between mt-2">
            <button
              onClick={handleClear}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-coral-400 transition-colors"
            >
              <RotateCcw size={14} />
              清除签名
            </button>
            {isSigned && (
              <div className="flex items-center gap-1 text-mint-400 text-xs">
                <Check size={14} />
                已签名
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 mt-6">
        <h2 className="text-sm font-medium text-champagne-700 mb-3">拍照上传<span className="text-xs text-gray-400 ml-2">（最多4张，点击可预览）</span></h2>
        <div className="grid grid-cols-4 gap-2">
          {photos.map((photo, index) => (
            <div
              key={index}
              className="aspect-square rounded-xl bg-champagne-100 border border-champagne-200 relative overflow-hidden group"
            >
              <img
                src={photo}
                alt={`现场照片${index + 1}`}
                className="w-full h-full object-cover cursor-pointer"
                onClick={() => setPreviewPhoto(photo)}
              />
              <button
                onClick={() => handleRemovePhoto(index)}
                className="absolute top-1 right-1 w-5 h-5 bg-coral-400 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
              >
                <X size={12} />
              </button>
            </div>
          ))}
          {photos.length < 4 && (
            <label className="aspect-square rounded-xl border-2 border-dashed border-champagne-200 flex flex-col items-center justify-center gap-1 text-champagne-400 hover:border-champagne-400 hover:text-champagne-600 transition-colors cursor-pointer">
              <Camera size={20} />
              <span className="text-xs">拍照/上传</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handlePhotoSelect}
              />
            </label>
          )}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-t border-champagne-100 px-4 py-4">
        <button
          onClick={handleSubmit}
          disabled={!isSigned}
          className={`w-full py-3.5 rounded-2xl text-white font-semibold text-base transition-all ${
            isSigned
              ? 'bg-gradient-to-r from-champagne-500 to-champagne-600 shadow-gold active:scale-[0.98]'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          确认提交
        </button>
      </div>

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
  )
}
