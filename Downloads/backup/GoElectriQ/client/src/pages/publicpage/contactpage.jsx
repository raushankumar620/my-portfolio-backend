import {
  Phone,
  Mail,
  MapPin,
  ChevronDown,
  MessageSquare,
  Clock3,
  ArrowRight,
} from 'lucide-react';
import { useState } from 'react';

export default function ContactPage() {
  const [openFaq, setOpenFaq] = useState(null);

  const contactMethods = [
    {
      title: 'Phone Support',
      value: '+91 98765 43210',
      subText: '24/7 customer support',
      href: 'tel:+919876543210',
      icon: Phone,
      iconClasses:
        'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    },
    {
      title: 'Email Us',
      value: 'support@goelectrq.com',
      subText: 'Typical response in 24h',
      href: 'mailto:support@goelectrq.com',
      icon: Mail,
      iconClasses:
        'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300',
    },
    {
      title: 'Visit Office',
      value: '123 Green Avenue, Jaipur',
      subText: 'Rajasthan - 302017',
      href: '#',
      icon: MapPin,
      iconClasses:
        'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    },
  ];

  const faqs = [
    {
      question: 'How do I book an electric cab?',
      answer:
        'Choose your ride type, add pickup and destination, then confirm your ride in just a few steps.',
    },
    {
      question: 'What are the payment options?',
      answer: 'We accept UPI, debit/credit cards, digital wallets, and cash.',
    },
    {
      question: 'Are cabs available 24/7?',
      answer: 'Yes, our electric cabs are available 24/7 across active routes.',
    },
    {
      question: 'How soon can I expect a confirmation?',
      answer: 'Ride confirmations are usually instant, depending on driver availability.',
    },
  ];

  return (
    <section className="relative min-h-screen overflow-hidden bg-gradient-to-b from-slate-100 via-cyan-50 to-emerald-50 px-4 py-12 text-slate-900 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 dark:text-slate-100 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute -left-20 top-16 h-72 w-72 rounded-full bg-emerald-300/30 blur-3xl dark:bg-emerald-500/10" />
      <div className="pointer-events-none absolute -right-16 bottom-10 h-80 w-80 rounded-full bg-cyan-300/30 blur-3xl dark:bg-cyan-500/10" />

      <div className="relative mx-auto max-w-7xl">
        <div className="mb-8 rounded-3xl border border-white/60 bg-white/75 p-6 shadow-xl shadow-slate-300/40 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/70 dark:shadow-black/30 sm:mb-10 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                <MessageSquare size={14} />
                Contact GoElectriQ
              </p>
              <h1 className="text-3xl font-bold leading-tight text-slate-900 dark:text-white sm:text-4xl">
                We are here whenever your ride needs support.
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-slate-600 dark:text-slate-300 sm:text-base">
                Reach out for bookings, account help, partner onboarding, or any query related to your electric cab rides.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center sm:min-w-60">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-400/20 dark:bg-emerald-500/10">
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300">24/7</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">Live Support</p>
              </div>
              <div className="rounded-2xl border border-cyan-200 bg-cyan-50 p-3 dark:border-cyan-400/20 dark:bg-cyan-500/10">
                <p className="text-lg font-bold text-cyan-700 dark:text-cyan-300">&lt; 24h</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">Email Reply</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/70 bg-white/80 p-6 shadow-2xl shadow-slate-300/30 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/70 dark:shadow-black/30 sm:p-8">
            <h2 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white">Contact Information</h2>

            <div className="space-y-4">
              {contactMethods.map((item) => {
                const Icon = item.icon;

                return (
                  <a
                    key={item.title}
                    href={item.href}
                    className="group flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white/90 p-4 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-lg dark:border-slate-700 dark:bg-slate-900/70 dark:hover:border-emerald-500/40"
                  >
                    <span className={`rounded-xl p-3 ${item.iconClasses}`}>
                      <Icon size={20} />
                    </span>

                    <span className="flex-1">
                      <span className="block text-sm font-semibold text-slate-700 dark:text-slate-200">{item.title}</span>
                      <span className="mt-0.5 block text-base font-bold text-slate-900 dark:text-white">{item.value}</span>
                      <span className="mt-0.5 block text-sm text-slate-500 dark:text-slate-400">{item.subText}</span>
                    </span>

                    <ArrowRight
                      size={18}
                      className="mt-1 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-emerald-500"
                    />
                  </a>
                );
              })}
            </div>

            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-amber-200/90 bg-amber-50/80 p-4 text-sm text-amber-900 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-100">
              <Clock3 size={18} className="shrink-0" />
              Peak hours mein response thoda delay ho sakta hai, but hum aapko priority support dete hain.
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="rounded-3xl border border-white/70 bg-white/80 p-6 shadow-2xl shadow-slate-300/30 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/70 dark:shadow-black/30 sm:p-8">
              <h2 className="mb-5 text-2xl font-bold text-slate-900 dark:text-white">Frequently Asked Questions</h2>

              <div className="space-y-3">
                {faqs.map((faq, index) => {
                  const isOpen = openFaq === index;

                  return (
                    <div
                      key={faq.question}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white/90 dark:border-slate-700 dark:bg-slate-900/60"
                    >
                      <button
                        onClick={() => setOpenFaq(isOpen ? null : index)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <span className="font-medium text-slate-800 dark:text-slate-100">{faq.question}</span>
                        <ChevronDown
                          size={18}
                          className={`shrink-0 text-slate-500 transition-transform dark:text-slate-300 ${isOpen ? 'rotate-180' : ''}`}
                        />
                      </button>

                      {isOpen && <div className="border-t border-slate-200 px-4 py-3 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">{faq.answer}</div>}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-cyan-500 p-6 text-center shadow-xl shadow-emerald-700/30 sm:p-7">
              <h3 className="text-2xl font-bold text-white">Need Immediate Help?</h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-emerald-50 sm:text-base">
                Quick assistance ke liye direct call karein ya detailed issue ke liye email bhejein.
              </p>

              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <a
                  href="tel:+919876543210"
                  className="rounded-xl bg-white px-5 py-2.5 font-semibold text-emerald-700 transition hover:bg-emerald-50"
                >
                  Call Now
                </a>
                <a
                  href="mailto:support@goelectrq.com"
                  className="rounded-xl border border-white/70 bg-white/10 px-5 py-2.5 font-semibold text-white transition hover:bg-white/20"
                >
                  Email Us
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}