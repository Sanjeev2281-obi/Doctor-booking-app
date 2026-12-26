import React, { useState } from 'react';

const MOCK_ADS = {
  software: {
    id: 'medsync-ehr',
    badge: 'Sponsored',
    category: 'Healthcare Software',
    title: 'MedSync EHR Cloud',
    description: 'Digitize prescriptions, lab orders, and follow-up reminders in one HIPAA-ready workspace.',
    cta: 'Explore Demo',
    accent: 'from-blue-600 to-indigo-600',
    icon: '💻',
  },
  equipment: {
    id: 'cardiosense-pro',
    badge: 'Sponsored',
    category: 'Medical Equipment',
    title: 'CardioSense Digital Stethoscope',
    description: '40x acoustic amplification with ambient noise reduction for busy outpatient clinics.',
    cta: 'View Specs',
    accent: 'from-emerald-600 to-teal-600',
    icon: '🩺',
  },
  conference: {
    id: 'asiamed-2027',
    badge: 'Sponsored',
    category: 'Medical Conference',
    title: 'AsiaMed Clinical Summit 2027',
    description: 'Join 2,500+ physicians in Bengaluru for workshops on modern outpatient care and AI triage.',
    cta: 'Reserve Seat',
    accent: 'from-slate-800 to-blue-900',
    icon: '🎓',
  },
  service: {
    id: 'medshield-cover',
    badge: 'Sponsored',
    category: 'Doctor Services',
    title: 'MedShield Indemnity Cover',
    description: 'Comprehensive clinic & malpractice protection tailored for independent practitioners.',
    cta: 'Get Quote',
    accent: 'from-blue-700 to-cyan-700',
    icon: '🛡️',
  },
};

function MockAdBanner({ adKey = 'software', variant = 'card', className = '' }) {
  const [dismissed, setDismissed] = useState(false);
  const [notice, setNotice] = useState('');

  if (dismissed) return null;

  const ad = MOCK_ADS[adKey] || MOCK_ADS.software;

  const handleCta = () => {
    setNotice(`Demo ad preview: "${ad.title}" (no external ad network connected).`);
    setTimeout(() => setNotice(''), 3000);
  };

  if (variant === 'compact') {
    return (
      <div className={`bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${className}`}>
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${ad.accent} text-white flex items-center justify-center text-lg shrink-0`}>
            {ad.icon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-slate-200 text-slate-600">
                {ad.badge}
              </span>
              <span className="text-xs text-slate-500">{ad.category}</span>
            </div>
            <p className="text-sm font-semibold text-slate-900 mt-0.5">{ad.title}</p>
            <p className="text-xs text-slate-600">{ad.description}</p>
            {notice && <p className="text-xs text-blue-600 mt-1">{notice}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          <button
            type="button"
            onClick={handleCta}
            className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer transition-colors"
          >
            {ad.cta}
          </button>
          <button
            type="button"
            aria-label="Dismiss advertisement"
            onClick={() => setDismissed(true)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer text-xs"
          >
            ✕
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-xs relative ${className}`}>
      <div className={`h-20 bg-gradient-to-r ${ad.accent} p-4 flex items-center justify-between text-white`}>
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center text-xl">
            {ad.icon}
          </span>
          <div>
            <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-white/20 text-white">
              {ad.badge} · {ad.category}
            </span>
            <h4 className="text-sm font-bold mt-1">{ad.title}</h4>
          </div>
        </div>
        <button
          type="button"
          aria-label="Dismiss advertisement"
          onClick={() => setDismissed(true)}
          className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-lg w-7 h-7 flex items-center justify-center text-xs cursor-pointer transition-colors"
        >
          ✕
        </button>
      </div>
      <div className="p-4 flex flex-col gap-3">
        <p className="text-xs text-zinc-600 leading-relaxed">{ad.description}</p>
        {notice && <p className="text-xs text-blue-600 font-medium">{notice}</p>}
        <button
          type="button"
          onClick={handleCta}
          className="w-full py-2 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold cursor-pointer transition-colors"
        >
          {ad.cta}
        </button>
      </div>
    </div>
  );
}

export default MockAdBanner;
