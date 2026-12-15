import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  Send,
} from 'lucide-react';
import { VarahiLogo } from '../common/VarahiLogo';
import { useStore } from '../../context/StoreContext';

export const Footer: React.FC = () => {
  const { showToast } = useStore();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast('Subscribed to VARAHI exclusive offers & flash deals!');
    setEmail('');
  };

  return (
    <footer className="bg-brand-950 text-brand-100 mt-12">
      {/* Newsletter Strip */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-white">
              Get Flash Deals, Restaurant Coupons &amp; Bill Cashback Alerts
            </h3>
            <p className="text-sm text-brand-200 mt-1">
              Join 2,50,000+ smart shoppers receiving weekly curated offers from VARAHI.
            </p>
          </div>
          <form onSubmit={handleSubscribe} className="flex w-full md:w-auto gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 md:w-72 bg-white/10 border border-white/15 focus:border-gold-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-brand-300 outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-gold-400 hover:bg-gold-300 text-slate-950 font-bold text-sm px-5 py-2.5 rounded-xl transition-colors shrink-0"
            >
              Subscribe
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand Info */}
        <div className="space-y-4">
          <VarahiLogo size="md" inverted showTagline />
          <p className="text-sm text-brand-200 leading-relaxed">
            India&apos;s unified multi-vendor marketplace &amp; express food delivery platform. Shop
            verified electronics, fresh groceries, auto gear, restaurant meals, and pay utility bills
            in one seamless experience.
          </p>
          <div className="flex items-center gap-2.5 pt-1">
            {[
              { icon: Facebook, label: 'Facebook', href: '' },
              {
                icon: Instagram,
                label: 'Instagram',
                href: 'https://www.instagram.com/vaarahiprivatelimitedofficial?bqrl=YWd2amJsYXpnZnN0',
              },
              { icon: Twitter, label: 'Twitter', href: '' },
              { icon: Youtube, label: 'YouTube', href: '' },
            ].map((social) => (
              <a
                key={social.label}
                href={social.href || `#${social.label.toLowerCase()}`}
                target={social.href ? '_blank' : undefined}
                rel={social.href ? 'noopener noreferrer' : undefined}
                onClick={(e) => {
                  if (!social.href) {
                    e.preventDefault();
                    showToast(`Opening VARAHI ${social.label}`, 'info');
                  }
                }}
                aria-label={social.label}
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-gold-400 hover:text-slate-950 flex items-center justify-center transition-colors"
              >
                <social.icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>

        {/* Shopping & Services */}
        <div>
          <h4 className="text-sm font-extrabold uppercase tracking-wider text-white mb-4">
            Shop &amp; Services
          </h4>
          <ul className="space-y-2.5 text-sm text-brand-200">
            <li>
              <Link to="/category/electronics" className="hover:text-gold-300 transition-colors">
                Electronics &amp; Gadgets
              </Link>
            </li>
            <li>
              <Link to="/category/grocery" className="hover:text-gold-300 transition-colors">
                Fresh Grocery &amp; Pantry
              </Link>
            </li>
            <li>
              <Link to="/category/automobiles" className="hover:text-gold-300 transition-colors">
                Automobiles &amp; Spares
              </Link>
            </li>
            <li>
              <Link to="/category/food" className="hover:text-gold-300 transition-colors">
                Food &amp; Restaurants
              </Link>
            </li>
            <li>
              <Link to="/recharge-bills" className="hover:text-gold-300 transition-colors">
                Mobile Recharge &amp; Bills
              </Link>
            </li>
            <li>
              <Link to="/offers" className="hover:text-gold-300 transition-colors">
                Special Offers &amp; Coupons
              </Link>
            </li>
          </ul>
        </div>

        {/* Policies & Company */}
        <div>
          <h4 className="text-sm font-extrabold uppercase tracking-wider text-white mb-4">
            Company &amp; Policies
          </h4>
          <ul className="space-y-2.5 text-sm text-brand-200">
            <li>
              <Link to="/about" className="hover:text-gold-300 transition-colors">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-gold-300 transition-colors">
                Contact Us
              </Link>
            </li>
            <li>
              <Link to="/support" className="hover:text-gold-300 transition-colors">
                Help &amp; Support
              </Link>
            </li>
            <li>
              <Link to="/policy/terms" className="hover:text-gold-300 transition-colors">
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link to="/policy/privacy" className="hover:text-gold-300 transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/policy/returns" className="hover:text-gold-300 transition-colors">
                Return &amp; Refund Policy
              </Link>
            </li>
            <li>
              <Link to="/policy/delivery" className="hover:text-gold-300 transition-colors">
                Delivery Information
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="space-y-4">
          <h4 className="text-sm font-extrabold uppercase tracking-wider text-white">
            Customer Care
          </h4>
          <div className="space-y-3 text-sm text-brand-200">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-gold-400 mt-0.5 shrink-0" />
              <span>
                Door No :- 9-155/C, Old bustand, Near by Panchayathi office, Tekkali (Village / Mandal / Post), SRIKAKULAM (Dist), Andhra Pradesh - 532201
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-gold-400 shrink-0" />
              <a href="tel:7799882221" className="hover:text-white transition-colors">7799882221</a>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-gold-400 shrink-0" />
              <a href="mailto:Vaarahiprivatelimited@gmail.com" className="hover:text-white transition-colors">Vaarahiprivatelimited@gmail.com</a>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-gold-400 shrink-0" />
            <div className="text-xs">
              <p className="font-bold text-white">100% Buyer Protection</p>
              <p className="text-brand-200">PCI-DSS Secure Payments &amp; Verified Vendors</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 bg-black/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-brand-300">
          <p>© {new Date().getFullYear()} VARAHI Commerce Pvt. Ltd. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-md bg-white/10 text-white font-semibold">UPI</span>
            <span className="px-2.5 py-1 rounded-md bg-white/10 text-white font-semibold">Visa</span>
            <span className="px-2.5 py-1 rounded-md bg-white/10 text-white font-semibold">Mastercard</span>
            <span className="px-2.5 py-1 rounded-md bg-white/10 text-white font-semibold">RuPay</span>
            <span className="px-2.5 py-1 rounded-md bg-white/10 text-white font-semibold">NetBanking</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
