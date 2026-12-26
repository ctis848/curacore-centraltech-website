'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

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

const features = [
  {
    title: 'Patients Management',
    description:
      'Comprehensive patient registration, demographics, history, and family records with advanced search and filtering.',
    icon: '👥',
    tag: 'PAS',
  },
  {
    title: 'Medical Records',
    description:
      'Secure, structured electronic health records with timeline view, notes, vitals, and attachments.',
    icon: '📋',
    tag: 'EHR',
  },
  {
    title: 'Medical Forms',
    description:
      'Customizable digital forms, templates, and e-signatures for consultations, consent, and assessments.',
    icon: '📄',
    tag: 'Forms',
  },
  {
    title: 'Document Management',
    description:
      'Centralized storage for scans, reports, referrals, and certificates with version control and access permissions.',
    icon: '📁',
    tag: 'Documents',
  },
  {
    title: 'Medical Scheduling',
    description:
      'Intelligent appointment booking, calendar sync, reminders, and waiting list management.',
    icon: '🗓️',
    tag: 'Scheduling',
  },
  {
    title: 'Medical Workflows',
    description:
      'Automated clinical pathways, task assignment, approvals, and protocol enforcement.',
    icon: '⚙️',
    tag: 'Workflows',
  },
  {
    title: 'Medical Billing and Claims',
    description:
      'Integrated billing, insurance claims processing, invoicing, and payment tracking.',
    icon: '💳',
    tag: 'Billing',
  },
  {
    title: 'Inventory Management',
    description:
      'Real-time tracking of drugs, supplies, equipment with low-stock alerts and expiry management.',
    icon: '📦',
    tag: 'Inventory',
  },
  {
    title: 'Wards Management',
    description:
      'Bed allocation, admission/discharge, ward rounds, and patient monitoring dashboard.',
    icon: '🏥',
    tag: 'Inpatient',
  },
  {
    title: 'Nurses Module',
    description:
      'Nursing notes, vital signs charting, medication administration, and care plans.',
    icon: '🩺',
    tag: 'Nursing',
  },
  {
    title: 'Laboratory (LIS)',
    description:
      'Sample tracking, test ordering, results entry, quality control, and reporting.',
    icon: '🔬',
    tag: 'LIS Lab',
  },
  {
    title: 'Imaging/Radiology',
    description:
      'PACS integration, image viewing, report generation, and modality worklist.',
    icon: '🩻',
    tag: 'PACS',
  },
  {
    title: 'Pharmacy',
    description:
      'Dispensing, prescription management, drug interaction checks, and stock control.',
    icon: '💊',
    tag: 'Pharmacy',
  },
  {
    title: 'Internal Messaging',
    description:
      'Secure in-app communication between staff, departments, and care teams.',
    icon: '💬',
    tag: 'Messaging',
  },
  {
    title: 'Health Messaging (HL7)',
    description:
      'Seamless integration with external systems, labs, and insurance via HL7 standards.',
    icon: '🔗',
    tag: 'HL7',
  },
  {
    title: 'Reporting and Statistics',
    description:
      'Advanced analytics, dashboards, KPI tracking, and custom reports with export options.',
    icon: '📊',
    tag: 'Analytics',
  },
];

const hospitalityItems = [
  {
    icon: '🌐',
    title: 'Hotel Hospitality Web App Software',
    description:
      'Custom web-based hotel management software for room bookings, front desk check-ins/check-outs, housekeeping, billing, and guest operations.',
    tag: 'Web App',
  },
  {
    icon: '🏨',
    title: 'Property Management System (PMS)',
    description:
      'Front desk operations, room assignments, housekeeping, and guest profiles powered by CloudBeds.',
    tag: 'PMS',
  },
  {
    icon: '🛏️',
    title: 'Reservations & Booking Engine',
    description:
      'Real-time availability, channel manager sync, and direct booking tools for hotels and resorts.',
    tag: 'Bookings',
  },
  {
    icon: '📊',
    title: 'Hotel Analytics & Revenue',
    description:
      'Smart pricing, occupancy forecasting, and revenue optimization dashboards.',
    tag: 'Revenue',
  },
  {
    icon: '🤝',
    title: 'Guest Experience Automation',
    description:
      'Self-check-in, digital keys, automated messaging, and personalized guest journeys.',
    tag: 'Guest Care',
  },
  {
    icon: '🔗',
    title: 'CloudBeds Integration',
    description:
      'Seamless data sync between CentralCore and CloudBeds for unified hospitality and property operations.',
    tag: 'Integration',
  },
];

