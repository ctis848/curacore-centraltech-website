export default function Footer() {
  return (
    <>
      {/* SEO Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "CentralCore EMR",
            url: "https://www.ctistech.com",
            logo: "https://www.ctistech.com/logo.png",
            contactPoint: [
              {
                "@type": "ContactPoint",
                email: "info@ctistech.com",
                contactType: "sales",
              },
              {
                "@type": "ContactPoint",
                email: "support@ctistech.com",
                contactType: "customer support",
              },
            ],
            sameAs: [
              "https://twitter.com/ctistech",
              "https://linkedin.com/company/ctistech",
              "https://facebook.com/ctistech",
              "https://instagram.com/ctistech",
            ],
          }),
        }}
      />

      <footer className="bg-white text-[#0A1628] pt-16 sm:pt-20 pb-10 mt-20 border-t border-slate-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* 4-Column Footer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 sm:gap-12">
            {/* Column 1: About + CTA */}
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                CentralCore EMR
              </div>

              <h3 className="text-2xl font-extrabold text-[#0A1628] leading-snug m-0">
                Empowering Modern Healthcare
              </h3>

              <p className="text-slate-600 leading-relaxed text-sm m-0">
                CentralCore EMR delivers secure, intelligent, and scalable medical
                record management for clinics, hospitals, and enterprise health networks.
              </p>

              <div className="pt-2">
                <a
                  href="/contact"
                  className="inline-block px-6 py-3 bg-[#0A1628] hover:bg-slate-800 text-white rounded-full font-bold text-xs shadow-2xs transition"
                >
                  Contact Sales
                </a>
              </div>
            </div>

            {/* Column 2: Product */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0A1628] m-0">
                Product
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600 list-none p-0 m-0">
                <li>
                  <a href="/features" className="hover:text-[#2563EB] transition">
                    Features
                  </a>
                </li>
                <li>
                  <a href="/pricing" className="hover:text-[#2563EB] transition">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="/download" className="hover:text-[#2563EB] transition">
                    Download
                  </a>
                </li>
                <li>
                  <a href="/roadmap" className="hover:text-[#2563EB] transition">
                    Roadmap
                  </a>
                </li>
                <li>
                  <a href="/updates" className="hover:text-[#2563EB] transition">
                    Release Notes
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Contact */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0A1628] m-0">
                Contact
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600 list-none p-0 m-0">
                <li>
                  <a
                    href="mailto:info@ctistech.com"
                    className="hover:text-[#2563EB] transition"
                  >
                    info@ctistech.com
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:support@ctistech.com"
                    className="hover:text-[#2563EB] transition"
                  >
                    support@ctistech.com
                  </a>
                </li>
                <li>
                  <a
                    href="https://wa.me/2349120523832"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#2563EB] transition"
                  >
                    WhatsApp Support
                  </a>
                </li>
                <li>
                  <a href="/contact" className="hover:text-[#2563EB] transition">
                    Contact Us
                  </a>
                </li>
                <li className="text-slate-500">Lagos, Nigeria</li>
              </ul>
            </div>

            {/* Column 4: Compliance */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0A1628] m-0">
                Compliance
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600 list-none p-0 m-0">
                <li>
                  <a href="/privacy" className="hover:text-[#2563EB] transition">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="/terms" className="hover:text-[#2563EB] transition">
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="/security" className="hover:text-[#2563EB] transition">
                    Security
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom */}
          <div className="text-center text-slate-500 mt-14 sm:mt-16 border-t border-slate-200 pt-6 text-xs font-medium">
            © {new Date().getFullYear()} CentralCore EMR — All rights reserved.
          </div>
        </div>
      </footer>
    </>
  );
}