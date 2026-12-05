import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { Language } from '../types/game';

interface OfflineIndicatorProps {
  lang: Language;
  totalOfflineQuestions: number;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  lang,
  totalOfflineQuestions,
}) => {
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine === false : false
  );

  useEffect(() => {
    const onOffline = () => setIsOffline(true);
    const onOnline = () => setIsOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  if (!isOffline) return null;
  const isAr = lang === 'ar';

  return (
    <div className="fixed bottom-3 left-3 z-40 flex items-center gap-2 rounded-xl bg-slate-900/95 border border-emerald-500/60 px-3 py-2 text-xs font-bold text-emerald-300 shadow-2xl">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>
        {isAr
          ? `✈️ وضع بدون إنترنت — ${totalOfflineQuestions} سؤال جاهز`
          : `✈️ Offline Mode — ${totalOfflineQuestions} Qs Ready`}
      </span>
    </div>
  );
};
