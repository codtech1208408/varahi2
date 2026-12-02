import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ShieldCheck, Truck, RefreshCcw, Mail, Phone, MapPin, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface InfoPageProps {
  pageType?: 'about' | 'contact' | 'support' | 'policy';
}

const POLICY_COPY: Record<string, { title: string; subtitle: string; sections: { heading: string; body: string }[] }> = {
  terms: {
    title: 'Terms & Conditions',
    subtitle: 'Clear guidelines for shopping, food ordering, and bill payments on VARAHI.',
    sections: [
      {
        heading: '1. Multi-Vendor Marketplace Usage',
        body: 'VARAHI connects customers with verified retail vendors, restaurants, and utility billers. All prices displayed include applicable GST unless stated otherwise.',
      },
      {
        heading: '2. Orders & Cancellations',
        body: 'Retail orders may be cancelled prior to dispatch. Food orders can be modified or cancelled within 60 seconds of placement before kitchen preparation starts.',
      },
      {
        heading: '3. Wallet & Promo Codes',
        body: 'VARAHI Wallet cashback and promotional codes are subject to minimum cart thresholds and validity periods stated on each coupon.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How VARAHI protects your personal data, delivery addresses, and payment information.',
    sections: [
      {
        heading: '1. Data Collection & Security',
        body: 'We collect only essential contact, delivery, and order metadata needed to fulfill your deliveries. Card and UPI payments are processed via PCI-DSS compliant gateways.',
      },
      {
        heading: '2. Location Services',
        body: 'Your selected delivery city or pincode is used solely to show nearby restaurants, accurate delivery ETAs, and serviceable vendor inventory.',
      },
    ],
  },
  returns: {
    title: 'Return & Refund Policy',
    subtitle: 'Hassle-free 7-day replacements and instant refunds to your original payment method or VARAHI Wallet.',
    sections: [
      {
        heading: '1. Electronics, Fashion & Automobiles',
        body: 'Eligible products carry a 7-day easy return or replacement guarantee for damaged, defective, or wrong items delivered.',
      },
      {
        heading: '2. Fresh Grocery & Restaurant Food',
        body: 'If any grocery item or meal arrives damaged, missing, or below freshness standards, report it within 2 hours for an instant wallet refund or replacement.',
      },
    ],
  },
  delivery: {
    title: 'Delivery Information',
    subtitle: 'Express 15-minute groceries, 25-minute hot meals, and same-day/next-day retail shipping.',
    sections: [
      {
        heading: '1. Delivery Speeds',
        body: 'Fresh groceries deliver in 15–25 mins, restaurant orders in 20–35 mins, and electronics/automobiles ship same-day or next-day with live rider GPS tracking.',
      },
      {
        heading: '2. Free Delivery Threshold',
        body: 'Enjoy FREE standard delivery on marketplace orders above ₹499 and zero convenience fee on utility bill payments.',
      },
    ],
  },
};

export const InfoPage: React.FC<InfoPageProps> = ({ pageType = 'about' }) => {
  const { type } = useParams<{ type?: string }>();
  const { showToast } = useStore();
  const [msgSent, setMsgSent] = useState(false);

  if (pageType === 'policy') {
    const policy = POLICY_COPY[type || 'terms'] || POLICY_COPY.terms;
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="bg-white rounded-3xl border border-slate-100 p-8 sm:p-10 shadow-card space-y-6">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-brand-700">
              VARAHI Legal &amp; Policies
            </span>
            <h1 className="text-3xl font-extrabold text-slate-900 mt-1">{policy.title}</h1>
            <p className="text-sm text-slate-500 mt-1">{policy.subtitle}</p>
          </div>
          <div className="space-y-5">
            {policy.sections.map((s) => (
              <div key={s.heading} className="p-5 rounded-2xl bg-slate-50 border border-slate-100">
                <h2 className="font-extrabold text-slate-900 text-base">{s.heading}</h2>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (pageType === 'contact' || pageType === 'support') {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-5 bg-brand-900 text-white rounded-3xl p-8 space-y-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            {pageType === 'support' ? 'Help & 24×7 Support' : 'Contact VARAHI'}
          </h1>
          <p className="text-sm text-brand-100">
            Have a question about an order, vendor partnership, or bill payment? Reach out anytime.
          </p>
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-gold-400" />
              <span>1800-419-8274 (Toll Free)</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-gold-400" />
              <span>support@varahimart.in</span>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-gold-400 mt-1" />
              <span>VARAHI Commerce Towers, MG Road, Thrissur, Kerala 680001</span>
            </div>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setMsgSent(true);
            showToast('Message received! Our support team will reply shortly.');
          }}
          className="md:col-span-7 bg-white rounded-3xl border border-slate-100 p-8 shadow-card space-y-4"
        >
          <h2 className="text-xl font-extrabold text-slate-900">Send Us a Message</h2>
          {msgSent && (
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold">
              Thank you! Your support request has been logged.
            </div>
          )}
          <input
            required
            placeholder="Your Name"
            className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-600"
          />
          <input
            type="email"
            required
            placeholder="Email Address"
            className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-600"
          />
          <textarea
            required
            rows={4}
            placeholder="How can we help you?"
            className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-600"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-brand-700 hover:bg-brand-800 text-white font-bold text-sm px-6 py-3 rounded-xl"
          >
            <Send className="w-4 h-4" /> Send Message
          </button>
        </form>
      </div>
    );
  }

  // About Us
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="rounded-3xl bg-gradient-to-r from-brand-950 to-brand-700 text-white p-8 sm:p-12 shadow-xl">
        <span className="text-xs font-extrabold uppercase tracking-wider text-gold-300">
          About VARAHI
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">
          Empowering Local Vendors, Restaurants &amp; Everyday Shoppers
        </h1>
        <p className="text-sm sm:text-base text-brand-100 mt-3 max-w-2xl leading-relaxed">
          VARAHI brings multi-vendor e-commerce, farm-fresh groceries, genuine automobile parts, hot
          neighborhood dining, and instant bill payments together into one fast, trustworthy platform.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            icon: ShieldCheck,
            title: 'Verified Multi-Vendor Network',
            desc: 'Every store and kitchen on VARAHI undergoes quality, GST, and fulfillment verification.',
          },
          {
            icon: Truck,
            title: 'Hyperlocal Speed',
            desc: 'Our dedicated electric-mobility rider fleet delivers food and groceries in minutes.',
          },
          {
            icon: RefreshCcw,
            title: 'Customer-First Protection',
            desc: 'Transparent pricing, live order tracking, and instant wallet refunds.',
          },
        ].map((item) => (
          <div key={item.title} className="bg-white rounded-2xl border border-slate-100 p-6 shadow-card">
            <item.icon className="w-7 h-7 text-brand-700 mb-3" />
            <h2 className="font-extrabold text-slate-900">{item.title}</h2>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
