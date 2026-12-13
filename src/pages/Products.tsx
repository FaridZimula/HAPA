import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ChevronRight,
  SlidersHorizontal,
  X,
  Search,
  Star,
  Zap,
  ChevronLeft,
} from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import {
  STORE_CATEGORIES,
  getCatalogProducts,
  formatUGX,
} from '../utils/marketplace';

const ITEMS_PER_PAGE = 24;

const priceBrackets = [
  { label: 'Under UGX 100,000', min: 0, max: 100000 },
  { label: 'UGX 100,000 - 300,000', min: 100000, max: 300000 },
  { label: 'UGX 300,000 - 1,000,000', min: 300000, max: 1000000 },
  { label: 'Above UGX 1,000,000', min: 1000000, max: 99999999 },
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { wishlistIds } = useCart();

  // Read filters from URL query parameters
  const selectedCategory = searchParams.get('category') || 'All';
  const searchQuery = searchParams.get('search') || '';
  const isFlashDeal = searchParams.get('deal') === 'flash';
  const isWishlistOnly = searchParams.get('wishlist') === 'true';
  const expressOnly = searchParams.get('express') === 'true';
  const minDiscount = Number(searchParams.get('discount') || 0);
  const minRating = Number(searchParams.get('rating') || 0);
  const sortBy = searchParams.get('sort') || 'popular';
  const minPriceParam = searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : null;
  const maxPriceParam = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : null;

  // Local UI states
  const [minPriceInput, setMinPriceInput] = useState(minPriceParam ? String(minPriceParam) : '');
  const [maxPriceInput, setMaxPriceInput] = useState(maxPriceParam ? String(maxPriceParam) : '');
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [brandSearch, setBrandSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const catalog = useMemo(() => getCatalogProducts(), []);

  useEffect(() => {
    setMinPriceInput(minPriceParam ? String(minPriceParam) : '');
    setMaxPriceInput(maxPriceParam ? String(maxPriceParam) : '');
    setCurrentPage(1);
  }, [
    selectedCategory,
    searchQuery,
    isFlashDeal,
    isWishlistOnly,
    expressOnly,
    minDiscount,
    minRating,
    sortBy,
    minPriceParam,
    maxPriceParam,
  ]);

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All' || value === '0' || value === 'false') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSelectedBrands([]);
    setBrandSearch('');
    setMinPriceInput('');
    setMaxPriceInput('');
    setSearchParams(new URLSearchParams());
  };

  const applyCustomPrice = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (minPriceInput.trim()) next.set('minPrice', minPriceInput.trim());
    else next.delete('minPrice');
    if (maxPriceInput.trim()) next.set('maxPrice', maxPriceInput.trim());
    else next.delete('maxPrice');
    setSearchParams(next);
  };

  // Base category + search filtered list (used to compute available brands)
  const baseFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (isWishlistOnly && !wishlistIds.includes(String(p.id))) return false;
      if (isFlashDeal && p.discountPercent < 25) return false;
      if (q) {
        const matches =
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [catalog, selectedCategory, isWishlistOnly, isFlashDeal, searchQuery, wishlistIds]);

  // Top brands in current base selection
  const availableBrands = useMemo(() => {
    const counts = new Map<string, number>();
    baseFiltered.forEach((p) => {
      counts.set(p.brand, (counts.get(p.brand) || 0) + 1);
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([brand, count]) => ({ brand, count }));
  }, [baseFiltered]);

  // Apply remaining sidebar filters & sort
  const filteredAndSorted = useMemo(() => {
    const list = baseFiltered.filter((p) => {
      if (expressOnly && !p.isExpress) return false;
      if (minDiscount > 0 && p.discountPercent < minDiscount) return false;
      if (minRating > 0 && p.rating < minRating) return false;
      if (minPriceParam !== null && p.price < minPriceParam) return false;
      if (maxPriceParam !== null && p.price > maxPriceParam) return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'discount':
          return b.discountPercent - a.discountPercent;
        case 'rating':
          return b.rating - a.rating || b.reviewCount - a.reviewCount;
        case 'name':
          return a.name.localeCompare(b.name);
        case 'popular':
        default:
          return b.reviewCount - a.reviewCount;
      }
    });
  }, [
    baseFiltered,
    expressOnly,
    minDiscount,
    minRating,
    minPriceParam,
    maxPriceParam,
    selectedBrands,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filteredAndSorted.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const toggleBrand = (brand: string) => {
    setCurrentPage(1);
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const pageHeading = isWishlistOnly
    ? 'Saved Items (Wishlist)'
    : isFlashDeal
    ? 'Flash Sales — Limited Time Deals'
    : searchQuery
    ? `Search results for "${searchQuery}"`
    : selectedCategory === 'All'
    ? 'All Products Catalog'
    : selectedCategory;

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    Boolean(searchQuery) ||
    isFlashDeal ||
    isWishlistOnly ||
    expressOnly ||
    minDiscount > 0 ||
    minRating > 0 ||
    minPriceParam !== null ||
    maxPriceParam !== null ||
    selectedBrands.length > 0;

  const filterSidebarContent = (
    <div className="space-y-5 text-sm">
      {/* Category Filter */}
      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-900 mb-2.5">
          Category
        </h3>
        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={() => updateParam('category', 'All')}
              className={`w-full text-left px-2.5 py-1.5 rounded text-xs sm:text-sm flex items-center justify-between ${
                selectedCategory === 'All'
                  ? 'bg-[#150089] text-white font-bold'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span>All Products</span>
              <span className="text-[11px] opacity-75">{catalog.length}</span>
            </button>
          </li>
          {STORE_CATEGORIES.map((cat) => {
            const count = catalog.filter((p) => p.category === cat).length;
            const active = selectedCategory === cat;
            return (
              <li key={cat}>
                <button
                  type="button"
                  onClick={() => updateParam('category', cat)}
                  className={`w-full text-left px-2.5 py-1.5 rounded text-xs sm:text-sm flex items-center justify-between ${
                    active
                      ? 'bg-[#150089] text-white font-bold'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="truncate">{cat}</span>
                  <span className="text-[11px] opacity-75">{count}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Express Delivery Filter */}
      <div className="border-t border-gray-200 pt-4">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-900 mb-2">
          Express Delivery
        </h3>
        <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-700">
          <input
            type="checkbox"
            checked={expressOnly}
            onChange={(e) => updateParam('express', e.target.checked ? 'true' : null)}
            className="rounded text-[#20ce41] focus:ring-[#20ce41]"
          />
          <span className="inline-flex items-center gap-1 font-extrabold bg-[#150089] text-white px-1.5 py-0.5 rounded-sm text-[10px] uppercase">
            <Zap className="w-3 h-3 text-[#20ce41] fill-current" /> Pure Express
          </span>
        </label>
      </div>

      {/* Price (UGX) Filter */}
      <div className="border-t border-gray-200 pt-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-900">
            Price (UGX)
          </h3>
          {(minPriceParam !== null || maxPriceParam !== null) && (
            <button
              type="button"
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                next.delete('minPrice');
                next.delete('maxPrice');
                setSearchParams(next);
              }}
              className="text-[11px] font-bold text-[#20ce41] hover:underline"
            >
              Reset
            </button>
          )}
        </div>

        <form onSubmit={applyCustomPrice} className="space-y-2 mb-3">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              step={500}
              placeholder="Min"
              value={minPriceInput}
              onChange={(e) => setMinPriceInput(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:border-[#150089]"
            />
            <input
              type="number"
              min={0}
              step={500}
              placeholder="Max"
              value={maxPriceInput}
              onChange={(e) => setMaxPriceInput(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:border-[#150089]"
            />
          </div>
          <button
            type="submit"
            className="w-full py-1.5 bg-[#20ce41] hover:bg-[#1ab338] text-white font-bold text-xs rounded uppercase transition-colors"
          >
            Apply Price
          </button>
        </form>

        <div className="space-y-1">
          {priceBrackets.map((b) => {
            const isSelected = minPriceParam === b.min && maxPriceParam === b.max;
            return (
              <button
                key={b.label}
                type="button"
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.set('minPrice', String(b.min));
                  next.set('maxPrice', String(b.max));
                  setSearchParams(next);
                }}
                className={`block w-full text-left text-xs px-2 py-1 rounded ${
                  isSelected
                    ? 'bg-green-50 text-[#150089] font-bold'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {b.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Discount Percentage */}
      <div className="border-t border-gray-200 pt-4">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-900 mb-2">
          Discount Percentage
        </h3>
        <div className="space-y-1.5">
          {[40, 30, 20, 10].map((pct) => (
            <label key={pct} className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
              <input
                type="radio"
                name="discountFilter"
                checked={minDiscount === pct}
                onChange={() => updateParam('discount', String(pct))}
                className="text-[#20ce41] focus:ring-[#20ce41]"
              />
              <span>{pct}% or more</span>
            </label>
          ))}
          {minDiscount > 0 && (
            <button
              type="button"
              onClick={() => updateParam('discount', null)}
              className="text-[11px] text-[#150089] font-semibold hover:underline"
            >
              Show all discounts
            </button>
          )}
        </div>
      </div>

      {/* Brand Filter */}
      {availableBrands.length > 0 && (
        <div className="border-t border-gray-200 pt-4">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-900 mb-2">
            Brand
          </h3>
          <div className="relative mb-2">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search brand..."
              value={brandSearch}
              onChange={(e) => setBrandSearch(e.target.value)}
              className="w-full pl-8 pr-2 py-1.5 text-xs border border-gray-300 rounded-full focus:outline-none focus:border-[#150089]"
            />
          </div>
          <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
            {availableBrands
              .filter((b) => b.brand.toLowerCase().includes(brandSearch.toLowerCase()))
              .map(({ brand, count }) => (
                <label
                  key={brand}
                  className="flex items-center justify-between gap-2 text-xs text-gray-700 cursor-pointer"
                >
                  <span className="flex items-center gap-2 truncate">
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(brand)}
                      onChange={() => toggleBrand(brand)}
                      className="rounded text-[#20ce41] focus:ring-[#20ce41]"
                    />
                    <span className="truncate">{brand}</span>
                  </span>
                  <span className="text-[10px] text-gray-400">({count})</span>
                </label>
              ))}
          </div>
        </div>
      )}

      {/* Product Rating */}
      <div className="border-t border-gray-200 pt-4">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-900 mb-2">
          Product Rating
        </h3>
        <div className="space-y-1.5">
          {[4, 3].map((stars) => (
            <button
              key={stars}
              type="button"
              onClick={() =>
                updateParam('rating', minRating === stars ? null : String(stars))
              }
              className={`flex items-center gap-1.5 text-xs w-full px-2 py-1 rounded ${
                minRating === stars ? 'bg-blue-50 font-bold text-[#150089]' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${i < stars ? 'fill-current' : 'text-gray-300'}`}
                  />
                ))}
              </div>
              <span>&amp; above</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4">
      {/* Breadcrumb Row */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-4 overflow-x-auto whitespace-nowrap">
        <Link to="/" className="hover:text-[#150089]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <Link to="/products" className="hover:text-[#150089]">
          All Products
        </Link>
        {selectedCategory !== 'All' && (
          <>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            <span className="font-semibold text-gray-800">{selectedCategory}</span>
          </>
        )}
        {isFlashDeal && (
          <>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            <span className="font-semibold text-[#20ce41]">Flash Sales</span>
          </>
        )}
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Desktop Left Filter Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 bg-white rounded-md shadow-sm border border-gray-200 p-4 sticky top-28">
          {filterSidebarContent}
        </aside>

        {/* Main Right Catalog Card */}
        <div className="lg:col-span-9 bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden">
          {/* Header & Sort Bar */}
          <div className="px-4 py-3.5 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-gray-900">{pageHeading}</h1>
              <p className="text-xs text-gray-500 mt-0.5">
                ({filteredAndSorted.length.toLocaleString()} products found)
              </p>
            </div>

            <div className="flex items-center gap-2">
              {/* Mobile Filter Drawer Trigger */}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 border border-gray-300 rounded-md text-xs font-bold text-[#150089] bg-gray-50"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filters
              </button>

              <div className="flex items-center gap-1.5 text-xs sm:text-sm">
                <span className="text-gray-600 font-medium hidden sm:inline">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => updateParam('sort', e.target.value)}
                  className="border border-gray-300 rounded-md px-2.5 py-1.5 text-xs sm:text-sm font-semibold text-gray-800 focus:outline-none focus:border-[#150089] bg-white"
                >
                  <option value="popular">Popularity</option>
                  <option value="discount">Biggest Discount</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Product Rating</option>
                  <option value="name">Name: A - Z</option>
                </select>
              </div>
            </div>
          </div>

          {/* Active Filter Chips */}
          {hasActiveFilters && (
            <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex flex-wrap items-center gap-2 text-xs">
              {selectedCategory !== 'All' && (
                <span className="inline-flex items-center gap-1 bg-white border border-gray-200 px-2.5 py-1 rounded-full font-medium text-gray-700">
                  Category: {selectedCategory}
                  <button onClick={() => updateParam('category', 'All')}>
                    <X className="w-3 h-3 text-gray-400 hover:text-gray-700" />
                  </button>
                </span>
              )}
              {searchQuery && (
                <span className="inline-flex items-center gap-1 bg-white border border-gray-200 px-2.5 py-1 rounded-full font-medium text-gray-700">
                  &ldquo;{searchQuery}&rdquo;
                  <button onClick={() => updateParam('search', null)}>
                    <X className="w-3 h-3 text-gray-400 hover:text-gray-700" />
                  </button>
                </span>
              )}
              {isFlashDeal && (
                <span className="inline-flex items-center gap-1 bg-green-50 border border-green-200 px-2.5 py-1 rounded-full font-semibold text-[#158029]">
                  Flash Deals
                  <button onClick={() => updateParam('deal', null)}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {expressOnly && (
                <span className="inline-flex items-center gap-1 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full font-semibold text-[#150089]">
                  Pure Express
                  <button onClick={() => updateParam('express', null)}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {(minPriceParam !== null || maxPriceParam !== null) && (
                <span className="inline-flex items-center gap-1 bg-white border border-gray-200 px-2.5 py-1 rounded-full font-medium text-gray-700">
                  {minPriceParam ? formatUGX(minPriceParam) : 'UGX 0'} –{' '}
                  {maxPriceParam && maxPriceParam < 9000000 ? formatUGX(maxPriceParam) : 'Any'}
                  <button
                    onClick={() => {
                      const next = new URLSearchParams(searchParams);
                      next.delete('minPrice');
                      next.delete('maxPrice');
                      setSearchParams(next);
                    }}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {selectedBrands.map((b) => (
                <span
                  key={b}
                  className="inline-flex items-center gap-1 bg-white border border-gray-200 px-2.5 py-1 rounded-full font-medium text-gray-700"
                >
                  {b}
                  <button onClick={() => toggleBrand(b)}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}

              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-bold text-[#150089] hover:text-[#20ce41] ml-auto uppercase"
              >
                Clear All
              </button>
            </div>
          )}

          {/* Product Grid */}
          {paginatedProducts.length > 0 ? (
            <div className="p-3 sm:p-4 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {paginatedProducts.map((product) => (
                <ProductCard key={product.id} product={product} showStockBar={isFlashDeal} />
              ))}
            </div>
          ) : (
            <div className="py-16 px-4 text-center">
              <p className="text-lg font-bold text-gray-800 mb-1">No matching products found</p>
              <p className="text-sm text-gray-500 mb-5">
                Try adjusting your UGX price filter, category, or search keywords.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="bg-[#20ce41] hover:bg-[#1ab338] text-white font-bold text-sm px-6 py-2.5 rounded-md uppercase transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          )}

          {/* Jumia-style Pagination Bar */}
          {totalPages > 1 && (
            <div className="px-4 py-4 border-t border-gray-200 flex items-center justify-center gap-1.5 flex-wrap">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => {
                  setCurrentPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="p-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 2)
                .map((pageNum, idx, arr) => {
                  const prev = arr[idx - 1];
                  const showEllipsis = prev && pageNum - prev > 1;
                  return (
                    <React.Fragment key={pageNum}>
                      {showEllipsis && <span className="px-1 text-gray-400">…</span>}
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentPage(pageNum);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`min-w-[34px] h-8 px-2 rounded text-xs font-bold transition-colors ${
                          safePage === pageNum
                            ? 'bg-[#150089] text-white'
                            : 'border border-gray-200 text-gray-700 hover:border-[#20ce41]'
                        }`}
                      >
                        {pageNum}
                      </button>
                    </React.Fragment>
                  );
                })}

              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() => {
                  setCurrentPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="p-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-4 z-10 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-200">
              <h2 className="font-extrabold text-base text-[#150089] uppercase">Filter Products</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 text-gray-500 hover:text-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterSidebarContent}
            <div className="mt-6 pt-3 border-t border-gray-200">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full py-2.5 bg-[#150089] text-white font-bold text-xs rounded uppercase"
              >
                Show {filteredAndSorted.length} Results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
