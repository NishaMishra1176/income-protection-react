import React, { useState, useEffect } from 'react';
import { Bell, CheckCheck, FileText, CreditCard, ShieldCheck, Info, Clock } from 'lucide-react';
import notificationApi from '../../api/notificationApi';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { useNotification } from '../../context/NotificationContext';

export const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'
  const { showToast } = useNotification();

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      const res = await notificationApi.getNotifications();
      setNotifications(res.data || []);
      setLoading(false);
    };
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    await notificationApi.markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    showToast('Notification marked as read.', 'info');
  };

  const handleMarkAllRead = async () => {
    await notificationApi.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read.', 'success');
  };

  const getIcon = (type) => {
    switch (type) {
      case 'claim':
        return <FileText className="w-4 h-4 text-purple-600" />;
      case 'billing':
        return <CreditCard className="w-4 h-4 text-emerald-600" />;
      case 'policy':
        return <ShieldCheck className="w-4 h-4 text-indigo-600" />;
      default:
        return <Info className="w-4 h-4 text-blue-600" />;
    }
  };

  const filtered = notifications.filter((n) => (filter === 'unread' ? !n.read : true));
  const unreadCount = notifications.filter((n) => !n.read).length;

  if (loading) {
    return <LoadingSpinner label="Loading notifications..." />;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Title & Mark All Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Activity Feed</span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Notifications & System Alerts</h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time updates regarding claim reviews, policy renewals, and account events.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <CheckCheck className="w-3.5 h-3.5 text-indigo-600" />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
            filter === 'all'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          All Activity ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
            filter === 'unread'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {/* Notification List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No Notifications"
          description={filter === 'unread' ? 'You have read all your notifications.' : 'No alerts recorded.'}
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs divide-y divide-slate-100 overflow-hidden">
          {filtered.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.read && handleMarkAsRead(n.id)}
              className={`p-4 sm:p-5 flex items-start justify-between gap-4 transition cursor-pointer ${
                n.read ? 'bg-white hover:bg-slate-50/70' : 'bg-indigo-50/40 hover:bg-indigo-50/70'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                  {getIcon(n.type)}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className={`text-xs ${n.read ? 'font-semibold text-slate-800' : 'font-extrabold text-slate-900'}`}>
                      {n.title}
                    </h3>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-indigo-600" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-xl">{n.message}</p>
                  <span className="text-[10px] text-slate-400 block pt-0.5 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" /> {n.timestamp}
                  </span>
                </div>
              </div>

              {!n.read && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMarkAsRead(n.id);
                  }}
                  className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 shrink-0"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
