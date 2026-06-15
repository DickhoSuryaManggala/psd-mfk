import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Briefcase, FileText, Bell, Image,
  Wallet, Star, MessageSquare, Settings, LogOut, Users, ClipboardList, Activity, AlertTriangle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const penjokiMenu = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/jobs', icon: Activity, label: 'Progres Job' },
  { to: '/revisions', icon: AlertTriangle, label: 'Revisi' },
  { to: '/proposals', icon: FileText, label: 'Proposal' },
  { to: '/job-alerts', icon: Bell, label: 'Job Alert' },
  { to: '/portfolio', icon: Image, label: 'Portfolio' },
  { to: '/wallet', icon: Wallet, label: 'Earnings & Wallet' },
  { to: '/reviews', icon: Star, label: 'Review' },
  { to: '/messages', icon: MessageSquare, label: 'Chat' },
  { to: '/notifications', icon: Bell, label: 'Notifikasi' },
  { to: '/settings', icon: Settings, label: 'Pengaturan' },
];

const clientMenu = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/post-job', icon: ClipboardList, label: 'Posting Job' },
  { to: '/jobs', icon: Activity, label: 'Progres Job' },
  { to: '/proposals', icon: FileText, label: 'Proposal Masuk' },
  { to: '/messages', icon: MessageSquare, label: 'Chat' },
  { to: '/reviews', icon: Star, label: 'Review' },
  { to: '/wallet', icon: Wallet, label: 'Wallet' },
  { to: '/notifications', icon: Bell, label: 'Notifikasi' },
  { to: '/settings', icon: Settings, label: 'Pengaturan' },
];

const adminMenu = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/users', icon: Users, label: 'Kelola User' },
  { to: '/admin/jobs', icon: Briefcase, label: 'Kelola Job' },
  { to: '/notifications', icon: Bell, label: 'Notifikasi' },
  { to: '/settings', icon: Settings, label: 'Pengaturan' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  if (!user) return null;

  const menu = user.role === 'admin' ? adminMenu : user.role === 'pencari_jasa' ? clientMenu : penjokiMenu;

  return (
    <aside className="w-64 bg-primary-950 text-white min-h-screen flex flex-col fixed left-0 top-0 z-50 border-r border-primary-900 shadow-2xl">
      {/* Logo */}
      <div className="p-8 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/30">
            <span className="text-2xl font-black text-white">M</span>
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white tracking-tight">MFk</h1>
            <p className="text-primary-300 text-[11px] font-medium tracking-wide">Micro Freelance Kampung</p>
          </div>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 px-4 py-4 overflow-y-auto space-y-1">
        {menu.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `relative flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 group overflow-hidden ${
                isActive
                  ? 'text-white bg-primary-800 shadow-inner'
                  : 'text-primary-200 hover:bg-primary-900 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 bg-primary-600/20 border border-primary-500/30 rounded-xl"
                    initial={false}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <item.icon size={20} className={`relative z-10 ${isActive ? 'text-primary-300' : 'group-hover:text-primary-300 transition-colors'}`} />
                <span className="relative z-10">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 mt-auto">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-300 hover:bg-red-500/10 hover:text-red-200 rounded-xl w-full transition-all group"
        >
          <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
