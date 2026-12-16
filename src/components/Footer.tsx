import React, { useState } from 'react';
import { Facebook, Twitter, MessageCircle, Mail, Phone, ShieldCheck, Truck, CreditCard } from 'lucide-react';
import { Link } from 'react-router-dom';
import { STORE_CATEGORIES } from '../utils/marketplace';

const TikTokIcon = () => (
  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
  </svg>
);

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <footer className="mt-12 w-full text-white">
      {/* Jumia-style Top Newsletter & WhatsApp Channel Strip */}
      <div className="bg-[#0f0066] py-8 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Brand Logo */}
          <div className="lg:col-span-3 flex items-center gap-3">
            <img
              src="/images/HAPA LOGO.png"
              alt="Hapa E-Commerce"
              className="h-14 w-auto bg-white rounded-md px-3 py-1 object-contain"
            />
          </div>

          {/* Newsletter Form */}
          <div className="lg:col-span-6">
            <h3 className="text-sm font-bold uppercase tracking-wide">
              New to HAPA Uganda?
            </h3>
            <p className="text-xs text-white/75 mt-1 mb-3">
              Subscribe to our newsletter to get updates on daily Flash Sales &amp; exclusive UGX vouchers!
            </p>
            {subscribed ? (
              <div className="bg-[#20ce41]/20 border border-[#20ce41] text-[#20ce41] px-4 py-2.5 rounded-md text-xs font-semibold">
                Thank you for subscribing! Watch your inbox for Flash Sale alerts.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter E-mail Address"
                    className="w-full pl-9 pr-3 py-2.5 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#20ce41]"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#20ce41] hover:bg-[#1ab338] text-white font-bold text-xs uppercase px-5 py-2.5 rounded-md transition-colors shrink-0"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>

          {/* Quick WhatsApp / Call Order Box */}
          <div className="lg:col-span-3 bg-white/5 rounded-lg p-3.5 border border-white/10">
            <p className="text-xs font-bold uppercase text-[#20ce41]">Order Easily on Phone</p>
            <p className="text-xs text-white/80 mt-1">Instant support &amp; same-day Kampala dispatch</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <a
                href="tel:+256765458906"
                className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/10 hover:bg-[#20ce41] px-3 py-1.5 rounded transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                0765 458 906
              </a>
              <a
                href="https://wa.me/256765458906"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#20ce41] hover:bg-[#1ab338] px-3 py-1.5 rounded transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main 4-Column Marketplace Directory */}
      <div className="bg-[#150089] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-xs">
          {/* Column 1: Need Help */}
          <div>
            <h4 className="font-bold uppercase tracking-wider text-white mb-3 text-xs">
              Need Help?
            </h4>
            <ul className="space-y-2 text-white/80">
              <li>
                <Link to="/help" className="hover:text-[#20ce41] hover:underline">
                  Help Center &amp; FAQs
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#20ce41] hover:underline">
                  Chat With Us / Contact Us
                </Link>
              </li>
              <li>
                <Link to="/help/shipping" className="hover:text-[#20ce41] hover:underline">
                  Delivery Timelines &amp; Zones
                </Link>
              </li>
              <li>
                <Link to="/help/returns" className="hover:text-[#20ce41] hover:underline">
                  Return &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link to="/help/product-care" className="hover:text-[#20ce41] hover:underline">
                  Product Care Guide
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Shop Departments */}
          <div>
            <h4 className="font-bold uppercase tracking-wider text-white mb-3 text-xs">
              Top Categories
            </h4>
            <ul className="space-y-2 text-white/80">
              {STORE_CATEGORIES.map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/products?category=${encodeURIComponent(cat)}`}
                    className="hover:text-[#20ce41] hover:underline"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: About HAPA */}
          <div>
            <h4 className="font-bold uppercase tracking-wider text-white mb-3 text-xs">
              About HAPA
            </h4>
            <ul className="space-y-2 text-white/80">
              <li>
                <Link to="/products?deal=flash" className="hover:text-[#20ce41] hover:underline">
                  Flash Sales &amp; Daily Deals
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#20ce41] hover:underline">
                  My Account
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#20ce41] hover:underline">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-[#20ce41] hover:underline">
                  Express Checkout
                </Link>
              </li>
              <li>Kampala, Entebbe, Jinja, Mbarara &amp; Nationwide</li>
            </ul>
          </div>

          {/* Column 4: Payment Methods & Socials */}
          <div>
            <h4 className="font-bold uppercase tracking-wider text-white mb-3 text-xs">
              Payment Methods &amp; Delivery
            </h4>
            <div className="flex flex-wrap gap-2 mb-5">
              <span className="px-2.5 py-1 rounded bg-yellow-400 text-gray-900 font-extrabold text-[11px]">
                MTN MoMo
              </span>
              <span className="px-2.5 py-1 rounded bg-red-600 text-white font-extrabold text-[11px]">
                Airtel Money
              </span>
              <span className="px-2.5 py-1 rounded bg-white/15 text-white font-semibold text-[11px] flex items-center gap-1">
                <CreditCard className="w-3 h-3" /> Visa / Mastercard
              </span>
              <span className="px-2.5 py-1 rounded bg-[#20ce41] text-white font-bold text-[11px] flex items-center gap-1">
                <Truck className="w-3 h-3" /> Pay on Delivery
              </span>
            </div>

            <h4 className="font-bold uppercase tracking-wider text-white mb-2.5 text-xs">
              Join Us On
            </h4>
            <div className="flex items-center gap-2.5">
              {[
                { icon: 'fa-brands fa-facebook-f', href: '#', name: 'Facebook' },
                { icon: 'fa-brands fa-x-twitter', href: '#', name: 'X / Twitter' },
                { icon: 'fa-brands fa-whatsapp', href: 'https://wa.me/256765458906', name: 'WhatsApp' },
                { icon: 'fa-brands fa-tiktok', href: '#', name: 'TikTok' },
              ].map(({ icon, href, name }, idx) => (
                <a
                  key={idx}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  className="w-8 h-8 rounded-full border border-white/30 flex items-center justify-center hover:bg-[#20ce41] hover:border-[#20ce41] transition-colors text-sm"
                >
                  <i className={icon} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/75">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#20ce41]" />
            <span>
              <strong className="text-[#20ce41]">© HAPA Uganda</strong> — 100% Authentic Products Guaranteed.
            </span>
          </div>
          <div>
            Designed by{' '}
            <a
              href="https://www.tamuweb.site"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#20ce41] font-semibold hover:underline"
            >
              Tamu Web Solutions
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
