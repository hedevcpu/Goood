/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Shield, BarChart3, Radio, RefreshCw, Star, Zap, ChevronRight, Send, HelpCircle, Loader2, Mail } from 'lucide-react';
import { useToast } from './NotificationToast.js';

interface LandingPageProps {
  onNavigate: (view: string) => void;
}

export default function LandingPage({ onNavigate }: LandingPageProps) {
  const { showToast } = useToast();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);

  const features = [
    {
      icon: Shield,
      title: 'Military-Grade Encryption',
      description: 'End-to-end payload signature seals with RSA token signatures. Keeping transaction identities fully fortified.',
    },
    {
      icon: BarChart3,
      title: 'Advanced Analytics',
      description: 'Staggering visual charts powered by multi-metric triggers showing live conversion flows instantly.',
    },
    {
      icon: Radio,
      title: 'Real-Time Webhooks',
      description: 'Dispatches critical state updates back to your target environment in under 12 milliseconds flat.',
    },
    {
      icon: RefreshCw,
      title: 'Hot Database Syncs',
      description: 'Seamless caching adapters mapping directly into MongoDB cluster rings without latency drops.',
    },
  ];

  const pricingPlans = [
    {
      id: 'starter',
      name: 'Starter Tier',
      description: 'Perfect for local hackers and single-developer prototypes.',
      price: billingCycle === 'monthly' ? 19 : 15,
      features: ['Up to 5,000 active users', '3 core database vaults', 'JWT Auth handshakes', 'Email assistance Support'],
      highlighted: false,
    },
    {
      id: 'pro',
      name: 'Pro Engine',
      description: 'The standard layer for fast growing businesses and setups.',
      price: billingCycle === 'monthly' ? 49 : 39,
      features: ['Up to 50,000 active users', 'Unlimited secure databases', 'Admin visual auditing views', 'Priority SLA 2H response support'],
      highlighted: true,
    },
    {
      id: 'enterprise',
      name: 'Enterprise Apex',
      description: 'Configured for high performance scaling above millions.',
      price: billingCycle === 'monthly' ? 299 : 239,
      features: ['Unlimited monthly active users', 'Dedicated cluster adapters', 'White-labeled user logins', 'Custom 24/7 dedicated system managers'],
      highlighted: false,
    },
  ];

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.subject || !contactForm.message) {
      showToast('Please fill out all contact fields before submitting.', 'error');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/support/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm),
      });
      const data = await res.json();

      if (data.success) {
        showToast('Inquiry sent successfully! Our founding crew will respond in under an hour.', 'success');
        setContactForm({ name: '', email: '', subject: '', message: '' });
      } else {
        showToast(data.error || 'Failed to send inquiry.', 'error');
      }
    } catch (err) {
      showToast('Network error, please verify environment is live.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen selection:bg-indigo-600/30 selection:text-indigo-200">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-20 pb-24 md:pt-28 md:pb-36 border-b border-slate-900">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(79,70,229,0.15),transparent_50%)]"></div>
        <div className="absolute top-1/4 left-10 h-72 w-72 rounded-full bg-purple-600/10 blur-[80px]"></div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 px-3.5 py-1.5 text-xs font-semibold text-indigo-400 mb-6"
          >
            <Zap className="h-3 w-3 animate-pulse" />
            Apex Release Version 2.4 is Live
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight"
          >
            Streamline SaaS Pipelines with{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-indigo-300 bg-clip-text text-transparent">
              Apex Core Engine
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 text-lg sm:text-xl text-slate-400 max-w-3xl mx-auto font-normal leading-relaxed"
          >
            A modular master SaaS scaffold backed by JWT security gates, robust simulated cluster models, profile configurations, and blazing fast dark glassmorphism analytics dashboard.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={() => onNavigate('signup')}
              className="w-full sm:w-auto rounded-xl bg-indigo-600 px-6 py-3.5 text-base font-semibold text-white shadow-xl shadow-indigo-600/20 hover:bg-indigo-500 hover:shadow-indigo-600/30 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              Start For Free
              <ChevronRight className="h-4.5 w-4.5" />
            </button>
            <button
              onClick={() => {
                const plansSection = document.getElementById('pricing-grid');
                if (plansSection) plansSection.scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full sm:w-auto rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 px-6 py-3.5 text-base font-semibold text-slate-300 hover:text-white transition-all cursor-pointer"
            >
              Explore Tiers Pricing
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-16 border border-slate-800/80 rounded-2xl bg-slate-950/40 p-2.5 shadow-2.5xl backdrop-blur-sm max-w-5xl mx-auto overflow-hidden group"
          >
            <div className="relative rounded-xl overflow-hidden border border-slate-900 bg-slate-950">
              <div className="flex items-center justify-between border-b border-slate-900 px-4 py-3 bg-slate-900/10">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-rose-500/70"></div>
                  <div className="h-3 w-3 rounded-full bg-amber-500/70"></div>
                  <div className="h-3 w-3 rounded-full bg-emerald-500/70"></div>
                </div>
                <div className="text-xs text-slate-500 font-mono tracking-wide">
                  saas-apex-terminal ~ active_session
                </div>
                <div className="w-10"></div>
              </div>
              <div className="p-4 sm:p-6 text-left font-mono text-sm leading-relaxed text-slate-300 bg-gradient-to-b from-slate-950 to-slate-950/90 overflow-x-auto min-h-[160px]">
                <p className="text-indigo-400"># Initializing modular SaaS infrastructure adapters...</p>
                <p className="text-slate-500 mt-1">[System] Cluster size: 3 clusters active. Node: us-east-4a [Online]</p>
                <p className="text-slate-400 mt-2">
                  $ curl -X POST https://apex-core.io/api/v1/decryption-signature \
                </p>
                <p className="text-emerald-400 pl-4 mt-0.5">
                  -H &quot;Authorization: Bearer jwt_apex_token_signed_128&quot;
                </p>
                <p className="text-emerald-400 pl-4">
                  -d &quot;&#123; &apos;payload&apos;: &apos;saas_production_ready_state&apos; &#125;&quot;
                </p>
                <div className="border border-slate-800 text-slate-400 p-2.5 rounded-lg bg-slate-900/30 mt-3 text-xs leading-5">
                  &#123; &quot;success&quot;: true, &quot;latency&quot;: &quot;4.8ms&quot;, &quot;role&quot;: &quot;premium_member&quot;, &quot;vaults_active&quot;: 12 &#125;
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. FEATURES GRID */}
      <section className="py-20 md:py-28 border-b border-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl font-extrabold tracking-tight text-white mb-4">
              Designed For High performance scale
            </h2>
            <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
              Every detail is optimized for responsiveness, visual delight, secure credential containment, and zero redundant asset lag.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feat, idx) => {
              const IconComp = feat.icon;
              return (
                <div
                  key={idx}
                  className="group rounded-2xl border border-slate-900 hover:border-slate-800/80 bg-slate-950 p-6 shadow-md hover:shadow-xl hover:translate-y-[-2px] transition-all duration-300"
                >
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                    <IconComp className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-100 group-hover:text-white transition-colors">
                    {feat.title}
                  </h3>
                  <p className="mt-3 text-sm text-slate-400 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. TESTIMONIAL PANEL */}
      <section className="py-20 md:py-24 bg-gradient-to-b from-slate-950 via-slate-900/10 to-slate-950 border-b border-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-center gap-2 max-w-4xl mx-auto text-center">
            <div className="flex items-center gap-1 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <p className="text-xl sm:text-2xl font-serif text-slate-200 tracking-wide leading-relaxed italic">
              &quot;Apex SaaS has completely restructured how we deploy our telemetry pipelines. We scaled our JWT authenticating system to over 140K clients in less than a week without bottlenecking our Redis clusters once.&quot;
            </p>
            <div className="mt-6">
              <span className="font-bold text-slate-100 block">Devon Larson</span>
              <span className="text-xs text-indigo-400 font-mono tracking-wider mt-0.5 uppercase">
                VP of Technology, Synapse Dynamics
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PRICING GRID */}
      <section id="pricing-grid" className="py-20 md:py-28 border-b border-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl font-extrabold tracking-tight text-white mb-4">
              Flexible Tiers, Flat Pricing Model
            </h2>
            <p className="text-slate-400 text-base sm:text-lg mb-8 leading-relaxed">
              Always predictable billing cycles. Cancel, upgrade, or downgrade tiers instantly.
            </p>

            {/* Switch Toggle */}
            <div className="inline-flex items-center border border-slate-800 bg-slate-950 p-1 rounded-xl">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  billingCycle === 'monthly' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Monthly Plan
              </button>
              <button
                onClick={() => setBillingCycle('yearly')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  billingCycle === 'yearly' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Yearly Plan (-20%)
              </button>
            </div>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-3 max-w-6xl mx-auto">
            {pricingPlans.map((plan) => (
              <div
                key={plan.id}
                className={`relative rounded-3xl p-8 flex flex-col border ${
                  plan.highlighted
                    ? 'border-indigo-500 bg-slate-900/30 shadow-[0_0_30px_rgba(79,70,229,0.15)] ring-1 ring-indigo-400/30'
                    : 'border-slate-800/80 bg-slate-950/80 shadow-md'
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute top-0 right-8 -translate-y-1/2 rounded-full bg-indigo-600 px-3 py-1 text-2xs font-extrabold text-white uppercase tracking-wider">
                    Most Popular Choice
                  </div>
                )}

                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                  <p className="text-xs text-slate-400 min-h-[32px] leading-relaxed mb-4">
                    {plan.description}
                  </p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-extrabold text-slate-50">${plan.price}</span>
                    <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">
                      / {billingCycle === 'monthly' ? 'month' : 'year'}
                    </span>
                  </div>
                </div>

                <ul className="space-y-3.5 mb-10 text-sm text-slate-300 flex-1 border-t border-slate-900/60 pt-6">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-2.5">
                      <Zap className="h-4 w-4 text-indigo-400 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => onNavigate('signup')}
                  className={`w-full py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    plan.highlighted
                      ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-slate-700'
                  }`}
                >
                  Acquire Tier License
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CONTACT FORM SECTION */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-start max-w-5xl mx-auto">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-white mb-4">
                Let&apos;s Architect Your Custom Integrations
              </h2>
              <p className="text-slate-400 text-sm sm:text-base mb-6 leading-relaxed">
                Connect directly with our engineering and founding team for premium white-label setups, bespoke MongoDB adapter hooks, or cluster configurations.
              </p>

              <div className="space-y-5 text-sm">
                <div className="flex items-center gap-3.5 text-slate-350">
                  <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-slate-900 border border-slate-800 text-indigo-400 shrink-0">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase font-mono font-bold tracking-wider leading-none">Sales Desk Email</p>
                    <p className="font-semibold text-slate-200 mt-1">enterprise@apexsaas.io</p>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 text-slate-350">
                  <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-slate-900 border border-slate-800 text-indigo-400 shrink-0">
                    <Shield className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase font-mono font-bold tracking-wider leading-none">Security Office Pgp</p>
                    <p className="font-semibold text-slate-200 mt-1">0x89F19E... (Signed ID)</p>
                  </div>
                </div>
              </div>

              {/* Quick FAQ info */}
              <div className="mt-8 border-t border-slate-900 pt-6 space-y-4">
                <div className="flex gap-3">
                  <HelpCircle className="h-4.5 w-4.5 text-indigo-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-slate-200">Can I switch plans mid-cycle?</h4>
                    <p className="text-xs text-slate-450 mt-1 leading-relaxed">
                      Yes. When switching, your bill is automatically prorated so you only pay for exact days on each tier.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form Element */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 sm:p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/2 to-transparent pointer-events-none"></div>
              <h3 className="text-lg font-bold text-white mb-6">Send Urgent Proposal</h3>

              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-2xs font-extrabold uppercase tracking-wide text-slate-400 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      className="w-full bg-slate-900/40 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                      placeholder="Tony Stark"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-2xs font-extrabold uppercase tracking-wide text-slate-400 mb-1.5">
                      Corporate Email
                    </label>
                    <input
                      type="email"
                      className="w-full bg-slate-900/40 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                      placeholder="tony@stark.com"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-2xs font-extrabold uppercase tracking-wide text-slate-400 mb-1.5">
                    Topic Subject
                    </label>
                  <input
                    type="text"
                    className="w-full bg-slate-900/40 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                    placeholder="Integration consultation details"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-2xs font-extrabold uppercase tracking-wide text-slate-400 mb-1.5">
                    Proposal message description
                  </label>
                  <textarea
                    rows={4}
                    className="w-full bg-slate-900/40 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all resize-none"
                    placeholder="Provide full description of your telemetry and cluster requirements..."
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full group mt-2 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-700 py-3 text-sm font-semibold text-white transition-all shadow shadow-indigo-600/30 cursor-pointer disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-white" />
                      Fulfilling Request...
                    </>
                  ) : (
                    <>
                      Transmit Proposal
                      <Send className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all text-indigo-200" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-8 bg-slate-950 border-t border-slate-900 text-xs text-slate-500 text-center">
        <center className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="leading-normal font-mono">
            &copy; {new Date().getFullYear()} ApexSaaS Inc. Fully optimized with high container bandwidth.
          </p>
          <div className="flex gap-4">
            <a href="#pricing-grid" className="hover:text-slate-300">Privacy Policy</a>
            <span>&bull;</span>
            <a href="#pricing-grid" className="hover:text-slate-300">Terms of Licensing</a>
            <span>&bull;</span>
            <span className="font-mono text-[9px] bg-slate-900 border border-slate-800 text-indigo-400 px-1.5 py-0.5 rounded">
              Secure TLS-v1.3
            </span>
          </div>
        </center>
      </footer>
    </div>
  );
}
