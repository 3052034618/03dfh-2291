import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Lock, Eye, EyeOff, ChevronRight } from 'lucide-react';
import { useStore } from '@/store/useStore';

export default function Login() {
  const [employeeNo, setEmployeeNo] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useStore(s => s.login);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!employeeNo.trim()) {
      setError('请输入工号');
      return;
    }
    if (!password.trim()) {
      setError('请输入密码');
      return;
    }

    setLoading(true);
    await new Promise(r => setTimeout(r, 600));

    const success = login(employeeNo.trim(), password);
    if (success) {
      navigate('/');
    } else {
      setError('工号或密码错误');
    }
    setLoading(false);
  };

  const quickLogin = (no: string) => {
    setEmployeeNo(no);
    setPassword('123456');
  };

  return (
    <div className="min-h-screen bg-champagne-50 flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-champagne-400 to-champagne-600 flex items-center justify-center shadow-gold">
            <span className="text-white text-3xl font-serif font-bold">退</span>
          </div>
          <h1 className="text-2xl font-serif font-bold text-champagne-800 tracking-wide">退项助手</h1>
          <p className="text-sm text-champagne-500 mt-1">医美退款退项管理平台</p>
        </div>

        <div className="bg-white rounded-2xl shadow-card p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">工号</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-champagne-400" />
                <input
                  type="text"
                  value={employeeNo}
                  onChange={e => setEmployeeNo(e.target.value)}
                  placeholder="请输入工号"
                  className="w-full pl-11 pr-4 py-3 bg-champagne-50 border border-champagne-200 rounded-xl text-gray-800 placeholder:text-champagne-300 focus:outline-none focus:ring-2 focus:ring-champagne-400 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">密码</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-champagne-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="w-full pl-11 pr-11 py-3 bg-champagne-50 border border-champagne-200 rounded-xl text-gray-800 placeholder:text-champagne-300 focus:outline-none focus:ring-2 focus:ring-champagne-400 focus:border-transparent transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-champagne-400 hover:text-champagne-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-coral-500 text-center">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-champagne-500 to-champagne-600 text-white font-medium rounded-xl shadow-gold hover:from-champagne-600 hover:to-champagne-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>登录 <ChevronRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-champagne-100">
            <p className="text-xs text-gray-400 text-center mb-3">快捷登录（演示账号）</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { no: 'C001', label: '咨询师' },
                { no: 'S001', label: '主管' },
                { no: 'F001', label: '财务' },
              ].map(item => (
                <button
                  key={item.no}
                  type="button"
                  onClick={() => quickLogin(item.no)}
                  className="py-2 text-xs rounded-lg border border-champagne-200 text-champagne-600 hover:bg-champagne-50 transition-colors"
                >
                  <span className="font-medium">{item.no}</span>
                  <br />
                  <span className="text-champagne-400">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-champagne-400 mt-8">v1.0.0 · 医美退款退项助手</p>
      </div>
    </div>
  );
}
