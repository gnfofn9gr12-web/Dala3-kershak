import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="offline-indicator"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-[#32130D] border-2 border-[#FFC928] px-4 py-2.5 text-xs font-display font-extrabold text-[#FFC928] shadow-2xl"
    >
      <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>وضع عدم الاتصال — يتم عرض البيانات المحفوظة</span>
    </div>
  );
};
