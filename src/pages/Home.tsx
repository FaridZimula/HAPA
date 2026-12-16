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
  Tag,
  Award,
  Flame,
  Gift,
  HeartHandshake,
  Tv,
  Shirt,
  Laptop,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import {
  STORE_CATEGORIES,
  CATEGORY_SUBLINKS,
  StoreCategory,
  getCatalogProducts,
  getRecentlyViewedProducts,
  EnrichedProduct,
} from '../utils/marketplace';

const heroSlides = [
  {
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=1200&q=80',
    link: '/products?category=Electronics',
    badge: 'ELECTRONICS MEGA SALE',
    title: 'Smart TVs, Audio & Gadgets',
    subtitle: 'Up to 45% Off — Same-Day Kampala Delivery',
  },
  {
    image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1200&q=80',
    link: '/products?category=Fashion',
    badge: 'FASHION WEEK UGANDA',
    title: 'Sneakers, Watches & Everyday Wear',
    subtitle: 'Fresh arrivals in UGX with Pay on Delivery',
  },
  {
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=80',
    link: '/products?category=Computing',
    badge: 'COMPUTING & WORKSPACE',
    title: 'Laptops, Monitors & Fast SSDs',
    subtitle: 'Official HP, Dell, Lenovo & Apple deals',
  },
];

const promoBanners = [
  {
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    link: '/products?category=Electronics',
    title: 'Electronics & Audio Deals',
    tag: 'UP TO 40% OFF',
  },
  {
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
    link: '/products?category=Computing',
    title: 'Computing & Work From Home',
    tag: 'EXPRESS DELIVERY',
  },
];

const categoryIcons: Record<StoreCategory, string> = {
  Electronics: 'fa-solid fa-tv',
  Fashion: 'fa-solid fa-shirt',
  Computing: 'fa-solid fa-laptop-code',
};

