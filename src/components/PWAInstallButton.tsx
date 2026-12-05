import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { Language } from '../types/game';

interface PWAInstallButtonProps {
  lang: Language;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ lang }) => {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!promptEvent) return null;

  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await promptEvent.prompt();
          await promptEvent.userChoice;
          setPromptEvent(null);
        } catch {}
      }}
      className="px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/50 text-emerald-300 text-xs font-black flex items-center gap-2 transition"
    >
      <Download className="w-4 h-4" />
      <span>{lang === 'ar' ? 'تثبيت التطبيق على جهازك' : 'Install App on Device'}</span>
    </button>
  );
};
