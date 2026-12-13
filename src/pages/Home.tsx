import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
  Zap,
  ChevronRight,
  ChevronLeft,
  Phone,
  MessageCircle,
  MapPin,
  Truck,
  ShieldCheck,
  Sparkles,
  Tag,
  Award,
  Flame,
  Gift,
  HeartHandshake,
  Pill,
  Dumbbell,
  Bath,
  ShoppingBasket,
  Baby,
  Dog,
  Home as HomeIcon,
  Moon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import {
  STORE_CATEGORIES,
  getCatalogProducts,
  getRecentlyViewedProducts,
  EnrichedProduct,
} from '../utils/marketplace';

const heroSlides = [
  {
    image: '/images/Home Sliders/WEB BANNER 10_page-0001.jpg',
    link: '/products?deal=flash',
    alt: 'Daily Mega Flash Sales',
  },
  {
    image: '/images/Home Sliders/SKIN PRODUCTS WEB PAGE.jpg',
    link: '/products?category=Beauty',
    alt: 'Beauty & Skincare Essentials',
  },
  {
    image: '/images/Home Sliders/NATURAL INGREDIENTS WEB BANNER.jpg',
    link: '/products?category=Supplements',
    alt: '100% Natural Supplements',
  },
  {
    image: '/images/Home Sliders/CHAT WITH US ON WHATSAPP BANNER.jpg',
    link: '/contact',
    alt: 'Order via WhatsApp',
  },
  {
    image: '/images/Home Sliders/BEDROOM PRODUCTS WEB BANNER.jpg',
    link: '/products?category=Bedroom%20Products',
    alt: 'Wellness & Bedroom Essentials',
  },
];

const promoBanners = [
  {
    image: '/images/Home Sliders/Lower image 1 (1).jpg',
    link: '/products?category=Supplements',
    title: 'Daily Supplements & Vitamins',
  },
  {
    image: '/images/Home Sliders/Lower image 2.jpg',
    link: '/products?category=Beauty',
    title: 'Glowing Skin & Personal Care',
  },
];

const categoryIcons: Record<string, React.ElementType> = {
  Supplements: Pill,
  Beauty: Sparkles,
  Bath: Bath,
  Sports: Dumbbell,
  Grocery: ShoppingBasket,
  Baby: Baby,
  Pets: Dog,
  Home: HomeIcon,
  'Bedroom Products': Moon,
};