const quickShortcuts = [
  { label: 'Flash Sales', icon: 'fa-solid fa-bolt-lightning', link: '/products?deal=flash', bg: 'bg-[#150089] text-[#20ce41]' },
  { label: 'Electronics', icon: 'fa-solid fa-headphones-simple', link: '/products?category=Electronics', bg: 'bg-[#20ce41] text-white' },
  { label: 'Fashion', icon: 'fa-solid fa-bag-shopping', link: '/products?category=Fashion', bg: 'bg-[#150089] text-white' },
  { label: 'Computing', icon: 'fa-solid fa-laptop-code', link: '/products?category=Computing', bg: 'bg-emerald-600 text-white' },
  { label: 'Express 24h', icon: 'fa-solid fa-truck-fast', link: '/products?express=true', bg: 'bg-indigo-900 text-[#20ce41]' },
  { label: 'Clearance', icon: 'fa-solid fa-tags', link: '/products?discount=30', bg: 'bg-[#20ce41] text-white' },
  { label: 'Under 150K', icon: 'fa-solid fa-gift', link: '/products?maxPrice=150000', bg: 'bg-[#150089] text-white' },
  { label: 'Fast Delivery', icon: 'fa-solid fa-truck-fast', link: '/help/shipping', bg: 'bg-emerald-700 text-white' },
];

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 42 * 60 + 19);
  const [recentlyViewed, setRecentlyViewed] = useState<EnrichedProduct[]>([]);

  const flashScrollRef = useRef<HTMLDivElement>(null);

  const catalog = useMemo(() => getCatalogProducts(), []);

  // Flash sale products (high discount items)
  const flashSaleProducts = useMemo(
    () => catalog.filter((p) => p.discountPercent >= 25).slice(0, 12),
    [catalog]
  );

  // Top selling items across Electronics, Fashion, and Computing
  const topSellingProducts = useMemo(
    () => [...catalog].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 6),
    [catalog]
  );

  // Category showcase cards (3 Jumia categories)
  const categoryTiles = useMemo(() => {
    return STORE_CATEGORIES.map((cat) => {
      const items = catalog.filter((p) => p.category === cat);
      return {
        category: cat,
        image: items[0]?.image || '/images/HAPA LOGO.png',
        count: items.length,
        sublinks: CATEGORY_SUBLINKS[cat],
      };
    });
  }, [catalog]);

  // The 3 Jumia-style Department Shelves
  const departmentShelves = useMemo(
    () => [
      {
        title: 'Electronics | Smart TVs, Audio & Gadgets',
        category: 'Electronics',
        headerClass: 'bg-[#150089] text-white',
        items: catalog.filter((p) => p.category === 'Electronics').slice(0, 6),
      },
      {
        title: "Fashion | Sneakers, Watches & Men's / Women's Wear",
        category: 'Fashion',
        headerClass: 'bg-[#20ce41] text-white',
        items: catalog.filter((p) => p.category === 'Fashion').slice(0, 6),
      },
      {
        title: 'Computing | Laptops, Monitors, SSDs & Accessories',
        category: 'Computing',
        headerClass: 'bg-[#150089] text-white',
        items: catalog.filter((p) => p.category === 'Computing').slice(0, 6),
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
        {/* Left Column: Department & Subcategory Sidebar (Electronics, Fashion, Computing only) */}
        <aside className="hidden lg:flex lg:col-span-3 bg-white rounded-md shadow-sm border border-gray-200 py-3 flex-col justify-between">
          <div className="divide-y divide-gray-100">
            {STORE_CATEGORIES.map((cat) => {
              const iconClass = categoryIcons[cat];
              return (
                <div key={cat} className="px-3.5 py-2.5 first:pt-1">
                  <Link
                    to={`/products?category=${encodeURIComponent(cat)}`}
                    className="flex items-center justify-between text-sm font-extrabold text-[#150089] hover:text-[#20ce41] transition-colors group"
                  >
                    <span className="flex items-center gap-2.5">
                      <i className={`${iconClass} text-[#20ce41] text-sm w-4 text-center`} />
                      <span>{cat}</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#20ce41]" />
                  </Link>
                  <ul className="mt-1.5 pl-6 space-y-1">
                    {CATEGORY_SUBLINKS[cat].map((sub) => (
                      <li key={sub.label}>
                        <Link
                          to={`/products?category=${encodeURIComponent(cat)}&search=${encodeURIComponent(sub.query)}`}
                          className="text-xs text-gray-600 hover:text-[#150089] hover:underline block"
                        >
                          {sub.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          <div className="border-t border-gray-100 mt-1 pt-2 px-3.5">
            <Link
              to="/products"
              className="flex items-center justify-between text-xs font-bold text-[#20ce41] hover:underline"
            >
              <span>Shop All Products ({catalog.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </aside>

        {/* Center Column: Promotional Banner Slider */}
        <div className="lg:col-span-6 relative rounded-md overflow-hidden shadow-sm bg-[#150089] border border-gray-200 min-h-[220px] sm:min-h-[320px] lg:min-h-[380px] group">
          <div
            className="flex h-full transition-transform duration-700 ease-out"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {heroSlides.map((slide, idx) => (
              <Link
                key={idx}
                to={slide.link}
                className="min-w-full h-[220px] sm:h-[320px] lg:h-[380px] block relative overflow-hidden"
              >
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#150089]/90 via-[#150089]/40 to-transparent flex flex-col justify-end p-5 sm:p-7 text-white">
                  <span className="inline-block w-fit bg-[#20ce41] text-white text-[10px] sm:text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded mb-2">
                    {slide.badge}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold leading-tight">
                    {slide.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-white/90 mt-1">{slide.subtitle}</p>
                </div>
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
          <div className="bg-white rounded-md shadow-sm border border-gray-200 p-4 space-y-3.5 flex-1 flex flex-col justify-center">
            <a
              href="tel:+256765458906"
              className="flex items-center gap-3 group hover:bg-gray-50 p-1.5 rounded-md transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-[#150089]/10 text-[#150089] flex items-center justify-center shrink-0 group-hover:bg-[#150089] group-hover:text-white transition-colors">
                <i className="fa-solid fa-phone-volume text-sm" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-gray-800 uppercase">Call to Order</p>
                <p className="text-xs text-gray-500">0765 458 906</p>
              </div>
            </a>

            <a
              href="https://wa.me/256765458906"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 group hover:bg-gray-50 p-1.5 rounded-md transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-[#20ce41]/15 text-[#20ce41] flex items-center justify-center shrink-0 group-hover:bg-[#20ce41] group-hover:text-white transition-colors">
                <i className="fa-brands fa-whatsapp text-base" />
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
                <i className="fa-solid fa-store text-sm" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-gray-800 uppercase">Nationwide Delivery</p>
                <p className="text-xs text-gray-500">Kampala, Entebbe &amp; Upcountry</p>
              </div>
            </Link>
          </div>

          <Link
            to="/products?express=true"
            className="bg-gradient-to-br from-[#150089] to-[#2306b8] text-white rounded-md shadow-sm p-4 flex flex-col justify-between hover:opacity-95 transition-opacity"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 bg-[#20ce41] text-white text-[10px] font-black uppercase px-2 py-0.5 rounded">
                <Zap className="w-3 h-3 fill-current" /> Hapa Express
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
          {quickShortcuts.map((item) => (
              <Link
                key={item.label}
                to={item.link}
                className="flex flex-col items-center text-center group"
              >
                <div
                  className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full ${item.bg} flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform`}
                >
                  <i className={`${item.icon} text-base sm:text-lg`} />
                </div>
                <span className="text-[11px] sm:text-xs font-semibold text-gray-700 group-hover:text-[#150089] mt-1.5 line-clamp-1">
                  {item.label}
                </span>
              </Link>
          ))}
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

      {/* 4. SHOP BY CATEGORY — 3 FEATURED DEPARTMENTS (ELECTRONICS, FASHION, COMPUTING) */}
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

        <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {categoryTiles.map((tile) => {
            const iconClass = categoryIcons[tile.category];
            return (
              <Link
                key={tile.category}
                to={`/products?category=${encodeURIComponent(tile.category)}`}
                className="group flex items-center gap-4 p-4 rounded-md border border-gray-200 hover:border-[#20ce41] hover:shadow-md transition-all bg-gray-50/50"
              >
                <div className="w-20 h-20 rounded-md bg-white border border-gray-100 p-1.5 flex items-center justify-center overflow-hidden shrink-0">
                  <img
                    src={tile.image}
                    alt={tile.category}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[#150089] group-hover:text-[#20ce41] transition-colors">
                    <i className={`${iconClass} text-sm`} />
                    <h3 className="text-base font-extrabold">{tile.category}</h3>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{tile.count} products available</p>
                  <p className="text-[11px] text-[#20ce41] font-bold mt-2 uppercase">
                    Shop {tile.category} →
                  </p>
                </div>
              </Link>
            );
          })}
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
          {topSellingProducts.map((product) => (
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
            className="bg-[#150089] rounded-md overflow-hidden shadow-sm border border-gray-200 block group relative h-44 sm:h-52"
          >
            <img
              src={banner.image}
              alt={banner.title}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#150089]/85 via-[#150089]/40 to-transparent p-5 flex flex-col justify-end text-white">
              <span className="inline-block w-fit bg-[#20ce41] text-white text-[10px] font-extrabold uppercase px-2 py-0.5 rounded mb-1.5">
                {banner.tag}
              </span>
              <h3 className="text-lg sm:text-xl font-extrabold">{banner.title}</h3>
            </div>
          </Link>
        ))}
      </section>

      {/* 7. THE 3 DEPARTMENT PRODUCT SHELVES (ELECTRONICS, FASHION, COMPUTING) */}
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
            <div className="w-10 h-10 rounded-full bg-[#20ce41]/15 text-[#20ce41] flex items-center justify-center shrink-0">
              <i className="fa-solid fa-shield-halved text-lg" />
            </div>
            <div>
              <p className="font-bold text-gray-900 text-sm">100% Genuine Products</p>
              <p className="text-xs text-gray-500">Official Electronics, Fashion &amp; Computing brands</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#150089]/10 text-[#150089] flex items-center justify-center shrink-0">
              <i className="fa-solid fa-truck-fast text-lg" />
            </div>
            <div>
              <p className="font-bold text-gray-900 text-sm">Nationwide Uganda Delivery</p>
              <p className="text-xs text-gray-500">Kampala Express &amp; Upcountry Door Delivery</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#20ce41]/15 text-[#20ce41] flex items-center justify-center shrink-0">
              <i className="fa-solid fa-mobile-screen-button text-lg" />
            </div>
            <div>
              <p className="font-bold text-gray-900 text-sm">Flexible UGX Payments</p>
              <p className="text-xs text-gray-500">MTN MoMo, Airtel Money &amp; Cash on Delivery</p>
            </div>
          </div>
        </div>

        <h3 className="text-base font-bold text-[#150089]">
          Hapa Uganda — Online Shopping for Electronics, Fashion &amp; Computing
        </h3>
        <p>
          Discover top deals across <strong>Electronics</strong> (Smart TVs, Bluetooth speakers, headphones,
          smartwatches &amp; cameras), <strong>Fashion</strong> (sneakers, watches, bags, jackets &amp; apparel),
          and <strong>Computing</strong> (HP, Dell, Lenovo &amp; Apple laptops, monitors, SSDs &amp; accessories)
          — all priced in <strong>Ugandan Shillings (UGX)</strong>. Enjoy daily Flash Sales and fast Doorstep Delivery
          across Kampala, Entebbe, Jinja, Mbarara, Gulu, and Mbale with
          MTN Mobile Money, Airtel Money, and Pay-on-Delivery.
        </p>
      </section>
    </div>
  );
}