const posItems = [
  {
    icon: '🛒',
    title: 'Shop POS App Software',
    description:
      'Fast, reliable point-of-sale application for retail shops, supermarkets, pharmacies, and multi-branch outlets.',
    tag: 'Retail POS',
  },
  {
    icon: '🎛️',
    title: 'Customizable Workflows & Features',
    description:
      'Tailored receipts, tax/VAT rules, pricing tiers, discount controls, user roles, and custom business fields.',
    tag: 'Customizable',
  },
  {
    icon: '📦',
    title: 'Stock, Barcode & Multi-Store Sync',
    description:
      'Barcode scanning, real-time inventory deductions, low-stock alerts, supplier tracking, and daily sales reconciliation.',
    tag: 'Inventory & Sales',
  },
];

const infrastructureSolutions = [
  {
    icon: '🔌',
    title: 'Fiber-Optic Networking',
    description:
      'High-speed fiber-optic cabling, splicing, backbone links, and campus/building interconnectivity for low-latency data.',
    tag: 'Fiber Optics',
  },
  {
    icon: '📹',
    title: 'CCTV Networking',
    description:
      'IP and HD surveillance camera deployment, NVR/DVR configuration, structured cabling, and remote monitoring.',
    tag: 'Surveillance',
  },
  {
    icon: '🖥️',
    title: 'Server Deployment & Configuration Maintenance',
    description:
      'On-premise and hybrid server installation, OS/service configuration, backup routines, patching, and ongoing maintenance.',
    tag: 'Servers',
  },
  {
    icon: '🛡️',
    title: 'Cybersecurity Services',
    description:
      'Network hardening, firewall and access protection, endpoint security, threat prevention, and data safeguarding.',
    tag: 'Cybersecurity',
  },
  {
    icon: '🖧',
    title: 'IT & Local Networking (LAN)',
    description:
      'Complete local area network design, switches, structured cabling, Wi-Fi coverage, and day-to-day IT infrastructure support.',
    tag: 'IT & LAN',
  },
];

const comparisonRows = [
  {
    feature: 'Unified Healthcare + Hospitality',
    centralcore: 'Yes',
    traditional: 'No',
  },
  {
    feature: 'CloudBeds PMS Integration',
    centralcore: 'Yes',
    traditional: 'No',
  },
  {
    feature: 'Real-time Sync',
    centralcore: 'Instant',
    traditional: 'Delayed',
  },
  {
    feature: 'Guest + Patient Profiles',
    centralcore: 'Unified',
    traditional: 'Separate',
  },
  {
    feature: 'Automation & AI',
    centralcore: 'Advanced',
    traditional: 'Basic',
  },
];

const testimonials = [
  {
    quote:
      'CentralCore transformed our hospital operations. Patient care is faster, records are secure, and billing is seamless.',
    author: 'Dr. Gbenga Adewale — Rivers State. Ultimate Specialist Hospital',
  },
  {
    quote:
      "The best EMR system we've used. Laboratory integration and reporting saved us hours every day.",
    author: 'Prof. Dennies Alasia — Rivers State. Althahaus Medical Center',
  },
  {
    quote:
      'Ward management and pharmacy module are game-changers. Highly recommend CentralCore.',
    author: 'Dr. Franca Ikimalo — Rivers State. Prime Medical Consultants',
  },
];

