'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProtectedCanvasGraphic from '@/components/ProtectedCanvasGraphic';

type CurrencyCode = 'NGN' | 'USD';

function detectLocalCurrency(): CurrencyCode {
  if (typeof window === 'undefined') return 'NGN';
  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const locale = (navigator.language || '').toLowerCase();
    if (
      timeZone.toLowerCase().includes('lagos') ||
      timeZone.toLowerCase().includes('africa/') ||
      locale.endsWith('-ng') ||
      !locale.endsWith('-us')
    ) {
      return 'NGN';
    }
    return 'USD';
  } catch {
    return 'NGN';
  }
}

export default function FeaturesPage() {
  const [currency, setCurrency] = useState<CurrencyCode>('NGN');

  useEffect(() => {
    setCurrency(detectLocalCurrency());
  }, []);

  const features = [
    {
      title: 'Electronic Medical Records',
      desc: 'Complete patient histories, vitals, diagnoses, and clinical notes — all in one secure place.',
      icon: '🩺',
      tag: 'Clinical EMR',
    },
    {
      title: 'Pharmacy Management',
      desc: 'Track prescriptions, manage stock, automate dispensing, and prevent medication errors.',
      icon: '💊',
      tag: 'Pharmacy',
    },
    {
      title: 'Laboratory Integration',
      desc: 'Automated lab result processing with real-time updates directly into patient charts.',
      icon: '🧪',
      tag: 'LIS Lab',
    },
    {
      title: 'Radiology & Imaging',
      desc: 'Upload, view, and manage X-rays, CT scans, and MRIs with seamless EMR integration.',
      icon: '🖼️',
      tag: 'Radiology',
    },
    {
      title: 'Billing & Finance',
      desc: 'Automated invoicing, payment tracking, insurance claims, and financial reporting.',
      icon: '💳',
      tag: 'Billing',
    },
    {
      title: 'Hospital Surveillance',
      desc: 'CCTV monitoring integrated into your dashboard for improved security and oversight.',
      icon: '📹',
      tag: 'Surveillance',
    },
    {
      title: 'Nurse Call System',
      desc: 'Instant alerts from patients to nurses for faster response and improved care.',
      icon: '🔔',
      tag: 'Nurse Call',
    },
    {
      title: 'Digital Signage',
      desc: 'Display patient queues, announcements, and hospital updates in real time.',
      icon: '🖥️',
      tag: 'Signage',
    },
    {
      title: 'Machine Licensing',
      desc: 'Register, activate, and manage all hospital devices with secure license control.',
      icon: '🔐',
      tag: 'Licensing',
    },
  ];

  const resources = [
    {
      title: 'User Documentation',
      desc: 'Step-by-step guides for doctors, nurses, pharmacists, and administrators.',
      icon: '📘',
      tag: 'Guides',
      link: '/documentation',
    },
    {
      title: 'Installation Guide',
      desc: 'Everything you need to install and configure CentralCore EMR.',
      icon: '⚙️',
      tag: 'Setup',
      link: '/documentation',
    },
    {
      title: 'API Reference',
      desc: 'Integrate CentralCore EMR with third-party systems and hospital devices.',
      icon: '🧩',
      tag: 'Developers',
      link: '/documentation',
    },
    {
      title: 'Video Tutorials',
      desc: 'Learn how to use CentralCore EMR with easy-to-follow video lessons.',
      icon: '🎥',
      tag: 'Training',
      link: '/documentation',
    },
    {
      title: 'Support Center',
      desc: 'Get help, open tickets, and chat with our support team.',
      icon: '🛠️',
      tag: 'Help Desk',
      link: '/support',
    },
    {
      title: 'Release Notes',
      desc: "See what's new in the latest CentralCore EMR updates.",
      icon: '📝',
      tag: 'Updates',
      link: '/documentation',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0A1628]">
      {/* HERO */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-20 pb-16 md:pt-24 md:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold tracking-wider uppercase">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore EMR &bull; Platform Features &amp; Knowledge Hub
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.08] text-[#0A1628]">
            Powerful features &amp;{' '}
            <span className="text-[#2563EB]">resources.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
            CentralCore EMR brings together every tool, guide, and resource your
            hospital needs — fast, secure, and cleanly integrated.
          </p>

          <div className="flex flex-wrap gap-3.5 pt-1">
            <Link
              href={`/pricing?currency=${currency}#checkout`}
              className="bg-[#0A1628] text-white px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-800 transition shadow-xs"
            >
              Buy License Now
            </Link>
            <Link
              href="/documentation"
              className="border border-slate-300 bg-white text-[#0A1628] px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-50 transition"
            >
              Browse Documentation
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div
            data-protected-media="true"
            onContextMenu={(e) => e.preventDefault()}
            className="relative h-[300px] sm:h-[360px] lg:h-[500px] w-full rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-xs select-none"
          >
            <ProtectedCanvasGraphic
              src="/hero-clinician.png"
              alt="CentralCore EMR Features & Resources"
              title="Platform Features & Resources"
              icon="🩺"
              watermarkOpacity={0.24}
            />

            <div
              aria-hidden="true"
              onContextMenu={(e) => e.preventDefault()}
              className="absolute inset-0 z-10 bg-transparent"
            />

            <div
              aria-hidden="true"
              className="absolute top-4 right-4 z-10 px-3 py-1 rounded-full bg-[#0A1628]/55 backdrop-blur-xs border border-white/15 text-[10px] font-bold uppercase tracking-widest text-white/85 pointer-events-none"
            >
              &copy; CentralCore
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES GRID */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              Complete Suite
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
              Everything Your Hospital Needs in One System
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {features.map((f, i) => (
              <div
                key={i}
                className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs hover:border-blue-300 transition"
              >
                <div className="flex items-center justify-between gap-3 mb-4">
                  <span className="text-3xl sm:text-4xl">{f.icon}</span>
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB]">
                    {f.tag}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-[#0A1628] mb-2">
                  {f.title}
                </h3>
                <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RESOURCES & DOCUMENTATION GRID */}
      <section
        id="resources"
        className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-200/80"
      >
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              Guides &amp; Tools
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
              Resources &amp; Documentation
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Everything you need to learn, deploy, and master CentralCore EMR.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {resources.map((r, i) => (
              <Link
                key={i}
                href={r.link}
                className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs hover:border-blue-300 hover:-translate-y-0.5 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="text-3xl sm:text-4xl">{r.icon}</span>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB]">
                      {r.tag}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0A1628] mb-2">
                    {r.title}
                  </h3>
                  <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                    {r.desc}
                  </p>
                </div>

                <span className="inline-block mt-6 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                  Open resource &rarr;
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50">
        <div className="max-w-5xl mx-auto bg-white border border-slate-200 rounded-3xl p-8 sm:p-12 md:p-14 text-center space-y-7 shadow-2xs">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            Start Today ({currency})
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
            Experience the Future of Healthcare
          </h2>

          <p className="text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
            CentralCore EMR is built to help hospitals deliver faster, safer, and
            smarter patient care — with full documentation and support behind you.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
            <Link
              href={`/pricing?currency=${currency}#checkout`}
              className="bg-[#2563EB] text-white px-8 py-4 rounded-full text-sm sm:text-base font-semibold shadow-xs hover:bg-blue-700 transition text-center"
            >
              Buy License Now
            </Link>

            <Link
              href="/support"
              className="bg-[#0A1628] text-white px-8 py-4 rounded-full text-sm sm:text-base font-semibold shadow-xs hover:bg-slate-800 transition text-center"
            >
              Visit Support Center
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}