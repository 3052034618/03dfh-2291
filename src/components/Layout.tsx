import { useState, useRef, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Home, Users, ClipboardCheck, Bell, LogOut, ChevronDown } from 'lucide-react';
import { useStore } from '@/store/useStore';

const tabs = [
  { path: '/', label: '首页', icon: Home },
  { path: '/customer/search', label: '客户', icon: Users },
  { path: '/approval', label: '审批', icon: ClipboardCheck },
  { path: '/progress', label: '进度', icon: Bell },
] as const;

const roleLabels: Record<string, string> = {
  consultant: '咨询师',
  supervisor: '主管',
  finance: '财务',
};

export default function Layout() {
  const { currentUser, logout } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentTab = tabs.find(t => location.pathname === t.path || location.pathname.startsWith(t.path + '/')) ?? tabs[0];
  const pageTitle = currentTab.label;

  const handleLogout = () => {
    setShowMenu(false);
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-champagne-50">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-champagne-100 px-4 h-14 flex items-center justify-between shrink-0">
        <h1 className="text-lg font-serif font-bold text-champagne-800">{pageTitle}</h1>
        {currentUser && (
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-champagne-600 transition-colors"
            >
              <span className="w-7 h-7 rounded-full bg-champagne-100 text-champagne-600 flex items-center justify-center text-xs font-medium">
                {currentUser.name[0]}
              </span>
              <span className="hidden sm:inline">{currentUser.name}</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showMenu ? 'rotate-180' : ''}`} />
            </button>
            {showMenu && (
              <div className="absolute right-0 top-full mt-2 w-44 bg-white rounded-xl shadow-card border border-champagne-100 py-1 overflow-hidden">
                <div className="px-4 py-2.5 border-b border-champagne-100">
                  <p className="text-sm font-medium text-gray-800">{currentUser.name}</p>
                  <p className="text-xs text-gray-400">{currentUser.employeeNo} · {roleLabels[currentUser.role]}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-coral-500 hover:bg-coral-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  退出登录
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      <main className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-champagne-100">
        <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
          {tabs.map(tab => {
            const active = location.pathname === tab.path || location.pathname.startsWith(tab.path + '/');
            const Icon = tab.icon;
            return (
              <button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors ${
                  active ? 'text-champagne-500' : 'text-gray-400 hover:text-champagne-400'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.5 : 2} />
                <span className={`text-[10px] ${active ? 'font-semibold' : 'font-medium'}`}>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
