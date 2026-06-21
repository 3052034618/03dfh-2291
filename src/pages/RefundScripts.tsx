import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Copy, Check } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { mockScripts } from '@/data/mockData';
import { formatCurrency } from '@/utils/calculator';

type Category = '全部' | '标准' | '过敏' | '换项目';

const categoryColors: Record<string, { bg: string; text: string; border: string }> = {
  '标准': { bg: 'bg-champagne-50', text: 'text-champagne-700', border: 'border-champagne-200' },
  '过敏': { bg: 'bg-coral-50', text: 'text-coral-500', border: 'border-coral-200' },
  '换项目': { bg: 'bg-mint-50', text: 'text-mint-500', border: 'border-mint-200' },
};

function getReasonCategory(reason: string): string {
  if (reason.includes('过敏')) return '过敏';
  if (reason.includes('换项目') || reason.includes('转项')) return '换项目';
  return '标准';
}

export default function RefundScripts() {
  const { refundId } = useParams<{ refundId: string }>();
  const refundRequest = useStore(s => s.refundRequests.find(r => r.id === refundId));
  const [activeCategory, setActiveCategory] = useState<Category>('全部');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredScripts = mockScripts.filter(script => {
    if (activeCategory === '全部') return true;
    return script.category === activeCategory;
  });

  const handleCopy = async (id: string, content: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const categories: Category[] = ['全部', '标准', '过敏', '换项目'];

  return (
    <div className="min-h-screen bg-champagne-50 pb-6">
      <div className="bg-white px-4 pt-12 pb-4 shadow-card">
        <h1 className="text-xl font-semibold text-champagne-800">沟通话术</h1>
        {refundRequest && (
          <p className="mt-1 text-sm text-champagne-600">退款单 {refundRequest.id}</p>
        )}
      </div>

      <div className="px-4 pt-4">
        <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-hide">
          {categories.map(cat => {
            const isActive = activeCategory === cat;
            const catColor = cat === '全部' ? null : categoryColors[cat];
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 rounded-pill px-4 py-1.5 text-sm font-medium transition-all ${
                  isActive
                    ? cat === '全部'
                      ? 'bg-champagne-500 text-white shadow-gold'
                      : `${catColor!.bg} ${catColor!.text} border ${catColor!.border}`
                    : 'bg-white text-champagne-600 border border-champagne-200'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="space-y-3 mt-3">
          {filteredScripts.map(script => {
            const colors = categoryColors[script.category] || categoryColors['标准'];
            return (
              <div
                key={script.id}
                className="rounded-2xl bg-white p-4 shadow-card border border-champagne-100"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`inline-block rounded-pill px-2.5 py-0.5 text-xs font-medium ${colors.bg} ${colors.text}`}>
                      {script.category}
                    </span>
                    <span className="text-xs text-champagne-500">{script.reason}</span>
                  </div>
                  <button
                    onClick={() => handleCopy(script.id, script.content)}
                    className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-champagne-500 hover:bg-champagne-50 transition-colors"
                  >
                    {copiedId === script.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-mint-500" />
                        <span className="text-mint-500">已复制</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>复制</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-sm leading-relaxed text-champagne-800">{script.content}</p>
              </div>
            );
          })}
        </div>
      </div>

      {refundRequest?.transferSuggestion && refundRequest.transferSuggestion.length > 0 && (
        <div className="px-4 mt-6">
          <h2 className="text-base font-semibold text-champagne-800 mb-3">转项建议</h2>
          <div className="space-y-3">
            {refundRequest.transferSuggestion.map((suggestion, index) => {
              const isSupplement = suggestion.supplementAmount > 0;
              return (
                <div
                  key={index}
                  className="rounded-2xl bg-white p-4 shadow-card border border-champagne-100"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-champagne-800">{suggestion.targetItemName}</p>
                      <p className="text-xs text-champagne-500 mt-0.5">项目价格 {formatCurrency(suggestion.targetPrice)}</p>
                    </div>
                    <span className={`rounded-pill px-3 py-1 text-sm font-semibold ${
                      isSupplement
                        ? 'bg-coral-50 text-coral-500'
                        : 'bg-mint-50 text-mint-500'
                    }`}>
                      {isSupplement ? `补差价 ${formatCurrency(suggestion.supplementAmount)}` : `余额 ${formatCurrency(Math.abs(suggestion.supplementAmount))}`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
