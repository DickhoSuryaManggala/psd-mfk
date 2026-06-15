import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Bell, CheckCircle, Briefcase, DollarSign, MessageSquare } from 'lucide-react';

export default function NotificationsPage() {
  const { user } = useAuth();
  const { notifications, markNotificationRead } = useData();

  if (!user) return null;

  const myNotifications = notifications.filter(n => n.userId === user.id).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const getIcon = (type: string) => {
    switch (type) {
      case 'new_job': return <Briefcase size={18} className="text-green-600" />;
      case 'new_proposal': return <Bell size={18} className="text-blue-600" />;
      case 'proposal_accepted': return <CheckCircle size={18} className="text-green-600" />;
      case 'payment_received': return <DollarSign size={18} className="text-green-600" />;
      case 'new_message': return <MessageSquare size={18} className="text-blue-600" />;
      default: return <Bell size={18} className="text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Notifikasi</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        {myNotifications.length === 0 ? (
          <div className="p-12 text-center text-gray-400">Tidak ada notifikasi</div>
        ) : (
          myNotifications.map(notif => (
            <div
              key={notif.id}
              onClick={() => markNotificationRead(notif.id)}
              className={`flex items-start gap-4 p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-all ${!notif.isRead ? 'bg-blue-50' : ''}`}
            >
              <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                {getIcon(notif.type)}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-800">{notif.title}</p>
                <p className="text-sm text-gray-500">{notif.message}</p>
                <p className="text-xs text-gray-400 mt-1">{new Date(notif.createdAt).toLocaleDateString('id-ID')}</p>
              </div>
              {!notif.isRead && <div className="w-2 h-2 bg-blue-600 rounded-full mt-2" />}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
