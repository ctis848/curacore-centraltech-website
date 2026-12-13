export default function DebugPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            Environment Diagnostics
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
            Supabase <span className="text-[#2563EB]">Debug</span>
          </h1>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-2xs">
          <pre className="text-xs font-mono text-slate-800 bg-slate-50 border border-slate-200 rounded-2xl p-4 overflow-x-auto m-0">
            {JSON.stringify(
              {
                url: process.env.NEXT_PUBLIC_SUPABASE_URL,
                key:
                  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.slice(0, 20) +
                  "...",
              },
              null,
              2
            )}
          </pre>
        </div>
      </div>
    </div>
  );
}