import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, Check, CheckCheck, X, ExternalLink } from 'lucide-react';
import { useRealtimeNotifications, type Notification } from '@/hooks/useRealtimeNotifications';
import { cn } from '@/lib/utils';

const TYPE_COLORS: Record<Notification['type'], string> = {
  info: 'bg-blue-100 text-blue-700',
  success: 'bg-green-100 text-green-700',
  warning: 'bg-amber-100 text-amber-700',
  error: 'bg-red-100 text-red-700',
  system: 'bg-purple-100 text-purple-700',
};

export function NotificationBell() {
  const { t } = useTranslation('common');
  const { notifications, unreadCount, markAsRead, markAllAsRead, dismiss } =
    useRealtimeNotifications();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open]);

  const formatTime = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60_000);
    if (mins < 1) return t('just_now', { defaultValue: "Hozir" });
    if (mins < 60) return `${mins}m`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    return `${Math.floor(hours / 24)}d`;
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={() => setOpen(!open)}
        className="relative min-h-[44px] min-w-[44px] flex items-center justify-center text-gray-500 hover:text-gray-700 rounded-lg transition-colors"
        aria-label={t('notifications', { defaultValue: 'Bildirishnomalar' })}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold animate-pulse">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Panel */}
      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden"
          role="dialog"
          aria-label={t('notifications', { defaultValue: 'Bildirishnomalar' })}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">
              {t('notifications', { defaultValue: 'Bildirishnomalar' })}
              {unreadCount > 0 && (
                <span className="ml-2 text-xs text-gray-400">({unreadCount})</span>
              )}
            </h2>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-xs text-[#0050b3] hover:underline flex items-center gap-1"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                {t('mark_all_read', { defaultValue: "Hammasini o'qilgan deb belgilash" })}
              </button>
            )}
          </div>

          {/* Notifications list */}
          <div className="max-h-[400px] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-sm text-gray-400">
                <Bell className="h-8 w-8 mx-auto mb-2 opacity-30" />
                {t('no_notifications', { defaultValue: "Bildirishnomalar yo'q" })}
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={cn(
                    'flex items-start gap-3 px-4 py-3 border-b border-gray-50 transition-colors hover:bg-gray-50',
                    !notif.is_read && 'bg-blue-50/50',
                  )}
                >
                  {/* Type badge */}
                  <span
                    className={cn(
                      'mt-0.5 inline-flex items-center justify-center w-2 h-2 rounded-full flex-shrink-0',
                      !notif.is_read ? 'bg-[#0050b3]' : 'bg-transparent',
                    )}
                    aria-hidden="true"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'text-[10px] font-medium px-1.5 py-0.5 rounded-full',
                          TYPE_COLORS[notif.type],
                        )}
                      >
                        {notif.type}
                      </span>
                      <span className="text-[10px] text-gray-400">
                        {formatTime(notif.created_at)}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-gray-900 mt-0.5 truncate">
                      {notif.title}
                    </p>
                    <p className="text-xs text-gray-500 line-clamp-2">{notif.body}</p>
                    {notif.action_url && (
                      <a
                        href={notif.action_url}
                        className="text-xs text-[#0050b3] hover:underline mt-1 inline-flex items-center gap-1"
                      >
                        {t('view', { defaultValue: "Ko'rish" })}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-1 flex-shrink-0">
                    {!notif.is_read && (
                      <button
                        onClick={() => markAsRead(notif.id)}
                        className="p-1 text-gray-400 hover:text-[#0050b3] rounded"
                        aria-label={t('mark_read', { defaultValue: "O'qilgan" })}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => dismiss(notif.id)}
                      className="p-1 text-gray-400 hover:text-red-500 rounded"
                      aria-label={t('dismiss', { defaultValue: 'Yopish' })}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
