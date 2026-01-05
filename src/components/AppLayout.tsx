import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { Compass, MessageSquare, Lightbulb, User, Shield, Flame } from 'lucide-react';

export default function AppLayout() {
  const { profile } = useAuth();

  const navItems = [
    { to: '/app/feed', icon: Compass, label: 'Descubrir' },
    { to: '/app/matches', icon: MessageSquare, label: 'Matches' },
    ...(profile?.role === 'founder' ? [{ to: '/app/ideas', icon: Lightbulb, label: 'Ideas' }] : []),
    { to: '/app/profile', icon: User, label: 'Perfil' },
    ...(profile?.role === 'admin' ? [{ to: '/admin', icon: Shield, label: 'Admin' }] : []),
  ];

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col">
      {/* Desktop header with gradient */}
      <header className="hidden md:block bg-gradient-to-r from-primary-600 via-primary-500 to-primary-600 shadow-lg">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
              <Flame className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-white">CoFounder Match</h1>
          </div>
          <nav className="flex items-center gap-1 bg-white/10 backdrop-blur rounded-full p-1">
            {navItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `flex items-center gap-2 px-5 py-2.5 rounded-full transition-all duration-200 ${
                  isActive 
                    ? 'bg-white text-primary-600 shadow-md' 
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                <item.icon size={18} />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* Mobile header */}
      <header className="md:hidden bg-gradient-to-r from-primary-600 via-primary-500 to-primary-600 px-4 py-4 shadow-lg">
        <div className="flex items-center justify-center gap-2">
          <Flame className="w-6 h-6 text-white" />
          <h1 className="text-lg font-bold text-white">CoFounder Match</h1>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 pt-2 md:pt-4 pb-20 md:pb-0 overflow-hidden">
        <Outlet />
      </main>

      {/* Mobile bottom nav with glass effect */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-neutral-200/50 px-2 py-2 shadow-lg">
        <div className="flex justify-around max-w-md mx-auto">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `flex flex-col items-center px-4 py-2 rounded-2xl transition-all duration-200 ${
                isActive 
                  ? 'text-primary-500 bg-primary-50' 
                  : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              {({ isActive }) => (
                <>
                  <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                  <span className="text-xs mt-1 font-medium">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