export default function ProductsPage() {
  const [currency, setCurrency] = useState<CurrencyCode>('NGN');
  const [showCloudbedsLogo, setShowCloudbedsLogo] = useState(true);

  useEffect(() => {
    setCurrency(detectLocalCurrency());
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0A1628]">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-20 pb-16 md:pt-24 md:pb-20 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold tracking-wider uppercase">
          <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
          Software &bull; Hospitality &bull; POS &bull; IT &amp; Networking ({currency})
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.08] text-[#0A1628] max-w-5xl mx-auto">
          CentralCore EMR &amp; Enterprise{' '}
          <span className="text-[#2563EB]">Technology Solutions.</span>
        </h1>

        <p className="text-lg sm:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
          From CentralCore EMR and Hotel Hospitality Web Apps to Customizable
          Shop POS Software, Fiber-Optic &amp; CCTV Networking, Servers,
          Cybersecurity, and Local IT Infrastructure.
        </p>

        <div className="flex flex-col sm:flex-row flex-wrap gap-4 justify-center pt-2">
          <Link
            href={`/pricing?product=emr&currency=${currency}#checkout`}
            className="bg-[#0A1628] text-white px-8 py-3.5 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-800 transition shadow-xs"
          >
            EMR Pricing
          </Link>
          <Link
            href={`/pricing?product=hospitality&currency=${currency}#hospitality-pricing`}
            className="bg-[#2563EB] text-white px-8 py-3.5 rounded-full text-sm sm:text-base font-semibold hover:bg-blue-700 transition shadow-xs"
          >
            Hospitality Pricing
          </Link>
          <Link
            href="/hospitality"
            className="border border-slate-300 bg-white text-[#0A1628] px-8 py-3.5 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-50 transition"
          >
            Hospitality Hub
          </Link>
        </div>
      </section>

      {/* Core Divisions Overview */}
      <section
        id="solutions"
        className="py-14 px-4 sm:px-6 lg:px-8 bg-slate-50 border-y border-slate-200/80"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <a
            href="#emr-features"
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between space-y-3"
          >
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                Division
              </span>
              <h2 className="text-lg font-bold text-[#0A1628] m-0">
                CentralCore EMR
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed m-0">
                16 clinical, lab, pharmacy, billing, and hospital modules.
              </p>
            </div>
            <span className="text-xs font-bold text-[#2563EB]">
              Jump to section &rarr;
            </span>
          </a>

          <Link
            href="/hospitality"
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between space-y-3"
          >
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                Division
              </span>
              <h2 className="text-lg font-bold text-[#0A1628] m-0">
                Hotel Hospitality Web App
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed m-0">
                Open the main Hospitality portal, quotas, and license activation.
              </p>
            </div>
            <span className="text-xs font-bold text-[#2563EB]">
              Go to Hospitality &rarr;
            </span>
          </Link>

          <a
            href="#shop-pos"
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between space-y-3"
          >
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                Division
              </span>
              <h2 className="text-lg font-bold text-[#0A1628] m-0">
                Customizable Shop POS App
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed m-0">
                Retail point-of-sale software with customizable features.
              </p>
            </div>
            <span className="text-xs font-bold text-[#2563EB]">
              Jump to section &rarr;
            </span>
          </a>

          <a
            href="#infrastructure"
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between space-y-3"
          >
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                Division
              </span>
              <h2 className="text-lg font-bold text-[#0A1628] m-0">
                Networking, Servers &amp; Security
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed m-0">
                Fiber-optic, CCTV, servers, cybersecurity &amp; local IT.
              </p>
            </div>
            <span className="text-xs font-bold text-[#2563EB]">
              Jump to section &rarr;
            </span>
          </a>
        </div>
      </section>

      {/* CentralCore EMR Features Grid */}
      <section
        id="emr-features"
        className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-200/80"
      >
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              CentralCore EMR &bull; 16 Core Modules
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
              Complete Hospital Information System
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Powerful clinical, diagnostic, pharmacy, ward, and administrative
              modules built for modern healthcare excellence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="text-3xl sm:text-4xl">{feature.icon}</span>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB]">
                      {feature.tag}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0A1628] mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hotel Hospitality Web App & CloudBeds Section */}
      <section
        id="hospitality"
        className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 border-b border-slate-200/80"
      >
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-4xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              Hotel Hospitality Web App Software &bull; CloudBeds Partner
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
              Hotel Hospitality Web App &amp; Property Solutions
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              We build dedicated{' '}
              <span className="font-bold text-[#0A1628]">
                Hotel Hospitality Web App Software
              </span>{' '}
              for hotels, resorts, and guest houses—and as an official{' '}
              <span className="font-bold text-[#0A1628]">CloudBeds Partner</span>
              , deliver property management, reservations, guest automation, and
              integrated operations.
            </p>

            <div className="pt-2 flex flex-col items-center gap-3">
              <div className="inline-flex items-center gap-3 bg-white px-5 py-2.5 rounded-full border border-slate-200 shadow-2xs">
                <span className="text-lg">🤝</span>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0A1628]">
                  Proud CloudBeds Technology Partner
                </span>
              </div>
              {showCloudbedsLogo && (
                <img
                  src="/cloudbeds-logo.png"
                  alt="CloudBeds Logo"
                  onError={() => setShowCloudbedsLogo(false)}
                  className="h-12 sm:h-14 object-contain opacity-90 hover:opacity-100 transition mt-2"
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {hospitalityItems.map((item, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="text-3xl sm:text-4xl">{item.icon}</span>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB]">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0A1628] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-4 justify-center pt-2">
            <Link
              href="/hospitality"
              className="inline-block bg-[#2563EB] text-white px-8 py-4 rounded-full text-sm sm:text-base font-semibold hover:bg-blue-700 transition shadow-xs"
            >
              Open Hospitality Page
            </Link>
            <Link
              href={`/pricing?product=hospitality&currency=${currency}#hospitality-pricing`}
              className="inline-block bg-[#0A1628] text-white px-8 py-4 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-800 transition shadow-xs"
            >
              Hospitality Pricing
            </Link>
            <Link
              href="/demo"
              className="inline-block border border-slate-300 bg-white text-[#0A1628] px-8 py-4 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-100 transition"
            >
              Book a Demo for Hotels
            </Link>
          </div>
        </div>
      </section>

      {/* Shop POS App Software Section */}
      <section
        id="shop-pos"
        className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-200/80"
      >
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-4xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              Retail &amp; Commerce
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
              Shop POS App Software with Customizable Features
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Purpose-built point-of-sale software engineered around your shop
              workflows, billing rules, inventory controls, and custom feature
              requirements.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {posItems.map((item, i) => (
              <div
                key={i}
                className="bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="text-3xl sm:text-4xl">{item.icon}</span>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[#2563EB]">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0A1628] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fiber-Optic, CCTV, Servers, Cybersecurity & IT / Local Networking */}
      <section
        id="infrastructure"
        className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 border-b border-slate-200/80"
      >
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-4xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              Infrastructure &amp; Security
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
              Networking, Servers, Cybersecurity &amp; IT
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              End-to-end physical and digital infrastructure—covering
              fiber-optic networking, CCTV networking, server deployment and
              configuration maintenance, cybersecurity services, and IT &amp;
              local networking.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {infrastructureSolutions.map((item, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="text-3xl sm:text-4xl">{item.icon}</span>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB]">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0A1628] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              Platform Comparison
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
              Why CentralCore + CloudBeds?
            </h2>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-2xs">
            <table className="w-full bg-white text-left border-collapse">
              <thead>
                <tr className="bg-[#0A1628] text-white text-sm uppercase tracking-wider">
                  <th className="p-4 sm:p-5 font-bold">Feature</th>
                  <th className="p-4 sm:p-5 font-bold">CentralCore + CloudBeds</th>
                  <th className="p-4 sm:p-5 font-bold">Traditional Systems</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm sm:text-base">
                {comparisonRows.map((row) => (
                  <tr key={row.feature} className="hover:bg-slate-50/70">
                    <td className="p-4 sm:p-5 font-medium text-[#0A1628]">
                      {row.feature}
                    </td>
                    <td className="p-4 sm:p-5 font-bold text-[#2563EB]">
                      {row.centralcore}
                    </td>
                    <td className="p-4 sm:p-5 text-slate-500">
                      {row.traditional}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              Healthcare Proof
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
              Trusted by Leading Healthcare Providers
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {testimonials.map((t, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-2xs flex flex-col justify-between space-y-6"
              >
                <p className="text-sm sm:text-base text-slate-700 italic leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <p className="font-bold text-sm text-[#0A1628]">{t.author}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-5xl mx-auto bg-slate-50 border border-slate-200 rounded-3xl p-8 sm:p-12 md:p-14 text-center space-y-7 shadow-2xs">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            Start With CentralCore ({currency})
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
            Ready to Upgrade Your Software &amp; IT Infrastructure?
          </h2>

          <p className="text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Whether you need CentralCore EMR, a Hotel Hospitality Web App,
            custom Shop POS software, or fiber-optic, CCTV, server, and
            cybersecurity deployment, our team is ready to help.
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap gap-4 justify-center pt-2">
            <Link
              href={`/pricing?product=emr&currency=${currency}#checkout`}
              className="inline-block bg-[#0A1628] text-white px-8 py-4 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-800 transition shadow-xs"
            >
              EMR Pricing
            </Link>
            <Link
              href={`/pricing?product=hospitality&currency=${currency}#hospitality-pricing`}
              className="inline-block bg-[#2563EB] text-white px-8 py-4 rounded-full text-sm sm:text-base font-semibold hover:bg-blue-700 transition shadow-xs"
            >
              Hospitality Pricing
            </Link>
            <Link
              href="/hospitality"
              className="inline-block border border-slate-300 bg-white text-[#0A1628] px-8 py-4 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-100 transition"
            >
              Hospitality Page
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}