import { Search, Bell, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useNavigate } from 'react-router-dom';

export default function Header() {
  const { user } = useAuth();
  const { notifications } = useData();
  const navigate = useNavigate();

  if (!user) return null;

  const unreadNotifs = notifications.filter(n => n.userId === user.id && !n.isRead).length;
  const roleLabel = user.role === 'penjoki' ? 'Freelancer' : user.role === 'pencari_jasa' ? 'Client' : 'Admin';

  return (
    <header className="h-20 glass flex items-center justify-between px-8 sticky top-0 z-40">
      {/* Search */}
      <div className="relative flex-1 max-w-md">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
        <input
          type="text"
          placeholder="Cari job, kategori..."
          className="w-full pl-10 pr-4 py-2.5 bg-surface-100/50 border border-surface-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
        />
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4 ml-6">
        {/* Notifications */}
        <button onClick={() => navigate('/notifications')} className="relative p-2.5 text-surface-500 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-colors">
          <Bell size={20} />
          {unreadNotifs > 0 && (
            <span className="absolute 0 top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
          )}
        </button>

        {/* Messages */}
        <button onClick={() => navigate('/messages')} className="p-2.5 text-surface-500 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-colors">
          <MessageSquare size={20} />
        </button>

        <div className="w-px h-8 bg-surface-200 mx-2"></div>

        {/* User Profile - Display Only */}
        <div className="flex items-center gap-3 px-2 py-1 rounded-xl hover:bg-surface-100 cursor-pointer transition-colors">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-surface-800 leading-tight">{user.fullName}</p>
            <p className="text-xs text-surface-500">{roleLabel}</p>
          </div>
          <img src={user.avatar} alt={user.fullName} className="w-10 h-10 rounded-full border-2 border-primary-100 object-cover" />
        </div>
      </div>
    </header>
  );
}
