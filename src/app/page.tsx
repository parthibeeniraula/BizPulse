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

function DashboardPreview() {
  const metrics = [
    ["Revenue", "$84.2k", "+12.4%", TrendingUp],
    ["Expenses", "$28.6k", "-4.2%", Activity],
    ["Customers", "2,840", "+8.1%", Users],
  ] as const;

  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="relative overflow-hidden rounded-2xl border border-[#CBD5E1] bg-[#F7F9FC] p-3 shadow-xl shadow-[#172B4D]/10">
        <div className="flex min-h-[410px] overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#EDF1F7]">
          <div className="hidden w-16 shrink-0 flex-col items-center gap-6 bg-[#172B4D] py-5 text-white sm:flex">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#426B9A]"><Activity className="h-4 w-4" /></div>
            <BarChart3 className="h-4 w-4 text-blue-200" />
            <Users className="h-4 w-4 text-blue-200" />
            <ShieldCheck className="h-4 w-4 text-blue-200" />
          </div>
          <div className="min-w-0 flex-1 p-4 sm:p-6">
            <div className="flex items-start justify-between">
              <div><p className="text-xs font-medium text-[#64748B]">BizPulse analytics</p><h3 className="mt-1 text-lg font-semibold text-[#172033]">Business overview</h3></div>
              <span className="rounded-full bg-[#DCE3EC] px-2.5 py-1 text-[10px] font-medium text-[#426B9A]">Sample data</span>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
              {metrics.map(([label, value, change, Icon]) => <div key={label} className="rounded-xl border border-[#CBD5E1] bg-[#F7F9FC] p-3"><Icon className="h-4 w-4 text-[#426B9A]" /><p className="mt-3 text-[10px] text-[#64748B]">{label}</p><p className="mt-1 text-sm font-semibold text-[#172033] sm:text-base">{value}</p><p className="mt-1 text-[10px] font-medium text-[#16A34A]">{change}</p></div>)}
            </div>
            <div className="mt-4 rounded-xl border border-[#CBD5E1] bg-[#F7F9FC] p-4">
              <div className="flex items-center justify-between"><div><p className="text-xs font-semibold text-[#172033]">Revenue trend</p><p className="mt-1 text-[10px] text-[#64748B]">Illustrative monthly performance</p></div><LineChart className="h-4 w-4 text-[#426B9A]" /></div>
              <svg viewBox="0 0 500 130" className="mt-4 h-24 w-full" role="img" aria-label="Illustrative rising revenue trend">
                <path d="M0 110H500M0 70H500M0 30H500" stroke="#CBD5E1" strokeWidth="1" />
                <path d="M0 102C45 98 54 88 92 92S143 63 182 72s48-18 83-16 42 21 79 5 54-41 80-33 42-9 76-20" fill="none" stroke="#426B9A" strokeLinecap="round" strokeWidth="4" />
              </svg>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#CBD5E1] bg-[#F7F9FC] p-3"><p className="text-[10px] font-semibold text-[#172033]">Expense breakdown</p><div className="mt-3 flex items-center gap-3"><div className="h-12 w-12 rounded-full border-[10px] border-[#426B9A] border-r-[#DCE3EC] border-b-[#273F5D]" /><div className="text-[10px] text-[#64748B]"><p>Operations <b className="text-[#172033]">52%</b></p><p className="mt-1">Other <b className="text-[#172033]">48%</b></p></div></div></div>
              <div className="rounded-xl border border-[#CBD5E1] bg-[#F7F9FC] p-3"><p className="text-[10px] font-semibold text-[#172033]">Latest insight</p><p className="mt-3 text-[10px] leading-5 text-[#64748B]">Revenue is trending above your target.</p><Sparkles className="mt-2 h-4 w-4 text-[#426B9A]" /></div>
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
      ? "cursor-pointer font-semibold text-[#426B9A] transition-colors duration-200"
      : "cursor-pointer font-medium text-[#64748B] transition-colors duration-200 hover:text-[#2563EB]";

  return (
    <div className="[&_a]:cursor-pointer [&_button]:cursor-pointer [&_button:disabled]:cursor-not-allowed [&_input]:cursor-text min-h-screen scroll-smooth bg-[#E8EDF5] text-[#172033]">
      <header className="sticky top-0 z-10 border-b border-[#CBD5E1] bg-[#E8EDF5]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <Logo size="sm" />
          <nav className="hidden items-center gap-8 text-[15px] text-[#64748B] md:flex" aria-label="Primary navigation">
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
          <div className="flex items-center gap-2 sm:gap-3"><Link href="/login" className="rounded-lg px-3 py-2 text-[15px] font-medium text-[#172B4D] hover:bg-[#DCE3EC]">Sign in</Link><Link href="/register" className="rounded-lg bg-[#172B4D] px-4 py-2.5 text-[15px] font-semibold text-white hover:bg-[#273F5D]">Get started</Link></div>
        </div>
      </header>
      <main>
        <section id="home" className="scroll-mt-16 overflow-hidden bg-[#E8EDF5]">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.9fr_1.1fr] lg:px-10 lg:py-32">
            <div className="max-w-xl"><span className="inline-flex items-center gap-2 rounded-full bg-[#DCE3EC] px-3 py-1.5 text-xs font-semibold text-[#426B9A]"><Sparkles className="h-3.5 w-3.5" /> Business Analytics &amp; Decision Support</span><h1 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-tight text-[#172B4D] sm:text-6xl">Turn your business data into better <span className="text-[#2563EB]">decisions</span></h1><p className="mt-6 text-lg leading-8 text-[#64748B]">BizPulse helps you analyze, understand and predict your business performance with powerful analytics, intelligent insights and data-driven recommendations.</p><div className="mt-9 flex flex-col gap-3 sm:flex-row"><Link href="/register" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#172B4D] px-6 text-base font-semibold text-white hover:bg-[#273F5D]">Get started <ArrowUpRight className="h-4 w-4" /></Link><Link href="/login" className="inline-flex h-12 items-center justify-center rounded-lg border border-[#CBD5E1] bg-[#F7F9FC] px-6 text-base font-semibold text-[#172B4D] hover:border-[#426B9A] hover:bg-[#DCE3EC]">Sign in</Link></div></div>
            <DashboardPreview />
          </div>
        </section>
        <section id="features" className="scroll-mt-16 bg-[#DCE3EC] px-5 py-20 sm:px-8 lg:px-10 lg:py-28"><div className="mx-auto max-w-2xl text-center"><p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#426B9A]">Built for better decisions</p><h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#172B4D] sm:text-4xl">Everything You Need for Smarter Business Decisions</h2><p className="mt-4 text-lg leading-8 text-[#64748B]">From data integration to intelligent insights, BizPulse gives you the tools to turn complex data into clear, actionable decisions.</p></div><div className="mx-auto mt-12 grid max-w-7xl gap-4 sm:grid-cols-2 lg:grid-cols-5">{features.map(([title, description, Icon]) => <article key={title} className="rounded-2xl border border-[#CBD5E1] bg-[#F7F9FC] p-6 transition hover:-translate-y-1 hover:border-[#426B9A] hover:shadow-md"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCE3EC] text-[#426B9A]"><Icon className="h-5 w-5" /></div><h3 className="mt-6 text-base font-semibold text-[#172033]">{title}</h3><p className="mt-3 text-sm leading-6 text-[#64748B]">{description}</p></article>)}</div></section>
        <section id="about" className="scroll-mt-16 bg-[#E8EDF5] px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 rounded-2xl bg-[#172B4D] px-6 py-10 text-white sm:px-10 lg:flex-row lg:items-center lg:justify-between lg:px-12">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#93B4D6]">Make every signal count</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Ready to Transform Your Data Into Business Value?</h2>
              <p className="mt-4 text-base leading-7 text-blue-100">Join BizPulse and start making smarter, faster business decisions.</p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link href="/login" className="inline-flex h-11 items-center justify-center rounded-lg border border-white/25 px-5 text-sm font-semibold text-white hover:bg-white/10">Sign in</Link>
              <Link href="/register" className="inline-flex h-11 items-center justify-center rounded-lg bg-[#F7F9FC] px-5 text-sm font-semibold text-[#172B4D] hover:bg-white">Get started</Link>
            </div>
          </div>
        </section>
        <section id="contact" className="scroll-mt-16 bg-[#DCE3EC] px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#426B9A]">Contact</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#172B4D] sm:text-4xl">Let&apos;s Talk</h2>
              <p className="mt-4 max-w-md text-base leading-7 text-[#64748B]">
                Have questions about BizPulse or want to learn how it can support your business decisions? Get in touch with our team.
              </p>
              <div className="mt-7 space-y-3">
                <a href="mailto:support@bizpulse.com" className="flex items-center gap-4 rounded-xl border border-[#CBD5E1] bg-[#F7F9FC] p-4 hover:border-[#426B9A]">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8EDF5] text-[#426B9A]">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#64748B]">Email</p>
                    <p className="mt-1 text-sm font-semibold text-[#172033]">support@bizpulse.com</p>
                  </div>
                </a>
                <a href="tel:+9779800000000" className="flex items-center gap-4 rounded-xl border border-[#CBD5E1] bg-[#F7F9FC] p-4 hover:border-[#426B9A]">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8EDF5] text-[#426B9A]">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#64748B]">Phone</p>
                    <p className="mt-1 text-sm font-semibold text-[#172033]">+977 9800000000</p>
                  </div>
                </a>
                <div className="flex items-center gap-4 rounded-xl border border-[#CBD5E1] bg-[#F7F9FC] p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8EDF5] text-[#426B9A]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#64748B]">Location</p>
                    <p className="mt-1 text-sm font-semibold text-[#172033]">Inaruwa, Nepal</p>
                  </div>
                </div>
              </div>
            </div>
            <form className="rounded-2xl border border-[#CBD5E1] bg-[#F7F9FC] p-5 sm:p-7" onSubmit={(event) => event.preventDefault()}>
              <h3 className="text-xl font-semibold text-[#172033]">Send us a message</h3>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-[#263445]" htmlFor="contact-name">
                  Full Name
                  <input id="contact-name" name="name" type="text" required placeholder="Your full name" className="mt-2 h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm font-normal text-[#172033] outline-none placeholder:text-[#94A3B8] focus:border-[#426B9A]" />
                </label>
                <label className="text-sm font-medium text-[#263445]" htmlFor="contact-email">
                  Email Address
                  <input id="contact-email" name="email" type="email" required placeholder="you@example.com" className="mt-2 h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm font-normal text-[#172033] outline-none placeholder:text-[#94A3B8] focus:border-[#426B9A]" />
                </label>
              </div>
              <label className="mt-4 block text-sm font-medium text-[#263445]" htmlFor="contact-subject">
                Subject
                <input id="contact-subject" name="subject" type="text" required placeholder="How can we help?" className="mt-2 h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm font-normal text-[#172033] outline-none placeholder:text-[#94A3B8] focus:border-[#426B9A]" />
              </label>
              <label className="mt-4 block text-sm font-medium text-[#263445]" htmlFor="contact-message">
                Message
                <textarea id="contact-message" name="message" required rows={4} placeholder="Tell us about your question or requirements" className="mt-2 w-full resize-none rounded-lg border border-[#CBD5E1] bg-white px-3 py-3 text-sm font-normal text-[#172033] outline-none placeholder:text-[#94A3B8] focus:border-[#426B9A]" />
              </label>
              <button type="submit" className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-[#172B4D] px-5 text-sm font-semibold text-white hover:bg-[#273F5D]">Send Message</button>
            </form>
          </div>
        </section>
      </main>
      <footer className="border-t border-[#CBD5E1] bg-[#E8EDF5]"><div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr] lg:px-10"><div><Logo size="sm" /><p className="mt-4 max-w-xs text-sm leading-6 text-[#64748B]">Business analytics and decision support for teams that want to move with clarity.</p></div><div><p className="text-sm font-semibold text-[#172033]">Product</p><div className="mt-4 flex flex-col gap-3 text-sm text-[#64748B]"><Link href="#home" className="hover:text-[#2563EB]">Home</Link><Link href="#features" className="hover:text-[#2563EB]">Features</Link><Link href="#about" className="hover:text-[#2563EB]">About</Link><Link href="#contact" className="hover:text-[#2563EB]">Contact</Link></div></div><div><p className="text-sm font-semibold text-[#172033]">Support &amp; legal</p><div className="mt-4 flex flex-col gap-3 text-sm text-[#64748B]"><span>Privacy Policy</span><span>Terms of Service</span></div></div></div><div className="border-t border-[#CBD5E1] px-5 py-5 text-center text-xs text-[#64748B] sm:px-8">© {new Date().getFullYear()} BizPulse. All rights reserved.</div></footer>
    </div>
  );
}
