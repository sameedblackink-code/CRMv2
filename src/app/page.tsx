"use client";

import Link from "next/link";
import { ArrowRight, BarChart3, Users, Zap, MessageSquare, ShieldCheck, Activity, Globe, Send, Workflow, Database, LineChart } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans relative overflow-x-hidden selection:bg-emerald-500/30 transition-colors duration-300">

      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-zinc-200/50 dark:border-white/10 bg-white/50 dark:bg-zinc-950/50 backdrop-blur-xl transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-emerald-400 flex items-center justify-center shadow-lg shadow-primary/20">
              <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5Z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="text-xl font-black tracking-tight text-zinc-900 dark:text-white">DigiCRM</span>
          </div>

          <div className="hidden md:flex items-center justify-center space-x-8 text-sm font-semibold text-zinc-600 dark:text-zinc-400">
            <a href="#features" className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">Features</a>
            <a href="#integrations" className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">Integrations</a>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link
              href="/auth/signin"
              className="hidden sm:inline-flex items-center justify-center px-6 py-2.5 text-sm font-bold text-white bg-zinc-900 dark:bg-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 rounded-full transition-all duration-300 hover:scale-105 active:scale-95"
            >
              Sign In
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        {/* Abstract Background Meshes */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1000px] h-[500px] bg-emerald-500/10 dark:bg-emerald-500/20 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-lighten z-0 pointer-events-none animate-[pulse_8s_ease-in-out_infinite_alternate]" />
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full blur-[140px] bg-cyan-500/10 dark:bg-cyan-500/20 animate-[pulse_10s_ease-in-out_infinite_alternate-reverse] z-0 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
          <a
            href="https://digicareproducts.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 border border-zinc-200 dark:border-white/10 bg-white/50 dark:bg-white/5 backdrop-blur-md rounded-full mb-8 hover:bg-zinc-100 dark:hover:bg-white/10 transition-all cursor-pointer group shadow-sm dark:shadow-none"
          >
            <Zap className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
            <span className="text-xs font-bold text-zinc-600 dark:text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">
              Powered by <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-cyan-600 dark:from-emerald-400 dark:to-cyan-400 ml-1">DigicareProducts</span>
            </span>
          </a>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter text-zinc-900 dark:text-white mb-8 max-w-4xl mx-auto leading-[1.1]">
            Streamline your sales with an <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-cyan-500">intelligent CRM.</span>
          </h1>

          <p className="text-lg md:text-xl text-zinc-600 dark:text-zinc-400 mb-12 max-w-2xl mx-auto font-medium leading-relaxed">
            Manage leads effortlessly, integrate natively with WhatsApp, Meta Ads, and WordPress forms, and close deals faster than ever before.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/auth/signin"
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-emerald-500 to-[#006552] text-white font-bold rounded-full shadow-[0_8px_32px_rgba(0,101,82,0.3)] hover:shadow-[0_16px_48px_rgba(0,101,82,0.4)] transition-all duration-300 hover:-translate-y-1 flex items-center justify-center gap-2 group"
            >
              <span>Access Workspace</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="#features"
              className="w-full sm:w-auto px-8 py-4 bg-white dark:bg-white/5 text-zinc-900 dark:text-white font-bold rounded-full border border-zinc-200 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-white/10 transition-all duration-300 flex items-center justify-center shadow-sm"
            >
              Explore Features
            </a>
          </div>
        </div>

        {/* Hero Mockup Graphic */}
        <div className="mt-20 max-w-5xl mx-auto px-6 relative z-10 perspective-1000 rotate-x-[5deg]">
          <div className="relative rounded-2xl md:rounded-3xl border border-zinc-200 dark:border-white/10 bg-white/50 dark:bg-black/40 backdrop-blur-2xl shadow-2xl overflow-hidden animate-[heroFloat_8s_ease-in-out_infinite]">
            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent dark:from-white/5 dark:to-transparent z-0 pointer-events-none" />

            {/* Mockup Header */}
            <div className="h-12 border-b border-zinc-200/50 dark:border-white/5 flex items-center px-4 gap-2 bg-zinc-100/50 dark:bg-black/50 z-10 relative">
              <div className="w-3 h-3 rounded-full bg-red-400 dark:bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-yellow-400 dark:bg-yellow-500/80" />
              <div className="w-3 h-3 rounded-full bg-green-400 dark:bg-green-500/80" />
            </div>

            {/* Mockup Body Content */}
            <div className="p-6 md:p-10 grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
              {/* Analytics Card */}
              <div className="md:col-span-2 bg-white dark:bg-white/5 border border-zinc-100 dark:border-white/5 rounded-2xl p-6 shadow-sm dark:shadow-none">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <p className="text-xs font-semibold text-zinc-400 dark:text-white/40 uppercase tracking-wider mb-1">Live Analytics</p>
                    <p className="text-3xl font-black text-zinc-900 dark:text-white">$845,900</p>
                  </div>
                  <div className="h-10 w-10 bg-emerald-500/10 rounded-xl flex items-center justify-center border border-emerald-500/20">
                    <LineChart className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                </div>
                {/* Mock Graph */}
                <div className="h-32 w-full flex items-end gap-2">
                  {[40, 60, 45, 80, 55, 90, 75, 100].map((h, i) => (
                    <div key={i} className="flex-1 rounded-t-sm bg-gradient-to-t from-emerald-500/20 to-emerald-400/80 dark:from-emerald-900/40 dark:to-emerald-500/80 transition-all hover:opacity-80 cursor-pointer" style={{ height: `${h}%` }}></div>
                  ))}
                </div>
              </div>

              {/* Pipeline Column */}
              <div className="space-y-4">
                <div className="bg-white dark:bg-white/5 border border-zinc-100 dark:border-white/5 rounded-2xl p-5 shadow-sm dark:shadow-none">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                      <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <p className="font-bold text-zinc-900 dark:text-white">Active Leads</p>
                  </div>
                  <p className="text-2xl font-black text-zinc-900 dark:text-white mb-1">1,492</p>
                  <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">+12% from last week</p>
                </div>

                <div className="bg-white dark:bg-white/5 border border-zinc-100 dark:border-white/5 rounded-2xl p-5 shadow-sm dark:shadow-none">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center border border-orange-500/20">
                      <Workflow className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                    </div>
                    <p className="font-bold text-zinc-900 dark:text-white">Conversions</p>
                  </div>
                  <p className="text-2xl font-black text-zinc-900 dark:text-white mb-1">34%</p>
                  <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">High efficiency</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-white dark:bg-zinc-950 border-t border-zinc-100 dark:border-white/5 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-extrabold text-zinc-900 dark:text-white mb-4 tracking-tight">Everything you need to scale</h2>
            <p className="text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto font-medium text-lg">
              We've built all the core primitives you need for tracking leads, organizing teams, and connecting with global marketing apps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-white/5 rounded-2xl p-8 hover:border-emerald-500/30 dark:hover:border-emerald-500/30 transition-colors group">
              <div className="w-12 h-12 bg-white dark:bg-white/5 rounded-xl border border-zinc-200 dark:border-white/10 flex items-center justify-center mb-6 shadow-sm">
                <Users className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-3">Lead Tracking</h3>
              <p className="text-zinc-600 dark:text-zinc-400 font-medium">Capture incoming leads seamlessly. Store customer information, assign ownership, and move them through pipelines.</p>
            </div>
            {/* Feature 2 */}
            <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-white/5 rounded-2xl p-8 hover:border-emerald-500/30 dark:hover:border-emerald-500/30 transition-colors group">
              <div className="w-12 h-12 bg-white dark:bg-white/5 rounded-xl border border-zinc-200 dark:border-white/10 flex items-center justify-center mb-6 shadow-sm">
                <BarChart3 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-3">Sales Pipeline</h3>
              <p className="text-zinc-600 dark:text-zinc-400 font-medium">Visualize your entire funnel. Create custom deal stages, forecast revenue, and drag-and-drop to close deals quickly.</p>
            </div>
            {/* Feature 3 */}
            <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-white/5 rounded-2xl p-8 hover:border-emerald-500/30 dark:hover:border-emerald-500/30 transition-colors group">
              <div className="w-12 h-12 bg-white dark:bg-white/5 rounded-xl border border-zinc-200 dark:border-white/10 flex items-center justify-center mb-6 shadow-sm">
                <Activity className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-3">Activity Logging</h3>
              <p className="text-zinc-600 dark:text-zinc-400 font-medium">Never miss a follow-up. Keep a meticulous record of calls, emails, and meetings alongside deep timeline histories.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Integrations Spotlight */}
      <section id="integrations" className="py-24 bg-zinc-50 dark:bg-zinc-950 relative z-10 border-t border-zinc-200/50 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="w-full lg:w-1/2">
              <h2 className="text-3xl md:text-5xl font-extrabold text-zinc-900 dark:text-white mb-6">Connects directly with your ecosystem</h2>
              <p className="text-lg text-zinc-600 dark:text-zinc-400 font-medium mb-8">
                DigiCRM features built-in webhook handlers and native Cloud API integrations so you can bridge external funnels straight into your workspace securely.
              </p>

              <ul className="space-y-4">
                <li className="flex items-center gap-4 border border-zinc-200 dark:border-white/5 p-4 rounded-2xl bg-white dark:bg-white/5">
                  <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center border border-blue-200 dark:border-blue-500/20 shrink-0">
                    <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="font-bold text-zinc-900 dark:text-white">Meta Facebook Lead Ads</p>
                    <p className="text-sm text-zinc-500 font-medium">Instantly capture ads data.</p>
                  </div>
                </li>
                <li className="flex items-center gap-4 border border-zinc-200 dark:border-white/5 p-4 rounded-2xl bg-white dark:bg-white/5">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center border border-emerald-200 dark:border-emerald-500/20 shrink-0">
                    <MessageSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="font-bold text-zinc-900 dark:text-white">WhatsApp Cloud API</p>
                    <p className="text-sm text-zinc-500 font-medium">Trigger welcome notifications.</p>
                  </div>
                </li>
                <li className="flex items-center gap-4 border border-zinc-200 dark:border-white/5 p-4 rounded-2xl bg-white dark:bg-white/5">
                  <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-500/10 flex items-center justify-center border border-purple-200 dark:border-purple-500/20 shrink-0">
                    <Database className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="font-bold text-zinc-900 dark:text-white">WordPress WPForms</p>
                    <p className="text-sm text-zinc-500 font-medium">Sync landing page inputs directly.</p>
                  </div>
                </li>
              </ul>
            </div>

            {/* Interactive UI Block */}
            <div className="w-full lg:w-1/2 perspective-1000">
              <div className="p-8 bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/10 rounded-3xl shadow-xl backdrop-blur-3xl lg:rotate-y-[-10deg] lg:rotate-x-[5deg]">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <p className="text-zinc-900 dark:text-white font-bold text-lg mb-1">Live Integrations</p>
                    <p className="text-zinc-500 text-sm font-medium">Webhook monitoring</p>
                  </div>
                  <span className="px-3 py-1 bg-emerald-100/50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-bold rounded-full border border-emerald-200 dark:border-emerald-500/30 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-[pulse_1.5s_infinite]"></div> Active
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="bg-zinc-50 dark:bg-black/40 p-4 rounded-xl border border-zinc-100 dark:border-white/5 flex items-center justify-between hover:border-zinc-300 dark:hover:border-white/20 transition-colors">
                    <div className="flex items-center gap-3">
                      <Send className="w-5 h-5 text-blue-500" />
                      <div>
                        <p className="text-sm font-bold text-zinc-900 dark:text-white">New Lead: Facebook</p>
                        <p className="text-xs text-zinc-500">Just now</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Success</p>
                      <p className="text-xs text-zinc-500">201 Created</p>
                    </div>
                  </div>
                  <div className="bg-zinc-50 dark:bg-black/40 p-4 rounded-xl border border-zinc-100 dark:border-white/5 flex items-center justify-between hover:border-zinc-300 dark:hover:border-white/20 transition-colors">
                    <div className="flex items-center gap-3">
                      <MessageSquare className="w-5 h-5 text-emerald-500" />
                      <div>
                        <p className="text-sm font-bold text-zinc-900 dark:text-white">WhatsApp Sent</p>
                        <p className="text-xs text-zinc-500">2 mins ago</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Delivered</p>
                      <p className="text-xs text-zinc-500">Message mapped</p>
                    </div>
                  </div>
                  <div className="bg-zinc-50 dark:bg-black/40 p-4 rounded-xl border border-zinc-100 dark:border-white/5 flex items-center justify-between hover:border-zinc-300 dark:hover:border-white/20 transition-colors">
                    <div className="flex items-center gap-3">
                      <Workflow className="w-5 h-5 text-purple-500" />
                      <div>
                        <p className="text-sm font-bold text-zinc-900 dark:text-white">WPForms Sync</p>
                        <p className="text-xs text-zinc-500">1 hr ago</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Authorized</p>
                      <p className="text-xs text-zinc-500">Payload verified</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden text-center">
        <div className="absolute inset-0 bg-primary/5 dark:bg-primary/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-50 dark:from-zinc-950 via-transparent to-zinc-50 dark:to-zinc-950" />

        <div className="max-w-4xl mx-auto px-6 relative z-10 text-center flex flex-col items-center">
          <h2 className="text-4xl md:text-6xl font-black text-zinc-900 dark:text-white mb-6 tracking-tight max-w-2xl mx-auto leading-tight">Ready to elevate your operations?</h2>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-10 font-medium max-w-xl mx-auto">
            Join your workspace today and experience completely seamless, integrated lead management.
          </p>
          <Link
            href="/auth/signin"
            className="inline-flex items-center justify-center gap-2 px-10 py-5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-extrabold rounded-full text-lg shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 shadow-emerald-500/20"
          >
            Login via Portal <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-950 relative z-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <svg className="w-6 h-6 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5Z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
            <span className="text-lg font-black text-zinc-900 dark:text-white tracking-tight">DigiCRM</span>
          </div>
          <p className="text-zinc-500 text-sm font-medium">
            © {new Date().getFullYear()} DigicareProducts. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm font-bold text-zinc-500">
            <Link href="/auth/signin" className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">Tenant Login</Link>
            <a href="https://digicareproducts.com" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">DigicareProducts Corporate</a>
          </div>
        </div>
      </footer>

      {/* Custom Animations */}
      <style jsx global>{`
                @keyframes heroFloat {
                    0% { transform: translateY(0px) rotateX(2deg) rotateY(0deg); }
                    50% { transform: translateY(-15px) rotateX(4deg) rotateY(2deg); }
                    100% { transform: translateY(0px) rotateX(2deg) rotateY(0deg); }
                }
            `}</style>
    </div>
  );
}
