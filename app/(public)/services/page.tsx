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

export default function ServicesPage() {
  const [currency, setCurrency] = useState<CurrencyCode>('NGN');

  useEffect(() => {
    setCurrency(detectLocalCurrency());
  }, []);

  const services = [
    {
      title: 'EMR Installation & Setup',
      desc: 'Full deployment of CentralCore EMR across your hospital infrastructure with zero downtime.',
      icon: '⚙️',
      tag: 'Deployment',
    },
    {
      title: 'Data Migration',
      desc: 'Secure transfer of patient records, lab results, and historical data into CentralCore EMR.',
      icon: '📁',
      tag: 'Migration',
    },
    {
      title: 'Staff Training',
      desc: 'Hands-on training for doctors, nurses, pharmacists, and administrative staff.',
      icon: '🎓',
      tag: 'Onboarding',
    },
    {
      title: '24/7 Technical Support',
      desc: 'Round-the-clock assistance to ensure your hospital never experiences workflow interruptions.',
      icon: '🛠️',
      tag: 'Support',
    },
    {
      title: 'Custom Integrations',
      desc: 'Connect your EMR with lab machines, pharmacy systems, CCTV, nurse call systems, and more.',
      icon: '🔗',
      tag: 'Integrations',
    },
    {
      title: 'System Maintenance',
      desc: 'Regular updates, security patches, and performance optimization for smooth operation.',
      icon: '🔒',
      tag: 'Maintenance',
    },
    {
      title: 'Cloud Backup & Recovery',
      desc: 'Automatic secure backups with fast recovery options to protect your hospital data.',
      icon: '☁️',
      tag: 'Backup',
    },
    {
      title: 'On-Site Support',
      desc: 'Our engineers can visit your hospital for installation, troubleshooting, or upgrades.',
      icon: '🏥',
      tag: 'On-Site',
    },
    {
      title: 'Custom Feature Development',
      desc: 'Need a unique workflow? We build custom modules tailored to your hospital.',
      icon: '🧩',
      tag: 'Custom',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0A1628]">
      {/* HERO */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-20 pb-14 md:pt-24 md:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold tracking-wider uppercase">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore EMR &bull; Implementation &amp; Care
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.08] text-[#0A1628]">
            Professional services for{' '}
            <span className="text-[#2563EB]">your hospital.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
            From installation to training and ongoing support — CentralCore EMR
            ensures your hospital runs smoothly.
          </p>

          <div className="flex flex-wrap gap-3.5 pt-1">
            <Link
              href={`/pricing?currency=${currency}#checkout`}
              className="bg-[#0A1628] text-white px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-800 transition shadow-xs"
            >
              Buy License Now
            </Link>
            <Link
              href="/contact"
              className="border border-slate-300 bg-white text-[#0A1628] px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-50 transition"
            >
              Contact Us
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
              alt="CentralCore EMR Services"
              title="Implementation & Care"
              icon="🏥"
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

      {/* SERVICES GRID */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              Service Catalog
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
              What We Offer
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {services.map((s, i) => (
              <div
                key={i}
                className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="text-3xl sm:text-4xl">{s.icon}</span>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB]">
                      {s.tag}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0A1628] mb-2">
                    {s.title}
                  </h3>
                  <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-5xl mx-auto bg-slate-50 border border-slate-200 rounded-3xl p-8 sm:p-12 md:p-14 text-center space-y-7 shadow-2xs">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            Partner With CTIS ({currency})
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
            Let&apos;s Transform Your Hospital Together
          </h2>

          <p className="text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Our team is ready to deploy CentralCore EMR and support your
            hospital every step of the way.
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap gap-4 justify-center pt-2">
            <Link
              href={`/pricing?currency=${currency}#checkout`}
              className="bg-[#2563EB] text-white px-8 py-4 rounded-full text-sm sm:text-base font-semibold shadow-xs hover:bg-blue-700 transition text-center"
            >
              Buy License Now
            </Link>

            <Link
              href="/contact"
              className="bg-[#0A1628] text-white px-8 py-4 rounded-full text-sm sm:text-base font-semibold shadow-xs hover:bg-slate-800 transition text-center"
            >
              Contact Us
            </Link>

            <a
              href="mailto:support@ctistech.com?subject=Request%20Quote&body=Hello%20CentralCore%20Team,%0D%0A%0D%0AI%20would%20like%20to%20request%20a%20quote%20for%20your%20services.%20Please%20contact%20me%20with%20more%20details.%0D%0A%0D%0AThank%20you."
              className="border border-slate-300 bg-white text-[#0A1628] px-8 py-4 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-100 transition text-center"
            >
              Request Quote
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}