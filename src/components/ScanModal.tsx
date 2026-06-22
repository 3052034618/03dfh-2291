import { useState, useEffect } from 'react';
import { X, QrCode, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';

interface ScanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ScanModal({ isOpen, onClose }: ScanModalProps) {
  const navigate = useNavigate();
  const simulateScanQr = useStore(s => s.simulateScanQr);
  const getOrderById = useStore(s => s.getOrderById);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<{ type: string; id: string; name: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setScanning(true);
      setResult(null);
      const timer = setTimeout(() => {
        const scanResult = simulateScanQr();
        if (scanResult) {
          let name = '';
          if (scanResult.type === 'order') {
            const order = getOrderById(scanResult.id);
            name = order?.orderNo || '未知订单';
          } else {
            name = '客户卡片';
          }
          setResult({ type: scanResult.type, id: scanResult.id, name });
        }
        setScanning(false);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isOpen, simulateScanQr, getOrderById]);

  const handleConfirm = () => {
    if (!result) return;
    if (result.type === 'customer') {
      navigate(`/customer/${result.id}`);
    } else {
      navigate(`/refund/calculate/${result.id}`);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-[320px] bg-white rounded-3xl overflow-hidden shadow-gold">
        <div className="relative p-5">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <h2 className="text-lg font-serif font-bold text-champagne-800 text-center mb-4">扫码识别</h2>

          <div className="relative w-full aspect-square bg-champagne-50 rounded-2xl flex items-center justify-center overflow-hidden">
            {scanning && (
              <>
                <div className="w-40 h-40 border-2 border-champagne-300 rounded-lg flex items-center justify-center">
                  <QrCode className="w-24 h-24 text-champagne-400" />
                </div>
                <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-champagne-500 to-transparent animate-[scan_1.5s_ease-in-out_infinite]" style={{ animation: 'scan 1.5s ease-in-out infinite' }} />
              </>
            )}

            {result && (
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-full bg-mint-100 flex items-center justify-center">
                  <CheckCircle2 className="w-10 h-10 text-mint-500" />
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-500">识别成功</p>
                  <p className="text-base font-semibold text-champagne-800 mt-1">{result.name}</p>
                  <p className="text-xs text-champagne-400 mt-0.5">
                    {result.type === 'customer' ? '客户卡片' : '订单'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {scanning && (
            <p className="text-center text-sm text-champagne-500 mt-4">正在扫描二维码...</p>
          )}

          {result && (
            <div className="mt-4 flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-champagne-200 text-champagne-600 text-sm font-medium active:bg-champagne-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleConfirm}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-champagne-500 to-champagne-600 text-white text-sm font-medium shadow-gold active:scale-[0.98] transition-all"
              >
                {result.type === 'customer' ? '查看客户' : '查看订单'}
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes scan {
          0% { top: 0; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
}
