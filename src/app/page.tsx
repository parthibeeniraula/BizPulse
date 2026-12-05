"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  BrainCircuit,
  CircleAlert,
  Gauge,
  LineChart,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { Logo } from "@/components/shared/Logo";

const landingSections = ["home", "features", "about", "contact"] as const;
type LandingSection = (typeof landingSections)[number];

const features = [
  ["Business Data Insights", "Understand business performance through meaningful visualizations.", BarChart3],
  ["Financial & Operational Analysis", "Analyze financial and operational performance in one clear view.", Gauge],
  ["Forecasting", "Use historical data to predict future trends and plan ahead.", LineChart],
  ["Anomaly Detection", "Identify unusual patterns and potential risks before they become problems.", CircleAlert],
  ["AI-Powered Recommendations", "Generate actionable recommendations grounded in your business context.", BrainCircuit],
] as const;

function Wave({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 100" preserveAspectRatio="none" className={`block h-12 w-full sm:h-24 ${className}`}>
      <path d="M0 55C240 115 480 105 720 62S1200 -5 1440 42V101H0Z" fill="currentColor" />
    </svg>
  );
}

function DashboardPreview() {
  const metrics = [
    ["Revenue", "$84.2k", "+12.4%", TrendingUp],
    ["Expenses", "$28.6k", "-4.2%", Activity],
    ["Customers", "2,840", "+8.1%", Users],
  ] as const;

  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="relative overflow-hidden rounded-3xl bg-white p-3 shadow-2xl shadow-[#0B1E4A]/40">
        <div className="flex min-h-[410px] overflow-hidden rounded-2xl bg-[#F1F5FC]">
          <div className="hidden w-16 shrink-0 flex-col items-center gap-6 bg-[#E4ECFA] py-5 sm:flex">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#2459C9] text-white"><Activity className="h-4 w-4" /></div>
            <BarChart3 className="h-4 w-4 text-[#2459C9]" />
            <Users className="h-4 w-4 text-[#2459C9]" />
            <ShieldCheck className="h-4 w-4 text-[#2459C9]" />
          </div>
          <div className="min-w-0 flex-1 p-4 sm:p-6">
            <div className="flex items-start justify-between">
              <div><p className="text-xs font-medium text-[#526079]">BizPulse analytics</p><h3 className="mt-1 text-lg font-semibold text-[#17233B]">Business overview</h3></div>
              <span className="rounded-full bg-[#F5F7FB] px-2.5 py-1 text-[10px] font-medium text-[#2459C9]">Sample data</span>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
              {metrics.map(([label, value, change, Icon]) => <div key={label} className="rounded-2xl bg-white p-3 shadow-sm"><Icon className="h-4 w-4 text-[#2459C9]" /><p className="mt-3 text-[10px] text-[#526079]">{label}</p><p className="mt-1 text-sm font-semibold text-[#17233B] sm:text-base">{value}</p><p className="mt-1 text-[10px] font-medium text-[#16A34A]">{change}</p></div>)}
            </div>
            <div className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between"><div><p className="text-xs font-semibold text-[#17233B]">Revenue trend</p><p className="mt-1 text-[10px] text-[#526079]">Illustrative monthly performance</p></div><LineChart className="h-4 w-4 text-[#2459C9]" /></div>
              <svg viewBox="0 0 500 130" className="mt-4 h-24 w-full" role="img" aria-label="Illustrative rising revenue trend">
                <path d="M0 110H500M0 70H500M0 30H500" stroke="#DCE3EE" strokeWidth="1" />
                <path d="M0 102C45 98 54 88 92 92S143 63 182 72s48-18 83-16 42 21 79 5 54-41 80-33 42-9 76-20" fill="none" stroke="#2459C9" strokeLinecap="round" strokeWidth="4" />
              </svg>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white p-3 shadow-sm"><p className="text-[10px] font-semibold text-[#17233B]">Expense breakdown</p><div className="mt-3 flex items-center gap-3"><div className="h-12 w-12 rounded-full border-[10px] border-[#2459C9] border-r-[#DCE3EC] border-b-[#17233B]" /><div className="text-[10px] text-[#526079]"><p>Operations <b className="text-[#17233B]">52%</b></p><p className="mt-1">Other <b className="text-[#17233B]">48%</b></p></div></div></div>
              <div className="rounded-2xl bg-white p-3 shadow-sm"><p className="text-[10px] font-semibold text-[#17233B]">Latest insight</p><p className="mt-3 text-[10px] leading-5 text-[#526079]">Revenue is trending above your target.</p><Sparkles className="mt-2 h-4 w-4 text-[#2459C9]" /></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [activeSection, setActiveSection] = useState<LandingSection>("home");

  useEffect(() => {
    let frameId = 0;

    const updateActiveSection = () => {
      frameId = 0;

      if (window.scrollY <= 2) {
        setActiveSection("home");
        return;
      }

      const reachedBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;

      if (reachedBottom) {
        setActiveSection("contact");
        return;
      }

      const marker = 160;
      let currentSection: LandingSection = "home";

      for (const id of [...landingSections].reverse()) {
        const section = document.getElementById(id);
        if (!section) continue;

        const rect = section.getBoundingClientRect();
        if (rect.top <= marker && rect.bottom > marker) {
          currentSection = id;
          break;
        }
      }

      setActiveSection(currentSection);
    };

    const handleScroll = () => {
      if (!frameId) {
        frameId = window.requestAnimationFrame(updateActiveSection);
      }
    };

    updateActiveSection();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, []);

  const getNavClass = (section: LandingSection) =>
    activeSection === section
      ? "cursor-pointer font-semibold text-[#2459C9] transition-colors duration-200"
      : "cursor-pointer font-medium text-[#526079] transition-colors duration-200 hover:text-[#2459C9]";

  return (
    <div className={`[&_a]:cursor-pointer [&_button]:cursor-pointer [&_button:disabled]:cursor-not-allowed [&_input]:cursor-text min-h-screen scroll-smooth bg-white text-[#17233B]`}>
      <header className="sticky top-0 z-10 bg-white/90 shadow-sm shadow-[#17233B]/5 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <Logo size="sm" />
          <nav className="hidden items-center gap-8 text-[15px] text-[#526079] md:flex" aria-label="Primary navigation">
            {landingSections.map((section) => (
              <Link
                key={section}
                className={getNavClass(section)}
                href={`#${section}`}
                onClick={() => setActiveSection(section)}
              >
                {section.charAt(0).toUpperCase() + section.slice(1)}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3"><Link href="/login" className="rounded-full px-3 py-2 text-[15px] font-medium text-[#17233B] hover:bg-[#F5F7FB]">Sign in</Link><Link href="/register" className="rounded-full bg-[#2459C9] px-5 py-2.5 text-[15px] font-semibold text-white hover:bg-[#1B479F]">Get started</Link></div>
        </div>
      </header>
      <main>
        <section id="home" className="relative scroll-mt-16 overflow-hidden bg-gradient-to-br from-[#2E66D8] via-[#1F4AA3] to-[#142F6B]">
          <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 sm:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:px-10 lg:py-24">
            <div className="max-w-xl"><span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-medium text-[#DCE7FF]"><Sparkles className="h-3.5 w-3.5" /> Business Analytics &amp; Decision Support</span><h1 className="mt-6 text-4xl font-semibold leading-[1.12] tracking-tight text-white sm:text-6xl">Turn your business data into better <span>decisions</span></h1><p className="mt-6 text-lg leading-8 text-[#DCE7FF]">BizPulse helps you analyze, understand and predict your business performance with powerful analytics, intelligent insights and data-driven recommendations.</p><div className="mt-9 flex flex-col gap-3 sm:flex-row"><Link href="/register" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-7 text-base font-semibold text-[#1F4AA3] shadow-lg shadow-[#0B1E4A]/30 hover:bg-[#F1F5FC]">Get started <ArrowUpRight className="h-4 w-4" /></Link><Link href="/login" className="inline-flex h-12 items-center justify-center rounded-full bg-white/10 px-7 text-base font-semibold text-white hover:bg-white/20">Sign in</Link></div></div>
            <DashboardPreview />
          </div>
          <Wave className="relative -mb-px text-white" />
        </section>
        <section id="features" className="scroll-mt-16 bg-white px-5 py-16 sm:px-8 lg:px-10 lg:py-20"><div className="mx-auto max-w-2xl text-center"><p className="text-sm text-[#2459C9]">Built for better decisions</p><h2 className="mt-4 text-2xl font-semibold tracking-tight text-[#17233B] sm:text-4xl">Everything You Need for Smarter Business Decisions</h2><p className="mt-4 text-lg leading-8 text-[#526079]">From data integration to intelligent insights, BizPulse gives you the tools to turn complex data into clear, actionable decisions.</p></div><div className="mx-auto mt-12 grid max-w-7xl gap-4 sm:grid-cols-2 lg:grid-cols-5">{features.map(([title, description, Icon]) => <article key={title} className="rounded-3xl bg-white p-6 shadow-xl shadow-[#2459C9]/10"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2E66D8] to-[#1F4AA3] text-white"><Icon className="h-5 w-5" /></div><h3 className="mt-6 text-base font-semibold text-[#17233B]">{title}</h3><p className="mt-3 text-sm leading-6 text-[#526079]">{description}</p></article>)}</div></section>
        <Wave className="bg-white text-[#F1F5FC]" />
        <section id="about" className="scroll-mt-16 bg-[#F1F5FC] px-5 py-12 sm:px-8 lg:px-10 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-[#17233B] sm:text-4xl">About BizPulse</h2>
              <p className="mt-4 text-base leading-7 text-[#526079]">BizPulse is a business intelligence and decision support platform. It aims to help business owners understand their own data and make better informed decisions.</p>
            </div>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <article className="rounded-3xl bg-white p-7 shadow-lg shadow-[#2459C9]/10">
                <h3 className="text-base font-semibold text-[#17233B]">The problem</h3>
                <p className="mt-3 text-sm leading-6 text-[#526079]">Sales, stock and expense records often sit in separate spreadsheets, which makes it hard to see how a business is really doing.</p>
              </article>
              <article className="rounded-3xl bg-white p-7 shadow-lg shadow-[#2459C9]/10">
                <h3 className="text-base font-semibold text-[#17233B]">Our approach</h3>
                <p className="mt-3 text-sm leading-6 text-[#526079]">BizPulse is designed to bring that data into one workspace and turn it into reports, forecasts, anomaly alerts and recommendations.</p>
              </article>
              <article className="rounded-3xl bg-white p-7 shadow-lg shadow-[#2459C9]/10">
                <h3 className="text-base font-semibold text-[#17233B]">Human verification</h3>
                <p className="mt-3 text-sm leading-6 text-[#526079]">An analyst invited by the business reviews the findings, so advice can be checked against real business conditions before anyone acts on it.</p>
              </article>
            </div>
          </div>
        </section>
        <Wave className="bg-[#F1F5FC] text-white" />
        <section id="contact" className="scroll-mt-16 bg-white px-5 py-12 sm:px-8 lg:px-10 lg:py-20">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div>
              <p className="text-sm text-[#2459C9]">Contact</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#17233B] sm:text-4xl">Let&apos;s Talk</h2>
              <p className="mt-4 max-w-md text-base leading-7 text-[#526079]">
                Have questions about BizPulse or want to learn how it can support your business decisions? Get in touch with our team.
              </p>
              <div className="mt-7 space-y-3">
                <a href="mailto:support@bizpulse.com" className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm hover:border-[#2459C9]">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#2459C9]">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#526079]">Email</p>
                    <p className="mt-1 text-sm font-semibold text-[#17233B]">support@bizpulse.com</p>
                  </div>
                </a>
                <a href="tel:+9779800000000" className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm hover:border-[#2459C9]">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#2459C9]">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#526079]">Phone</p>
                    <p className="mt-1 text-sm font-semibold text-[#17233B]">+977 9800000000</p>
                  </div>
                </a>
                <div className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#2459C9]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#526079]">Location</p>
                    <p className="mt-1 text-sm font-semibold text-[#17233B]">Inaruwa, Nepal</p>
                  </div>
                </div>
              </div>
            </div>
            <form className="rounded-3xl bg-white p-5 shadow-2xl shadow-[#2459C9]/15 sm:p-8" onSubmit={(event) => event.preventDefault()}>
              <h3 className="text-xl font-semibold text-[#17233B]">Send us a message</h3>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-[#263445]" htmlFor="contact-name">
                  Full Name
                  <input id="contact-name" name="name" type="text" required className="mt-2 h-11 w-full rounded-xl border border-transparent bg-[#F1F5FC] px-3 text-sm font-normal text-[#17233B] outline-none focus:border-[#2459C9] focus:bg-white" />
                </label>
                <label className="text-sm font-medium text-[#263445]" htmlFor="contact-email">
                  Email Address
                  <input id="contact-email" name="email" type="email" required className="mt-2 h-11 w-full rounded-xl border border-transparent bg-[#F1F5FC] px-3 text-sm font-normal text-[#17233B] outline-none focus:border-[#2459C9] focus:bg-white" />
                </label>
              </div>
              <label className="mt-4 block text-sm font-medium text-[#263445]" htmlFor="contact-subject">
                Subject
                <input id="contact-subject" name="subject" type="text" required className="mt-2 h-11 w-full rounded-xl border border-transparent bg-[#F1F5FC] px-3 text-sm font-normal text-[#17233B] outline-none focus:border-[#2459C9] focus:bg-white" />
              </label>
              <label className="mt-4 block text-sm font-medium text-[#263445]" htmlFor="contact-message">
                Message
                <textarea id="contact-message" name="message" required rows={4} className="mt-2 w-full resize-none rounded-xl border border-transparent bg-[#F1F5FC] px-3 py-3 text-sm font-normal text-[#17233B] outline-none focus:border-[#2459C9] focus:bg-white" />
              </label>
              <button type="submit" className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-[#2459C9] px-7 text-sm font-semibold text-white shadow-lg shadow-[#2459C9]/25 hover:bg-[#1B479F]">Send Message</button>
            </form>
          </div>
        </section>
      </main>
      <Wave className="bg-white text-[#142F6B]" />
      <footer className="bg-[#142F6B]"><div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr] lg:px-10"><div><Logo size="sm" className="[&>span]:text-white [&>span>span]:text-[#BFD3FF] [&>div]:bg-white/15" /><p className="mt-4 max-w-xs text-sm leading-6 text-[#BFD3FF]">Business analytics and decision support for teams that want to move with clarity.</p></div><div><p className="text-sm font-semibold text-white">Product</p><div className="mt-4 flex flex-col gap-3 text-sm text-[#BFD3FF]"><Link href="#home" className="hover:text-white">Home</Link><Link href="#features" className="hover:text-white">Features</Link><Link href="#about" className="hover:text-white">About</Link><Link href="#contact" className="hover:text-white">Contact</Link></div></div><div><p className="text-sm font-semibold text-white">Support &amp; legal</p><div className="mt-4 flex flex-col gap-3 text-sm text-[#BFD3FF]"><span>Privacy Policy</span><span>Terms of Service</span></div></div></div><div className="border-t border-white/10 px-5 py-5 text-center text-xs text-[#BFD3FF] sm:px-8">© {new Date().getFullYear()} BizPulse. All rights reserved.</div></footer>
    </div>
  );
}