import { Link } from 'react-router-dom';
import { 
  GraduationCap, 
  ArrowRight, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck, 
  Users, 
  Layers, 
  BarChart3 
} from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* --- TOP HEADER NAVIGATION --- */}
      <header className="h-16 border-b border-slate-900/60 bg-[#070b14]/80 backdrop-blur-md sticky top-0 z-50 px-6">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-xl text-white shadow-lg shadow-indigo-600/20">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="font-extrabold text-sm tracking-wide text-white uppercase">EduPortal</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-wider text-slate-400 uppercase">
            <a href="#features" className="hover:text-white transition">Features</a>
            <a href="#stats" className="hover:text-white transition">Performance</a>
            <a href="#ecosystem" className="hover:text-white transition">Ecosystem</a>
          </nav>

          <div className="flex items-center gap-4">
            <Link 
              to="/login" 
              className="text-xs font-bold text-slate-300 hover:text-white tracking-wide uppercase transition px-2 py-1"
            >
              Sign In
            </Link>
            <Link 
              to="/register" 
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold tracking-wide uppercase px-4 py-2.5 rounded-xl transition shadow-lg shadow-indigo-600/10"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* --- HERO SECTION --- */}
      <section className="relative overflow-hidden pt-20 pb-16 md:pt-32 md:pb-24 border-b border-slate-900/40">
        {/* Background Ambient Radial Glows */}
        <div className="absolute top-0 left-1/4 -translate-x-1/2 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 translate-x-1/2 w-96 h-96 bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center px-6 space-y-6">
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-full text-[10px] md:text-xs font-bold tracking-widest text-indigo-400 uppercase animate-pulse">
            <Sparkles className="h-3.5 w-3.5" /> Next-Gen Learning Node
          </div>
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-[1.1]">
            Automated Management for <br className="hidden sm:block"/>
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Modern Academic Hubs
            </span>
          </h1>
          
          <p className="text-sm md:text-base text-slate-400 max-w-xl mx-auto font-medium leading-relaxed">
            Provision roles instantly, aggregate live tracking sheets, and deploy structured verification portals using an intuitive administrative execution engine.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              to="/admin" 
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-3.5 px-8 rounded-xl transition flex items-center justify-center gap-2 tracking-wider uppercase group shadow-xl shadow-indigo-600/20"
            >
              Enter Control Panel
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link 
              to="/instructor" 
              className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800/80 text-slate-300 border border-slate-800/80 font-bold text-xs py-3.5 px-8 rounded-xl transition text-center tracking-wider uppercase"
            >
              Instructor Board
            </Link>
          </div>
        </div>
      </section>

      {/* --- LIVE FEATURES GRID --- */}
      <section id="features" className="py-20 max-w-7xl mx-auto px-6 space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-xs font-bold text-indigo-400 tracking-widest uppercase">System Capabilities</h2>
          <h3 className="text-2xl md:text-3xl font-black text-white tracking-tight">Engineered Core Functional Nodes</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-4 hover:border-slate-800/80 transition group">
            <div className="bg-indigo-600/10 p-3 rounded-xl text-indigo-400 w-fit group-hover:bg-indigo-600 group-hover:text-white transition-all duration-200">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wide">Secure Provisioning</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Dynamically issue authorization vectors and map clean identity schemas straight onto active user directories instantly.
            </p>
          </div>

          <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-4 hover:border-slate-800/80 transition group">
            <div className="bg-indigo-600/10 p-3 rounded-xl text-indigo-400 w-fit group-hover:bg-indigo-600 group-hover:text-white transition-all duration-200">
              <Layers className="h-5 w-5" />
            </div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wide">Layout Modularization</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Persistent routing shells ensure seamless workspaces where views slide out smoothly without layout flashing or state resets.
            </p>
          </div>

          <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-4 hover:border-slate-800/80 transition group">
            <div className="bg-indigo-600/10 p-3 rounded-xl text-indigo-400 w-fit group-hover:bg-indigo-600 group-hover:text-white transition-all duration-200">
              <BarChart3 className="h-5 w-5" />
            </div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wide">Live Metrics Matrix</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Track student roster imports, physical complexes networks, and gateway filters directly inside unified visualization matrices.
            </p>
          </div>
        </div>
      </section>

      {/* --- ADMINISTRATIVE VALUE BLOCK --- */}
      <section id="ecosystem" className="py-16 bg-slate-900/10 border-y border-slate-900/50">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-xs font-bold text-emerald-400 tracking-widest uppercase">Unified Workspaces</h2>
              <h3 className="text-2xl md:text-3xl font-black text-white tracking-tight">Centralized Institutional Hub</h3>
            </div>
            <p className="text-xs md:text-sm text-slate-400 leading-relaxed max-w-xl">
              EduPortal bridges the administrative communication disconnect. Bring automated quality assurance parameters into academic tracking logs using zero-friction configurations.
            </p>
            
            <div className="space-y-3 pt-2">
              {[
                "Batch provisioning from optimized files spreadsheets.",
                "Granular dashboard filtering nodes and secure keys access setup.",
                "Deep cross-device compatibility optimized for fluid rendering frames."
              ].map((text, idx) => (
                <div key={idx} className="flex items-start gap-3 text-xs text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Interface Preview Mock */}
          <div className="border border-slate-900 bg-slate-950 rounded-2xl p-4 shadow-2xl relative group overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-4">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
              </div>
              <div className="bg-slate-900 px-3 py-1 rounded-lg text-[10px] text-slate-500 font-mono tracking-wide">
                secure://eduportal.admin
              </div>
            </div>
            
            {/* Embedded Mini Ledger UI Mock */}
            <div className="space-y-3 opacity-80 group-hover:opacity-100 transition-opacity">
              <div className="h-10 bg-slate-900/50 border border-slate-900 rounded-xl flex items-center justify-between px-4">
                <span className="text-[11px] font-bold text-white tracking-wide">Active Student Records</span>
                <span className="bg-indigo-600 text-white text-[10px] font-bold px-2 py-1 rounded-md">+ Add</span>
              </div>
              <div className="border border-slate-900 rounded-xl overflow-hidden text-[10px] font-mono">
                <div className="p-3 bg-slate-900/30 border-b border-slate-900 text-slate-500 flex justify-between font-bold">
                  <span>IDENTITY SPEC</span>
                  <span>STATUS ASSIGNMENT</span>
                </div>
                <div className="p-3 flex justify-between items-center text-slate-300 bg-slate-950">
                  <span className="font-semibold text-white">Student Academic Demo</span>
                  <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/10 px-2 py-0.5 rounded text-[9px] uppercase font-bold">Active Student</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- SYSTEM FOOTER --- */}
      <footer className="py-8 border-t border-slate-900 text-center px-6">
        <p className="text-[11px] font-bold tracking-widest text-slate-600 uppercase">
          &copy; {new Date().getFullYear()} EduPortal. Style More, Spend Less.
        </p>
      </footer>

    </div>
  );
}