const quickShortcuts = [
  { label: 'Flash Sales', icon: Zap, link: '/products?deal=flash', bg: 'bg-[#150089] text-[#20ce41]' },
  { label: 'Express 24h', icon: Truck, link: '/products?express=true', bg: 'bg-[#20ce41] text-white' },
  { label: 'Clearance -40%', icon: Tag, link: '/products?discount=30', bg: 'bg-[#150089] text-white' },
  { label: 'Top Sellers', icon: Flame, link: '/products?sort=popular', bg: 'bg-emerald-600 text-white' },
  { label: 'Official Brands', icon: Award, link: '/products', bg: 'bg-indigo-900 text-[#20ce41]' },
  { label: 'Under 50K UGX', icon: Gift, link: '/products?maxPrice=50000', bg: 'bg-[#20ce41] text-white' },
  { label: 'Pickup Stations', icon: MapPin, link: '/help/shipping', bg: 'bg-[#150089] text-white' },
  { label: 'Help & Support', icon: HeartHandshake, link: '/help', bg: 'bg-emerald-700 text-white' },
];

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  // Live countdown timer for Flash Sales (ticks every second like Jumia!)
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 42 * 60 + 19);
  const [recentlyViewed, setRecentlyViewed] = useState<EnrichedProduct[]>([]);

  const flashScrollRef = useRef<HTMLDivElement>(null);

  const catalog = useMemo(() => getCatalogProducts(), []);

  // Flash sale products (high discount items)
  const flashSaleProducts = useMemo(
    () => catalog.filter((p) => p.discountPercent >= 25).slice(0, 14),
    [catalog]
  );

  // Top selling items across categories
  const topSellingProducts = useMemo(
    () => [...catalog].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 12),
    [catalog]
  );

  // Category representative thumbnails
  const categoryTiles = useMemo(() => {
    return STORE_CATEGORIES.map((cat) => {
      const match = catalog.find((p) => p.category === cat);
      return {
        category: cat,
        image: match?.image || '/images/hapa-logo.webp',
        count: catalog.filter((p) => p.category === cat).length,
      };
    });
  }, [catalog]);

  // Curated Jumia-style Department Shelves
  const departmentShelves = useMemo(
    () => [
      {
        title: 'Supplements & Daily Vitamins | Up to 40% Off',
        category: 'Supplements',
        headerClass: 'bg-[#150089] text-white',
        items: catalog.filter((p) => p.category === 'Supplements').slice(0, 6),
      },
      {
        title: 'Beauty, Glow & Skincare Deals',
        category: 'Beauty',
        headerClass: 'bg-[#20ce41] text-white',
        items: catalog.filter((p) => p.category === 'Beauty').slice(0, 6),
      },
      {
        title: 'Sports Nutrition & Active Fitness',
        category: 'Sports',
        headerClass: 'bg-[#150089] text-white',
        items: catalog.filter((p) => p.category === 'Sports').slice(0, 6),
      },
      {
        title: 'Bath & Personal Hygiene Essentials',
        category: 'Bath',
        headerClass: 'bg-[#20ce41] text-white',
        items: catalog.filter((p) => p.category === 'Bath').slice(0, 6),
      },
      {
        title: 'Baby, Kids & Mom Care',
        category: 'Baby',
        headerClass: 'bg-[#150089] text-white',
        items: catalog.filter((p) => p.category === 'Baby').slice(0, 6),
      },
      {
        title: 'Supermarket & Natural Grocery',
        category: 'Grocery',
        headerClass: 'bg-[#20ce41] text-white',
        items: catalog.filter((p) => p.category === 'Grocery').slice(0, 6),
      },
    ],
    [catalog]
  );

  useEffect(() => {
    setRecentlyViewed(getRecentlyViewedProducts());
  }, []);

  useEffect(() => {
    const slideTimer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 4500);
    return () => clearInterval(slideTimer);
  }, []);

  useEffect(() => {
    const countdown = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 6 * 3600));
    }, 1000);
    return () => clearInterval(countdown);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const scrollHorizontal = (ref: React.RefObject<HTMLDivElement>, dir: number) => {
    if (ref.current) {
      ref.current.scrollBy({ left: dir * 640, behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 space-y-5">
      {/* 1. JUMIA 3-COLUMN HERO FOLD */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Department Flyout Sidebar */}
        <aside className="hidden lg:flex lg:col-span-3 bg-white rounded-md shadow-sm border border-gray-200 py-2 flex-col justify-between">
          <div>
            {STORE_CATEGORIES.map((cat) => {
              const Icon = categoryIcons[cat] || Sparkles;
              return (
                <Link
                  key={cat}
                  to={`/products?category=${encodeURIComponent(cat)}`}
                  className="flex items-center justify-between px-3.5 py-2 text-[13px] text-gray-700 hover:text-[#150089] hover:bg-blue-50/60 hover:font-semibold transition-colors group"
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 text-gray-400 group-hover:text-[#20ce41] shrink-0" />
                    <span className="truncate">{cat}</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-[#150089]" />
                </Link>
              );
            })}
          </div>
          <div className="border-t border-gray-100 mt-1 pt-2 px-3.5">
            <Link
              to="/products"
              className="flex items-center justify-between text-xs font-bold text-[#20ce41] hover:underline"
            >
              <span>All Categories ({catalog.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </aside>

        {/* Center Column: Promotional Banner Slider */}
        <div className="lg:col-span-6 relative rounded-md overflow-hidden shadow-sm bg-white border border-gray-200 min-h-[200px] sm:min-h-[300px] lg:min-h-[360px] group">
          <div
            className="flex h-full transition-transform duration-700 ease-out"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {heroSlides.map((slide, idx) => (
              <Link
                key={idx}
                to={slide.link}
                className="min-w-full h-[200px] sm:h-[300px] lg:h-[360px] block relative"
              >
                <img
                  src={slide.image}
                  alt={slide.alt}
                  className="w-full h-full object-cover"
                />
              </Link>
            ))}
          </div>

          {/* Prev / Next Arrows */}
          <button
            type="button"
            onClick={() =>
              setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
            }
            aria-label="Previous slide"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-[#150089] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setCurrentSlide((prev) => (prev + 1) % heroSlides.length)}
            aria-label="Next slide"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-[#150089] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Dots */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
            {heroSlides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentSlide(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all ${
                  currentSlide === idx ? 'w-6 bg-[#20ce41]' : 'w-2.5 bg-white/70 hover:bg-white'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Right Column: Jumia-style Quick Info Cards + Mini Promo Card */}
        <div className="hidden lg:flex lg:col-span-3 flex-col gap-4">
          {/* Quick Order & Service Card */}
          <div className="bg-white rounded-md shadow-sm border border-gray-200 p-4 space-y-3.5 flex-1 flex flex-col justify-center">
            <a
              href="tel:+256776203930"
              className="flex items-center gap-3 group hover:bg-gray-50 p-1.5 rounded-md transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-[#150089]/10 text-[#150089] flex items-center justify-center shrink-0 group-hover:bg-[#150089] group-hover:text-white transition-colors">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-gray-800 uppercase">Call to Order</p>
                <p className="text-xs text-gray-500">0776 203 930</p>
              </div>
            </a>

            <a
              href="https://wa.me/256754507334"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 group hover:bg-gray-50 p-1.5 rounded-md transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-[#20ce41]/15 text-[#20ce41] flex items-center justify-center shrink-0 group-hover:bg-[#20ce41] group-hover:text-white transition-colors">
                <MessageCircle className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-gray-800 uppercase">Order on WhatsApp</p>
                <p className="text-xs text-gray-500">Instant personal shopper</p>
              </div>
            </a>

            <Link
              to="/help/shipping"
              className="flex items-center gap-3 group hover:bg-gray-50 p-1.5 rounded-md transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-[#150089]/10 text-[#150089] flex items-center justify-center shrink-0 group-hover:bg-[#150089] group-hover:text-white transition-colors">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-gray-800 uppercase">Pickup Stations</p>
                <p className="text-xs text-gray-500">Kampala, Entebbe &amp; Upcountry</p>
              </div>
            </Link>
          </div>

          {/* Express Delivery Highlight Card */}
          <Link
            to="/products?express=true"
            className="bg-gradient-to-br from-[#150089] to-[#2306b8] text-white rounded-md shadow-sm p-4 flex flex-col justify-between hover:opacity-95 transition-opacity"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 bg-[#20ce41] text-white text-[10px] font-black uppercase px-2 py-0.5 rounded">
                <Zap className="w-3 h-3 fill-current" /> Pure Express
              </span>
              <Truck className="w-5 h-5 text-[#20ce41]" />
            </div>
            <div className="mt-3">
              <p className="text-sm font-extrabold leading-tight">
                Same-Day Kampala Delivery
              </p>
              <p className="text-[11px] text-white/80 mt-1">
                Pay via MTN MoMo, Airtel Money, or Cash on Delivery!
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* 2. QUICK SHORTCUT ICON BAR */}
      <section className="bg-white rounded-md shadow-sm border border-gray-200 p-3 sm:p-4">
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 sm:gap-4">
          {quickShortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.link}
                className="flex flex-col items-center text-center group"
              >
                <div
                  className={`w-11 h-11 sm:w-13 sm:h-13 rounded-full ${item.bg} flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform`}
                >
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <span className="text-[11px] sm:text-xs font-semibold text-gray-700 group-hover:text-[#150089] mt-1.5 line-clamp-1">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. JUMIA-STYLE FLASH SALES STRIP WITH LIVE COUNTDOWN & STOCK PROGRESS */}
      <section className="bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-[#150089] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-[#20ce41] flex items-center justify-center">
              <Zap className="w-4 h-4 text-white fill-current" />
            </span>
            <h2 className="text-base sm:text-lg font-extrabold tracking-wide uppercase">
              Flash Sales
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
            <span className="text-white/85 hidden sm:inline">Time Left:</span>
            <div className="flex items-center gap-1">
              <span className="bg-[#20ce41] text-white px-2 py-0.5 rounded font-mono font-extrabold">
                {hours}h
              </span>
              <span>:</span>
              <span className="bg-[#20ce41] text-white px-2 py-0.5 rounded font-mono font-extrabold">
                {mins}m
              </span>
              <span>:</span>
              <span className="bg-[#20ce41] text-white px-2 py-0.5 rounded font-mono font-extrabold">
                {secs}s
              </span>
            </div>
          </div>

          <Link
            to="/products?deal=flash"
            className="flex items-center gap-1 text-xs sm:text-sm font-bold text-[#20ce41] hover:underline uppercase"
          >
            <span>See All</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="relative p-3">
          <button
            type="button"
            onClick={() => scrollHorizontal(flashScrollRef, -1)}
            aria-label="Scroll left"
            className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white shadow-md border border-gray-200 items-center justify-center text-gray-700 hover:bg-[#150089] hover:text-white transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div
            ref={flashScrollRef}
            className="flex gap-3 overflow-x-auto pb-2 scroll-smooth"
            style={{ scrollbarWidth: 'none' }}
          >
            {flashSaleProducts.map((product) => (
              <div key={product.id} className="min-w-[165px] sm:min-w-[195px] max-w-[195px] shrink-0">
                <ProductCard product={product} showStockBar compact />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollHorizontal(flashScrollRef, 1)}
            aria-label="Scroll right"
            className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white shadow-md border border-gray-200 items-center justify-center text-gray-700 hover:bg-[#150089] hover:text-white transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* 4. SHOP BY CATEGORY VISUAL GRID */}
      <section className="bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-extrabold text-gray-900 uppercase">
            Shop By Category
          </h2>
          <Link
            to="/products"
            className="text-xs sm:text-sm font-bold text-[#150089] hover:text-[#20ce41] flex items-center gap-1 uppercase"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="p-3 sm:p-4 grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-3">
          {categoryTiles.map((tile) => (
            <Link
              key={tile.category}
              to={`/products?category=${encodeURIComponent(tile.category)}`}
              className="group flex flex-col items-center text-center p-2 rounded-md hover:shadow-md border border-transparent hover:border-gray-200 transition-all"
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-md bg-gray-50 p-1.5 flex items-center justify-center overflow-hidden mb-2">
                <img
                  src={tile.image}
                  alt={tile.category}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                />
              </div>
              <span className="text-xs font-semibold text-gray-800 group-hover:text-[#150089] line-clamp-1">
                {tile.category}
              </span>
              <span className="text-[10px] text-gray-400">{tile.count} items</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. TOP SELLING ITEMS SHELF */}
      <section className="bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#20ce41]" />
            <h2 className="text-base sm:text-lg font-extrabold text-gray-900 uppercase">
              Top Selling Items
            </h2>
          </div>
          <Link
            to="/products?sort=popular"
            className="text-xs sm:text-sm font-bold text-[#150089] hover:text-[#20ce41] flex items-center gap-1 uppercase"
          >
            <span>See All</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="p-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {topSellingProducts.slice(0, 6).map((product) => (
            <ProductCard key={product.id} product={product} compact />
          ))}
        </div>
      </section>

      {/* 6. DUAL PROMOTIONAL BANNERS */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {promoBanners.map((banner, idx) => (
          <Link
            key={idx}
            to={banner.link}
            className="bg-white rounded-md overflow-hidden shadow-sm border border-gray-200 block group"
          >
            <img
              src={banner.image}
              alt={banner.title}
              className="w-full h-44 sm:h-56 object-cover group-hover:scale-[1.02] transition-transform duration-300"
            />
          </Link>
        ))}
      </section>

      {/* 7. DEPARTMENT PRODUCT SHELVES (ALTERNATING BLUE & GREEN BARS) */}
      {departmentShelves.map((shelf) => (
        <section
          key={shelf.category}
          className="bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden"
        >
          <div className={`${shelf.headerClass} px-4 py-2.5 flex items-center justify-between`}>
            <h2 className="text-sm sm:text-base font-extrabold tracking-wide uppercase truncate">
              {shelf.title}
            </h2>
            <Link
              to={`/products?category=${encodeURIComponent(shelf.category)}`}
              className="flex items-center gap-1 text-xs sm:text-sm font-bold hover:underline shrink-0 uppercase"
            >
              <span>See All</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="p-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {shelf.items.map((product) => (
              <ProductCard key={product.id} product={product} compact />
            ))}
          </div>
        </section>
      ))}

      {/* 8. RECENTLY VIEWED ITEMS (IF ANY) */}
      {recentlyViewed.length > 0 && (
        <section className="bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-gray-900 uppercase">
              Recently Viewed
            </h2>
          </div>
          <div className="p-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {recentlyViewed.slice(0, 6).map((product) => (
              <ProductCard key={product.id} product={product} compact />
            ))}
          </div>
        </section>
      )}

      {/* 9. JUMIA-STYLE TRUST & ONLINE SHOPPING IN UGANDA SUMMARY CARD */}
      <section className="bg-white rounded-md shadow-sm border border-gray-200 p-5 sm:p-6 space-y-4 text-gray-600 text-xs sm:text-sm leading-relaxed">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-[#20ce41] shrink-0" />
            <div>
              <p className="font-bold text-gray-900 text-sm">100% Genuine Products</p>
              <p className="text-xs text-gray-500">Verified natural &amp; imported brands</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Truck className="w-8 h-8 text-[#150089] shrink-0" />
            <div>
              <p className="font-bold text-gray-900 text-sm">Nationwide Uganda Delivery</p>
              <p className="text-xs text-gray-500">Kampala Express &amp; Upcountry Pickup Hubs</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-8 h-8 text-[#20ce41] shrink-0" />
            <div>
              <p className="font-bold text-gray-900 text-sm">Flexible UGX Payments</p>
              <p className="text-xs text-gray-500">MTN MoMo, Airtel Money &amp; Cash on Delivery</p>
            </div>
          </div>
        </div>

        <h3 className="text-base font-bold text-[#150089]">
          Pure Essence Uganda — Your Trusted Online Wellness &amp; Lifestyle Marketplace
        </h3>
        <p>
          Shop over 1,600+ authentic supplements, skincare, bath &amp; beauty essentials, sports nutrition,
          baby care, groceries, and home products at unbeatable prices in <strong>Ugandan Shillings (UGX)</strong>.
          Enjoy daily Flash Sales, convenient Pickup Stations across Kampala, Entebbe, Jinja, Mbarara, Gulu, and Mbale,
          or fast Doorstep Delivery with Mobile Money and Pay-on-Delivery options.
        </p>
      </section>
    </div>
  );
}
