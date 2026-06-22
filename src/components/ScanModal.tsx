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
  const [navigated, setNavigated] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setScanning(true);
      setResult(null);
      setNavigated(false);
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
          const finalResult = { type: scanResult.type, id: scanResult.id, name };
          setResult(finalResult);
          setScanning(false);

          setTimeout(() => {
            if (finalResult.type === 'customer') {
              navigate(`/customer/${finalResult.id}`);
            } else {
              navigate(`/order/${finalResult.id}`);
            }
            onClose();
          }, 600);
        } else {
          setScanning(false);
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isOpen, simulateScanQr, getOrderById, navigate, onClose]);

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
              <div className="flex flex-col items-center gap-3 animate-fade-in">
                <div className="w-16 h-16 rounded-full bg-mint-100 flex items-center justify-center">
                  <CheckCircle2 className="w-10 h-10 text-mint-500" />
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-500">识别成功</p>
                  <p className="text-base font-semibold text-champagne-800 mt-1">{result.name}</p>
                  <p className="text-xs text-mint-500 mt-0.5">
                    正在跳转至{result.type === 'customer' ? '客户卡片' : '订单详情'}...
                  </p>
                </div>
              </div>
            )}
          </div>

          {scanning && (
            <p className="text-center text-sm text-champagne-500 mt-4">正在扫描二维码...</p>
          )}

          {!scanning && !result && (
            <p className="text-center text-sm text-coral-500 mt-4">未识别到有效二维码</p>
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
