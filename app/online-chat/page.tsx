// app/online-chat/page.tsx
export default function OnlineChatPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      {/* Hero */}
      <section className="bg-white border-b border-slate-200 py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            24/7 Support Desk
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#0A1628] m-0">
            Live Chat <span className="text-[#2563EB]">Support</span>
          </h1>
          <p className="text-base sm:text-xl font-semibold text-slate-700 max-w-3xl mx-auto m-0">
            We&apos;re Online 24/7 — Chat with Our Experts Now
          </p>
          <p className="text-sm text-slate-600 max-w-3xl mx-auto m-0">
            Get instant help with EMR setup, billing, technical issues, or any
            questions — day or night.
          </p>
        </div>
      </section>

      {/* Live Chat Interface */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xs border border-slate-200 overflow-hidden">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#0A1628] rounded-full flex items-center justify-center text-xl font-extrabold text-white">
                  C
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-[#0A1628] m-0">
                    CentralCore Support
                  </h3>
                  <p className="text-xs text-slate-600 m-0">
                    Live agents available 24/7
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span>Online</span>
              </div>
            </div>

            {/* Greeting */}
            <div className="p-6 sm:p-8">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 max-w-3xl space-y-2">
                <p className="text-[#0A1628] text-base font-extrabold m-0">
                  Hello! Welcome to CentralCore Live Support 👋
                </p>
                <p className="text-slate-700 text-sm leading-relaxed m-0">
                  Our team is here around the clock to help you with anything —
                  from EMR training to urgent technical support.
                </p>
                <p className="text-slate-600 text-xs pt-1 m-0">
                  Please fill in your details and type your message below.
                  We&apos;ll respond immediately!
                </p>
              </div>
            </div>

            {/* Form */}
            <div className="p-6 sm:p-8 border-t border-slate-200 bg-slate-50/60">
              <form className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Your Name *"
                    required
                    className="px-4 py-3 border border-slate-300 bg-white text-[#0A1628] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                  <input
                    type="email"
                    placeholder="Email Address *"
                    required
                    className="px-4 py-3 border border-slate-300 bg-white text-[#0A1628] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Hospital/Clinic Name"
                  className="w-full px-4 py-3 border border-slate-300 bg-white text-[#0A1628] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
                <textarea
                  placeholder="How can we help you today? *"
                  rows={6}
                  required
                  className="w-full px-4 py-3 border border-slate-300 bg-white text-[#0A1628] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] resize-none"
                />
                <div className="text-center pt-2">
                  <button
                    type="submit"
                    className="bg-[#2563EB] hover:bg-blue-700 text-white px-10 py-3.5 rounded-full text-sm font-bold transition shadow-2xs"
                  >
                    Start Chat
                  </button>
                </div>
              </form>
              <p className="text-center text-slate-500 mt-6 text-xs m-0">
                Your message is secure • Average response time: under 2 minutes
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}