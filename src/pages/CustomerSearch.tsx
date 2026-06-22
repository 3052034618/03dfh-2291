import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, QrCode } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { formatCurrency } from '@/utils/calculator';
import ScanModal from '@/components/ScanModal';
import type { Customer } from '@/types';

const levelConfig: Record<string, string> = {
  '钻石会员': 'bg-champagne-500 text-white',
  '金卡会员': 'bg-yellow-500 text-white',
  '银卡会员': 'bg-gray-400 text-white',
  '普通会员': 'bg-gray-300 text-gray-600',
};

function CustomerCard({ customer, onClick }: { customer: Customer; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className="bg-white shadow-card rounded-2xl p-4 flex items-center gap-4 active:bg-champagne-50 transition-colors cursor-pointer"
    >
      <div className="w-12 h-12 rounded-full bg-champagne-100 flex items-center justify-center text-champagne-700 font-serif text-xl font-bold shrink-0">
        {customer.name[0]}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-serif text-gray-900 text-base font-semibold truncate">
            {customer.name}
          </span>
          <span className={`text-xs px-2 py-0.5 rounded-full ${levelConfig[customer.level] || 'bg-gray-300 text-gray-600'}`}>
            {customer.level}
          </span>
        </div>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-sm text-gray-500">{customer.phone}</span>
          <span className="text-sm text-champagne-600">{formatCurrency(customer.points)}积分</span>
        </div>
      </div>
      <svg className="w-5 h-5 text-gray-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
      </svg>
    </div>
  );
}

export default function CustomerSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Customer[]>([]);
  const [searched, setSearched] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const { searchCustomers } = useStore();
  const navigate = useNavigate();

  const handleSearch = () => {
    if (!query.trim()) return;
    const found = searchCustomers(query.trim());
    setResults(found);
    setSearched(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  return (
    <div className="min-h-screen bg-champagne-50">
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md px-4 pt-3 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center bg-champagne-50 rounded-full px-4 py-2.5">
            <Search className="w-4 h-4 text-champagne-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入姓名或手机号搜索客户"
              className="flex-1 ml-2 bg-transparent text-sm text-gray-800 placeholder-champagne-300 outline-none"
            />
          </div>
          <button
            onClick={handleSearch}
            className="px-4 py-2.5 bg-champagne-500 text-white text-sm font-semibold rounded-full active:bg-champagne-600 transition-colors"
          >
            搜索
          </button>
          <button
            onClick={() => setScanOpen(true)}
            className="w-10 h-10 flex items-center justify-center text-champagne-500 active:bg-champagne-100 rounded-full transition-colors"
          >
            <QrCode className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="px-4 pt-4 pb-8 space-y-3">
        {results.map(customer => (
          <CustomerCard
            key={customer.id}
            customer={customer}
            onClick={() => navigate(`/customer/${customer.id}`)}
          />
        ))}

        {searched && results.length === 0 && (
          <div className="flex flex-col items-center justify-center pt-20 text-center">
            <div className="w-24 h-24 bg-champagne-100 rounded-full flex items-center justify-center mb-4">
              <Search className="w-10 h-10 text-champagne-300" />
            </div>
            <p className="text-gray-400 text-sm">未找到匹配的客户</p>
            <p className="text-gray-300 text-xs mt-1">请尝试其他姓名或手机号</p>
          </div>
        )}

        {!searched && (
          <div className="flex flex-col items-center justify-center pt-20 text-center">
            <div className="w-24 h-24 bg-champagne-100 rounded-full flex items-center justify-center mb-4">
              <Search className="w-10 h-10 text-champagne-300" />
            </div>
            <p className="text-gray-400 text-sm">输入客户姓名或手机号</p>
            <p className="text-gray-300 text-xs mt-1">快速查找客户信息与订单</p>
          </div>
        )}
      </div>
      <ScanModal isOpen={scanOpen} onClose={() => setScanOpen(false)} />
    </div>
  );
}
