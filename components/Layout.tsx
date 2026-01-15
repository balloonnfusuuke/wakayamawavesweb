
import React from 'react';
import { User, UserRole } from '../types';
import { useTranslation } from '../i18n';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onNavigate: (view: string) => void;
  currentView: string;
  onLogout: () => void;
  onLogin: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onNavigate, currentView, onLogout, onLogin }) => {
  const { t, language, setLanguage } = useTranslation();
  const isAdmin = user?.role === UserRole.ADMIN;

  const NavItem = ({ view, label, icon, mobileOnly = false }: { view: string, label: string, icon: string, mobileOnly?: boolean }) => (
    <button
      onClick={() => onNavigate(view)}
      className={`
        flex items-center gap-2 px-3 py-2 rounded-lg font-medium transition-colors
        ${mobileOnly ? 'flex-col text-[10px] sm:text-[10px] md:hidden w-full gap-1' : 'hidden md:flex text-sm'}
        ${currentView === view 
          ? (mobileOnly ? 'text-wave-600' : 'bg-wave-700 text-white') 
          : (mobileOnly ? 'text-gray-400 hover:text-wave-500' : 'text-gray-300 hover:bg-wave-700/50 hover:text-white')
        }
      `}
    >
      <span className={mobileOnly ? "text-xl" : "text-lg"}>{icon}</span>
      <span>{label}</span>
    </button>
  );

  const toggleLanguage = () => {
    setLanguage(language === 'ja' ? 'en' : 'ja');
  };

  const navItems = isAdmin ? [
    { view: 'admin-dashboard', label: t('nav.admin.dashboard'), icon: '📊' },
    { view: 'admin-events', label: t('nav.admin.qr'), icon: '📷' },
    { view: 'admin-content', label: t('nav.admin.content'), icon: '✏️' },
    { view: 'admin-stats', label: t('nav.admin.stats'), icon: '📈' },
    { view: 'admin-redemptions', label: t('nav.admin.requests'), icon: '✅' },
  ] : [
    { view: 'fan-dashboard', label: t('nav.home'), icon: '🏠' },
    { view: 'players', label: t('nav.players'), icon: '🧢' },
    { view: 'team-info', label: t('nav.info'), icon: '📰' },
    { view: 'fan-earn', label: t('nav.earn'), icon: '🙌' },
    { view: 'academy', label: t('nav.academy'), icon: '⚾️' },
    { view: 'fan-rewards', label: t('nav.rewards'), icon: '🎁' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col w-full font-sans text-gray-900">
      {/* Top Bar - Responsive Header */}
      <header className="bg-wave-800 text-white shadow-md sticky top-0 z-50 border-b border-wave-600">
        <div className="max-w-7xl mx-auto w-full px-4 h-16 flex justify-between items-center">
            <div className="flex items-center gap-6">
                <h1 
                  className="text-xl font-bold flex items-center gap-2 tracking-wider cursor-pointer hover:opacity-80 transition-opacity" 
                  onClick={() => onNavigate(isAdmin ? 'admin-dashboard' : 'fan-dashboard')}
                >
                    <span className="text-2xl">🌊</span> 
                    <span className="hidden sm:inline">{t('app.title')}</span>
                    <span className="sm:hidden">Waves</span>
                </h1>
                
                {/* Desktop Nav */}
                <nav className="hidden md:flex items-center gap-1">
                    {navItems.map(item => (
                        <NavItem key={item.view} {...item} />
                    ))}
                </nav>
            </div>

            <div className="flex items-center gap-3">
                {user && (
                    <span className="text-sm bg-wave-600 text-white px-3 py-1 rounded-full font-bold shadow-sm whitespace-nowrap min-w-[60px] text-center">{user.points} pt</span>
                )}
                <button onClick={toggleLanguage} className="bg-wave-700 hover:bg-wave-600 text-white text-xs px-2 py-1 rounded border border-wave-500 font-bold transition-colors">
                    {language === 'ja' ? 'EN' : 'JP'}
                </button>
                {user ? (
                    <button onClick={onLogout} className="text-xs text-gray-300 hover:text-white transition-colors ml-2 border border-gray-600 px-3 py-1 rounded">{t('nav.logout')}</button>
                ) : (
                    <button onClick={onLogin} className="text-xs bg-yellow-500 text-black font-bold ml-2 px-4 py-2 rounded shadow-lg hover:bg-yellow-400 animate-pulse">
                        {t('auth.login')}
                    </button>
                )}
            </div>
        </div>
      </header>

      {/* Main Content - Full width with max constraint */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 pb-24 md:pb-8">
        {children}
      </main>

      {/* Mobile Bottom Navigation - Hidden on Desktop */}
      <nav className="md:hidden bg-white border-t border-gray-200 fixed bottom-0 w-full z-40 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <div className="flex justify-around items-center h-16 max-w-md mx-auto overflow-x-auto no-scrollbar">
          {navItems.map(item => (
              <NavItem key={item.view} {...item} mobileOnly={true} />
          ))}
        </div>
      </nav>
    </div>
  );
};

export default Layout;
