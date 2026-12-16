import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  X,
  ShoppingCart,
  Search,
  ChevronDown,
  User,
  HelpCircle,
  Heart,
  Package,
  Phone,
  MessageCircle,
  ShieldCheck,
  LogOut,
  Sparkles,
  Zap,
  ChevronRight,
} from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import {
  STORE_CATEGORIES,
  getCatalogProducts,
  formatUGX,
  EnrichedProduct,
} from '../utils/marketplace';

export default function Navbar() {
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isCategoriesFlyoutOpen, setIsCategoriesFlyoutOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<'account' | 'help' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<EnrichedProduct[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount, wishlistIds } = useCart();
  const { user, logout } = useAuth();

  const headerRef = useRef<HTMLDivElement>(null);

  // Sync search input when URL ?search= changes
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('search') || '';
    setSearchQuery(q);
    setShowSuggestions(false);
    setActiveDropdown(null);
    setIsCategoriesFlyoutOpen(false);
    setIsMobileDrawerOpen(false);
  }, [location.pathname, location.search]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
        setShowSuggestions(false);
        setIsCategoriesFlyoutOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    const trimmed = value.trim().toLowerCase();
    if (trimmed.length >= 2) {
      const matches = getCatalogProducts()
        .filter(
          (p) =>
            p.name.toLowerCase().includes(trimmed) ||
            p.category.toLowerCase().includes(trimmed) ||
            p.brand.toLowerCase().includes(trimmed)
        )
        .slice(0, 8);
      setSearchResults(matches);
      setShowSuggestions(true);
    } else {
      setSearchResults([]);
      setShowSuggestions(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
  };

  return (
    <header ref={headerRef} className="sticky top-0 left-0 right-0 z-50 w-full shadow-sm">
      {/* Top Jumia-style Promo & Call-to-Order Strip */}
      <div className="bg-[#150089] text-white text-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-8 flex items-center justify-between">
          <Link
            to="/products?deal=flash"
            className="flex items-center gap-1.5 font-semibold text-[#20ce41] hover:underline truncate"
          >
            <Zap className="w-3.5 h-3.5 fill-current shrink-0" />
            <span>FLASH SALES LIVE — UP TO 45% OFF DAILY!</span>
          </Link>

          <div className="hidden md:flex items-center gap-6 text-white/90">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#20ce41]" />
              Free Kampala Pickup Over UGX 180,000
            </span>
            <a
              href="tel:+256776203930"
              className="flex items-center gap-1.5 font-bold text-white hover:text-[#20ce41] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#20ce41]" />
              CALL TO ORDER: 0776 203 930
            </a>
          </div>
        </div>
      </div>

      {/* Main White Marketplace Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3">
          <div className="flex items-center justify-between gap-3 lg:gap-6">
            {/* Left: Categories Hamburger + Brand Logo */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Mobile Drawer Button */}
              <button
                onClick={() => setIsMobileDrawerOpen(true)}
                className="lg:hidden p-2 rounded-md text-gray-700 hover:bg-gray-100 hover:text-[#150089]"
                aria-label="Open menu"
              >
                <Menu className="w-6 h-6" />
              </button>

              {/* Desktop Categories Flyout Trigger (especially handy off homepage) */}
              <div className="relative hidden lg:block">
                <button
                  onClick={() => setIsCategoriesFlyoutOpen((prev) => !prev)}
                  className="p-2 rounded-md text-gray-700 hover:bg-gray-100 hover:text-[#150089] transition-colors"
                  title="Browse Categories"
                  aria-label="Browse Categories"
                >
                  <Menu className="w-6 h-6" />
                </button>

                {isCategoriesFlyoutOpen && (
                  <div className="absolute left-0 top-full mt-2 w-64 bg-white rounded-md shadow-xl border border-gray-200 py-2 z-50">
                    <div className="px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-400 border-b border-gray-100">
                      All Categories
                    </div>
                    {STORE_CATEGORIES.map((cat) => (
                      <Link
                        key={cat}
                        to={`/products?category=${encodeURIComponent(cat)}`}
                        onClick={() => setIsCategoriesFlyoutOpen(false)}
                        className="flex items-center justify-between px-4 py-2 text-sm text-gray-700 hover:bg-blue-50/60 hover:text-[#150089] hover:font-medium transition-colors"
                      >
                        <span>{cat}</span>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </Link>
                    ))}
                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <Link
                        to="/products"
                        onClick={() => setIsCategoriesFlyoutOpen(false)}
                        className="block px-4 py-2 text-xs font-bold text-[#20ce41] hover:underline"
                      >
                        VIEW ALL PRODUCTS →
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <Link to="/" className="flex items-center gap-2 group">
                <img
                  src="/images/HAPA LOGO.png"
                  alt="Hapa E-Commerce"
                  className="h-11 sm:h-14 w-auto object-contain"
                />
              </Link>
            </div>

            {/* Center: Desktop Jumia-style Search Bar + SEARCH Button */}
            <div className="hidden md:block flex-1 max-w-2xl relative">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    onFocus={() => {
                      if (searchResults.length > 0) setShowSuggestions(true);
                    }}
                    placeholder="Search products, brands and categories..."
                    className="w-full pl-10 pr-9 py-2.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:border-[#150089] focus:ring-1 focus:ring-[#150089] text-gray-800 placeholder-gray-400"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSearchResults([]);
                        setShowSuggestions(false);
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  className="bg-[#20ce41] hover:bg-[#1ab338] text-white font-bold text-sm px-5 py-2.5 rounded-md shadow-sm transition-colors uppercase tracking-wide shrink-0"
                >
                  Search
                </button>
              </form>

              {/* Live Autocomplete Suggestions Dropdown */}
              {showSuggestions && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-md shadow-2xl border border-gray-200 overflow-hidden z-50">
                  <div className="max-h-96 overflow-y-auto divide-y divide-gray-100">
                    {searchResults.map((product) => (
                      <Link
                        key={product.id}
                        to={`/shop-detail/${product.id}`}
                        onClick={() => setShowSuggestions(false)}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors"
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-11 h-11 object-contain rounded border border-gray-100 bg-white p-0.5 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-gray-800 truncate">
                            {product.name}
                          </p>
                          <p className="text-xs text-gray-500">{product.category}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-sm font-bold text-[#150089]">
                            {formatUGX(product.price)}
                          </div>
                          {product.discountPercent > 0 && (
                            <span className="text-[11px] font-semibold text-[#20ce41]">
                              -{product.discountPercent}%
                            </span>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleSearchSubmit}
                    className="w-full py-2.5 bg-gray-50 text-center text-xs font-bold text-[#150089] hover:bg-gray-100 border-t border-gray-200 uppercase"
                  >
                    See all results for &ldquo;{searchQuery}&rdquo;
                  </button>
                </div>
              )}
            </div>

            {/* Right: Account, Help, Cart Controls */}
            <div className="flex items-center gap-1 sm:gap-3 shrink-0">
              {/* Account Dropdown */}
              <div className="relative">
                <button
                  onClick={() =>
                    setActiveDropdown((prev) => (prev === 'account' ? null : 'account'))
                  }
                  className={`flex items-center gap-1.5 px-2.5 py-2 rounded-md text-sm font-semibold transition-colors ${
                    activeDropdown === 'account'
                      ? 'bg-gray-100 text-[#150089]'
                      : 'text-gray-700 hover:text-[#150089] hover:bg-gray-50'
                  }`}
                >
                  <User className="w-5 h-5" />
                  <span className="hidden sm:inline max-w-[110px] truncate">
                    {user ? `Hi, ${user.username}` : 'Account'}
                  </span>
                  <ChevronDown className="w-4 h-4 hidden sm:inline" />
                </button>

                {activeDropdown === 'account' && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-md shadow-xl border border-gray-200 py-2 z-50">
                    {!user ? (
                      <div className="px-4 pb-3 pt-1 border-b border-gray-100">
                        <Link
                          to="/login"
                          onClick={() => setActiveDropdown(null)}
                          className="block w-full bg-[#20ce41] hover:bg-[#1ab338] text-white text-center font-bold text-sm py-2.5 rounded-md shadow-sm uppercase transition-colors"
                        >
                          Sign In
                        </Link>
                        <p className="text-center text-xs text-gray-500 mt-2">
                          New customer?{' '}
                          <Link
                            to="/register"
                            onClick={() => setActiveDropdown(null)}
                            className="text-[#150089] font-semibold hover:underline"
                          >
                            Create account
                          </Link>
                        </p>
                      </div>
                    ) : (
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-xs text-gray-500">Signed in as</p>
                        <p className="text-sm font-bold text-[#150089] truncate">{user.email}</p>
                      </div>
                    )}

                    <div className="py-1">
                      <Link
                        to={user ? '/cart' : '/login'}
                        onClick={() => setActiveDropdown(null)}
                        className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#150089]"
                      >
                        <User className="w-4 h-4 text-gray-500" />
                        <span>My Account</span>
                      </Link>
                      <Link
                        to="/cart"
                        onClick={() => setActiveDropdown(null)}
                        className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#150089]"
                      >
                        <Package className="w-4 h-4 text-gray-500" />
                        <span>Orders &amp; Cart</span>
                      </Link>
                      <Link
                        to="/products?wishlist=true"
                        onClick={() => setActiveDropdown(null)}
                        className="flex items-center justify-between px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#150089]"
                      >
                        <span className="flex items-center gap-3">
                          <Heart className="w-4 h-4 text-gray-500" />
                          <span>Saved Items</span>
                        </span>
                        {wishlistIds.length > 0 && (
                          <span className="text-xs font-bold bg-[#150089] text-white px-2 py-0.5 rounded-full">
                            {wishlistIds.length}
                          </span>
                        )}
                      </Link>
                      {user?.role === 'admin' && (
                        <Link
                          to="/admin"
                          onClick={() => setActiveDropdown(null)}
                          className="flex items-center gap-3 px-4 py-2 text-sm font-semibold text-[#150089] hover:bg-blue-50"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          <span>Admin Dashboard</span>
                        </Link>
                      )}
                    </div>

                    {user && (
                      <div className="border-t border-gray-100 pt-1">
                        <button
                          onClick={() => {
                            logout();
                            setActiveDropdown(null);
                          }}
                          className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Logout</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Help Dropdown */}
              <div className="relative hidden sm:block">
                <button
                  onClick={() =>
                    setActiveDropdown((prev) => (prev === 'help' ? null : 'help'))
                  }
                  className={`flex items-center gap-1.5 px-2.5 py-2 rounded-md text-sm font-semibold transition-colors ${
                    activeDropdown === 'help'
                      ? 'bg-gray-100 text-[#150089]'
                      : 'text-gray-700 hover:text-[#150089] hover:bg-gray-50'
                  }`}
                >
                  <HelpCircle className="w-5 h-5" />
                  <span>Help</span>
                  <ChevronDown className="w-4 h-4" />
                </button>

                {activeDropdown === 'help' && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-md shadow-xl border border-gray-200 py-2 z-50">
                    <Link
                      to="/help"
                      onClick={() => setActiveDropdown(null)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#150089]"
                    >
                      Help Center
                    </Link>
                    <Link
                      to="/help/shipping"
                      onClick={() => setActiveDropdown(null)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#150089]"
                    >
                      Shipping &amp; Pickup Stations
                    </Link>
                    <Link
                      to="/help/payments"
                      onClick={() => setActiveDropdown(null)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#150089]"
                    >
                      Payment Options (MoMo)
                    </Link>
                    <Link
                      to="/help/returns"
                      onClick={() => setActiveDropdown(null)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#150089]"
                    >
                      Returns &amp; Refunds
                    </Link>
                    <Link
                      to="/contact"
                      onClick={() => setActiveDropdown(null)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#150089]"
                    >
                      Contact Us
                    </Link>
                    <div className="px-3 pt-2 mt-1 border-t border-gray-100">
                      <a
                        href="https://wa.me/256754507334"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 w-full bg-[#20ce41] hover:bg-[#1ab338] text-white font-bold text-xs py-2.5 rounded-md shadow-sm uppercase transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        WhatsApp Live Chat
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Cart Link */}
              <Link
                to="/cart"
                className="flex items-center gap-2 px-2.5 py-2 rounded-md text-sm font-semibold text-gray-700 hover:text-[#150089] hover:bg-gray-50 transition-colors"
              >
                <div className="relative">
                  <ShoppingCart className="w-5 h-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-[#20ce41] text-white text-[10px] font-extrabold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center shadow-sm">
                      {cartCount}
                    </span>
                  )}
                </div>
                <span className="hidden sm:inline">Cart</span>
              </Link>
            </div>
          </div>

          {/* Mobile Jumia-style Full-Width Search Row */}
          <form onSubmit={handleSearchSubmit} className="mt-2.5 md:hidden relative">
            <div className="flex items-center gap-1.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search products, brands and categories..."
                  className="w-full pl-9 pr-8 py-2 text-sm border border-gray-300 rounded-full focus:outline-none focus:border-[#150089] text-gray-800"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSearchResults([]);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="bg-[#20ce41] text-white text-xs font-bold px-3.5 py-2 rounded-full uppercase"
              >
                Go
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Mobile Left Slide-Out Categories & Navigation Drawer */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setIsMobileDrawerOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] bg-white h-full overflow-y-auto shadow-2xl flex flex-col z-10">
            <div className="bg-[#150089] text-white px-4 py-4 flex items-center justify-between">
              <span className="font-extrabold tracking-tight text-base">PURE ESSENCE UG</span>
              <button
                onClick={() => setIsMobileDrawerOpen(false)}
                className="p-1 rounded hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-2 border-b border-gray-200">
              <Link
                to="/products?deal=flash"
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-bold text-[#20ce41] hover:bg-green-50"
              >
                <Zap className="w-4 h-4 fill-current" />
                <span>Flash Sales</span>
              </Link>
              <Link
                to="/products?wishlist=true"
                className="flex items-center justify-between px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                <span className="flex items-center gap-2.5">
                  <Heart className="w-4 h-4 text-[#150089]" />
                  <span>Saved Items</span>
                </span>
                {wishlistIds.length > 0 && (
                  <span className="text-xs font-bold bg-[#150089] text-white px-2 py-0.5 rounded-full">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>
            </div>

            <div className="py-2 flex-1">
              <div className="px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-gray-400">
                Our Categories
              </div>
              {STORE_CATEGORIES.map((cat) => (
                <Link
                  key={cat}
                  to={`/products?category=${encodeURIComponent(cat)}`}
                  className="flex items-center justify-between px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#150089]"
                >
                  <span>{cat}</span>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </Link>
              ))}
              <Link
                to="/products"
                className="block px-4 py-2.5 text-sm font-bold text-[#150089] hover:bg-blue-50"
              >
                See All Products
              </Link>
            </div>

            <div className="border-t border-gray-200 py-2 bg-gray-50">
              <Link
                to="/help"
                className="block px-4 py-2 text-sm text-gray-700 hover:text-[#150089]"
              >
                Help Center
              </Link>
              <Link
                to="/contact"
                className="block px-4 py-2 text-sm text-gray-700 hover:text-[#150089]"
              >
                Contact Us
              </Link>
              <a
                href="tel:+256776203930"
                className="block px-4 py-2 text-sm font-bold text-[#150089]"
              >
                Call to Order: 0776 203 930
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
