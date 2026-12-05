import React from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { Language } from '../types/game';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ isOpen, onClose, lang }) => {
  if (!isOpen) return null;
  const isAr = lang === 'ar';

  return (
    <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border-2 border-emerald-500/40 rounded-3xl max-w-lg w-full p-5 max-h-[85vh] overflow-y-auto custom-scrollbar space-y-4 text-slate-300 text-xs leading-relaxed shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h4 className="text-sm font-black text-amber-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>
              {isAr
                ? 'سياسة الخصوصية وأمان Amazon Appstore'
                : 'Privacy Policy (Amazon Appstore Edition)'}
            </span>
          </h4>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-start">
          {isAr
            ? 'تطبيق تحدي الأبطال (إصدار Amazon Appstore) يحترم خصوصية مستخدميه التامة ويلتزم بسياسات النشر وحماية البيانات في متجر Amazon Appstore بدون أي إعلانات أو تتبع إعلاني.'
            : 'Champions Challenge (Amazon Appstore Edition) respects your privacy and complies with Amazon Appstore guidelines with zero third-party ad networks or ad tracking.'}
        </p>

        <div className="space-y-2.5 text-start">
          <div className="p-3 bg-slate-950/80 rounded-2xl border border-emerald-500/30 space-y-1.5">
            <p className="font-bold text-emerald-300">
              {isAr ? '🎙️📷 أذونات الميكروفون والكاميرا (لمشتركي VIP فقط):' : '🎙️📷 Microphone & Camera Permissions (VIP Only):'}
            </p>
            <p>
              {isAr
                ? 'لا يطلب التطبيق الوصول إلى الميكروفون أو الكاميرا إلا بعد تفعيل باقة VIP وعند اختيار اللاعب تشغيل الصوت أو الفيديو في غرف التحدي أو الغرفة الخاصة. يتم البث لحظياً دون تسجيل أو تخزين أي صوت أو فيديو.'
                : 'Microphone and camera permissions are only requested for active VIP subscribers when they choose to start audio or video communication. Streams are live and never recorded.'}
            </p>
          </div>

          <div className="p-3 bg-slate-950/80 rounded-2xl border border-amber-500/30 space-y-1">
            <p className="font-bold text-amber-300">
              {isAr ? '👑 نظام اشتراك VIP (خالي تماماً من الإعلانات):' : '👑 VIP Subscription (100% Ad-Free):'}
            </p>
            <p>
              {isAr
                ? 'هذا الإصدار المخصص لمتجر أمازون لا يحتوي على أي إعلانات أو شبكات إعلانية. يتم حفظ حالة اشتراك VIP محلياً على جهازك (localStorage) لفتح الميكروفون والكاميرا فوراً وبلا حدود زمنية.'
                : 'This Amazon Appstore edition contains zero ads or ad SDKs. Your VIP status is stored locally on your device to keep microphone and camera unlocked without limits.'}
            </p>
          </div>

          <p>
            •{' '}
            {isAr
              ? 'الأصوات: يتم تخليق المؤثرات الصوتية محلياً عبر Web Audio API.'
              : 'Audio: Sound effects are synthesized locally using Web Audio API.'}
          </p>
          <p>
            •{' '}
            {isAr
              ? 'حماية العائلة: المحتوى الثقافي آمن 100% ومناسب لجميع الأعمار.'
              : 'Family Safe: All cultural and quiz content is 100% safe for all ages.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold rounded-xl transition"
        >
          {isAr ? 'فهمت وموافق' : 'Understood & Agree'}
        </button>
      </div>
    </div>
  );
};
