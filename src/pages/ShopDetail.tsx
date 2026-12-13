import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Star,
  Heart,
  ShoppingCart,
  Plus,
  Minus,
  Truck,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Zap,
  ChevronRight,
  MessageCircle,
  Phone,
  CheckCircle2,
  Store,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import ProductImage from '../components/ProductImage';
import ProductCard from '../components/ProductCard';
import {
  getCatalogProducts,
  formatUGX,
  UGANDA_REGIONS,
  FREE_DELIVERY_THRESHOLD,
  recordRecentlyViewed,
  getRecentlyViewedProducts,
  EnrichedProduct,
} from '../utils/marketplace';

export default function ShopDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, updateQuantity, getItemQuantity, toggleWishlist, isInWishlist } = useCart();

  const [selectedRegionName, setSelectedRegionName] = useState(UGANDA_REGIONS[0].name);
  const [recentlyViewed, setRecentlyViewed] = useState<EnrichedProduct[]>([]);

  const catalog = useMemo(() => getCatalogProducts(), []);
  const product = useMemo(
    () => catalog.find((p) => String(p.id) === String(id)),
    [catalog, id]
  );

  useEffect(() => {
    if (product) {
      recordRecentlyViewed(product.id);
      setRecentlyViewed(getRecentlyViewedProducts(product.id));
    }
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return catalog
      .filter((p) => p.category === product.category && String(p.id) !== String(product.id))
      .slice(0, 6);
  }, [catalog, product]);

  const selectedRegion = useMemo(
    () => UGANDA_REGIONS.find((r) => r.name === selectedRegionName) || UGANDA_REGIONS[0],
    [selectedRegionName]
  );

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-md shadow-sm border border-gray-200 p-10">
          <h2 className="text-2xl font-extrabold text-[#150089] mb-3">Product Not Found</h2>
          <p className="text-gray-600 text-sm mb-6">
            Sorry, we couldn&apos;t find the product you&apos;re looking for.
          </p>
          <Link
            to="/products"
            className="inline-block bg-[#20ce41] hover:bg-[#1ab338] text-white font-bold text-sm px-6 py-2.5 rounded-md uppercase transition-colors"
          >
            Browse All Products
          </Link>
        </div>
      </div>
    );
  }

  const qtyInCart = getItemQuantity(product.id);
  const wished = isInWishlist(product.id);
  const qualifiesForFreePickup = product.price >= FREE_DELIVERY_THRESHOLD;

  const reviews = [
    {
      id: 1,
      user: 'Sarah N.',
      location: 'Kampala',
      rating: 5,
      title: 'Original product & fast delivery!',
      comment:
        'Ordered in the morning and picked it up at Oasis Mall the same afternoon. Packaging was sealed and genuine.',
      date: '2 days ago',
    },
    {
      id: 2,
      user: 'David K.',
      location: 'Entebbe',
      rating: 5,
      title: 'Great value in UGX',
      comment:
        'Much easier paying directly with MTN Mobile Money. Exactly as described and works great.',
      date: '1 week ago',
    },
    {
      id: 3,
      user: 'Grace A.',
      location: 'Mbarara',
      rating: 4,
      title: 'Well packaged upcountry delivery',
      comment:
        'Arrived at the Mbarara pickup station in 3 days. Very happy with the quality.',
      date: '2 weeks ago',
    },
  ];

  const handleAdd = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
      quantity: 1,
    });
  };

  const handleBuyNow = () => {
    if (qtyInCart === 0) {
      handleAdd();
    }
    navigate('/checkout');
  };

  const whatsappDirectUrl = `https://wa.me/256754507334?text=${encodeURIComponent(
    `Hello! I would like to order:\n${product.name}\nPrice: ${formatUGX(product.price)}`
  )}`;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 space-y-5">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-500 overflow-x-auto whitespace-nowrap">
        <Link to="/" className="hover:text-[#150089]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <Link
          to={`/products?category=${encodeURIComponent(product.category)}`}
          className="hover:text-[#150089]"
        >
          {product.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <span className="text-gray-800 font-medium truncate max-w-xs sm:max-w-md">
          {product.name}
        </span>
      </nav>

      {/* Main 3-Column Jumia Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left + Center Main Product Card (9 cols) */}
        <div className="lg:col-span-9 bg-white rounded-md shadow-sm border border-gray-200 p-4 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Image Column (5 cols) */}
            <div className="md:col-span-5">
              <div className="relative aspect-square rounded-md border border-gray-100 bg-white flex items-center justify-center overflow-hidden p-4 group">
                {product.discountPercent > 0 && (
                  <span className="absolute top-3 left-3 z-10 bg-[#20ce41] text-white text-xs font-extrabold px-2 py-0.5 rounded">
                    -{product.discountPercent}%
                  </span>
                )}
                <ProductImage
                  src={product.image}
                  alt={product.name}
                  category={product.category}
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                <span>100% Authentic Product</span>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="inline-flex items-center gap-1.5 font-semibold text-gray-700 hover:text-[#150089]"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      wished ? 'fill-[#20ce41] text-[#20ce41]' : 'text-gray-400'
                    }`}
                  />
                  <span>{wished ? 'Saved' : 'Save Item'}</span>
                </button>
              </div>
            </div>

            {/* Product Details & Buy Box (7 cols) */}
            <div className="md:col-span-7 flex flex-col">
              {/* Top Badges */}
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="bg-[#150089] text-white text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-sm">
                  Official Store
                </span>
                {product.isExpress && (
                  <span className="inline-flex items-center gap-1 bg-[#20ce41]/15 text-[#158029] text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-sm">
                    <Zap className="w-3 h-3 fill-current" /> Pure Express
                  </span>
                )}
              </div>

              {/* Title */}
              <h1 className="text-lg sm:text-xl font-bold text-gray-900 leading-snug">
                {product.name}
              </h1>

              {/* Brand & Rating */}
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-600 pb-3 border-b border-gray-100">
                <span>
                  Brand:{' '}
                  <Link
                    to={`/products?search=${encodeURIComponent(product.brand)}`}
                    className="text-[#150089] font-semibold hover:underline"
                  >
                    {product.brand}
                  </Link>
                </span>
                <span className="text-gray-300">|</span>
                <div className="flex items-center gap-1">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < Math.round(product.rating) ? 'fill-current' : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[#150089] font-medium">
                    ({product.reviewCount} verified ratings)
                  </span>
                </div>
              </div>

              {/* Price Block */}
              <div className="py-4 border-b border-gray-100">
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                    {formatUGX(product.price)}
                  </span>
                  {product.discountPercent > 0 && (
                    <>
                      <span className="text-base text-gray-400 line-through">
                        {formatUGX(product.originalPrice)}
                      </span>
                      <span className="bg-[#20ce41]/15 text-[#158029] text-xs font-extrabold px-2 py-0.5 rounded">
                        -{product.discountPercent}%
                      </span>
                    </>
                  )}
                </div>

                <p className="text-xs text-gray-600 mt-1.5">
                  {product.itemsLeft <= 10 ? (
                    <span className="text-red-600 font-semibold">
                      Only {product.itemsLeft} units left — order soon!
                    </span>
                  ) : (
                    <span className="text-[#158029] font-semibold">In stock &amp; ready to ship</span>
                  )}
                </p>

                <p className="text-xs text-gray-500 mt-1">
                  + shipping from{' '}
                  <strong className="text-gray-800">
                    {qualifiesForFreePickup ? 'FREE Pickup' : formatUGX(selectedRegion.pickupFee)}
                  </strong>{' '}
                  to {selectedRegion.name}
                </p>
              </div>

              {/* Action Buttons (Jumia Add-to-Cart / Inline Stepper + Buy Now + WhatsApp) */}
              <div className="py-4 space-y-2.5">
                {qtyInCart > 0 ? (
                  <div className="flex items-center gap-3">
                    <div className="flex items-center border border-[#20ce41] rounded-md overflow-hidden">
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, qtyInCart - 1)}
                        className="bg-[#20ce41] hover:bg-[#1ab338] text-white px-4 py-3 transition-colors"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-6 py-2.5 font-extrabold text-[#150089] text-base">
                        {qtyInCart}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, qtyInCart + 1)}
                        className="bg-[#20ce41] hover:bg-[#1ab338] text-white px-4 py-3 transition-colors"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-xs text-gray-600 font-medium">
                      ({qtyInCart} item{qtyInCart > 1 ? 's' : ''} added)
                    </span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleAdd}
                    className="w-full bg-[#20ce41] hover:bg-[#1ab338] text-white font-extrabold text-sm py-3.5 px-6 rounded-md shadow-md flex items-center justify-center gap-2 uppercase tracking-wide transition-colors"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    <span>Add to Cart</span>
                  </button>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="w-full bg-[#150089] hover:bg-[#0f0066] text-white font-bold text-xs py-3 px-4 rounded-md uppercase tracking-wide transition-colors"
                  >
                    Buy Now &amp; Checkout
                  </button>
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full border border-[#20ce41] text-[#158029] hover:bg-green-50 font-bold text-xs py-3 px-4 rounded-md uppercase tracking-wide flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Order on WhatsApp
                  </a>
                </div>
              </div>

              {/* Promotions Box */}
              <div className="mt-2 pt-3 border-t border-gray-100 space-y-2 text-xs text-gray-600">
                <p className="font-bold text-gray-800 uppercase text-[11px] tracking-wider">
                  Promotions
                </p>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#20ce41] shrink-0" />
                  <span>
                    Call <strong className="text-[#150089]">0776 203 930</strong> to place your order
                    directly.
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#150089] shrink-0" />
                  <span>
                    Free Pickup Station delivery on orders over{' '}
                    <strong>{formatUGX(FREE_DELIVERY_THRESHOLD)}</strong>.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Jumia-style DELIVERY & RETURNS + SELLER Sidebar (3 cols) */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-gray-200">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-gray-900">
                Delivery &amp; Returns
              </h2>
            </div>

            <div className="p-4 space-y-4 text-xs">
              {/* Location Selector */}
              <div>
                <label className="block font-bold text-gray-800 mb-1.5">
                  Choose your location (Uganda)
                </label>
                <select
                  value={selectedRegionName}
                  onChange={(e) => setSelectedRegionName(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-2.5 py-2 text-xs font-semibold text-gray-800 focus:outline-none focus:border-[#150089] bg-white"
                >
                  {UGANDA_REGIONS.map((region) => (
                    <option key={region.name} value={region.name}>
                      {region.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Pickup Station Option */}
              <div className="flex items-start gap-2.5 pt-2 border-t border-gray-100">
                <MapPin className="w-5 h-5 text-[#150089] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-gray-900">Pickup Station</p>
                  <p className="text-gray-600 mt-0.5">
                    Delivery Fees:{' '}
                    <strong className="text-[#158029]">
                      {qualifiesForFreePickup ? 'FREE' : formatUGX(selectedRegion.pickupFee)}
                    </strong>
                  </p>
                  <p className="text-gray-500 mt-0.5">{selectedRegion.deliveryTimeline}</p>
                  <p className="text-[11px] text-[#150089] mt-1 font-medium">
                    Hub: {selectedRegion.pickupStations[0].name}
                  </p>
                </div>
              </div>

              {/* Door Delivery Option */}
              <div className="flex items-start gap-2.5 pt-2 border-t border-gray-100">
                <Truck className="w-5 h-5 text-[#20ce41] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-gray-900">Door Delivery</p>
                  <p className="text-gray-600 mt-0.5">
                    Delivery Fees: <strong>{formatUGX(selectedRegion.doorFee)}</strong>
                  </p>
                  <p className="text-gray-500 mt-0.5">{selectedRegion.deliveryTimeline}</p>
                </div>
              </div>

              {/* Return Policy */}
              <div className="flex items-start gap-2.5 pt-2 border-t border-gray-100">
                <RotateCcw className="w-5 h-5 text-[#150089] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-gray-900">Return Policy</p>
                  <p className="text-gray-500 mt-0.5">
                    Free return within 7 days for eligible unopened items.{' '}
                    <Link to="/help/returns" className="text-[#150089] hover:underline">
                      Details
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Seller Information Card */}
          <div className="bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-gray-900">
                Seller Information
              </h2>
              <Store className="w-4 h-4 text-[#20ce41]" />
            </div>
            <div className="p-4 text-xs space-y-2">
              <p className="font-bold text-gray-900 text-sm">Hapa Official Wellness Store</p>
              <p className="text-gray-600">
                <strong className="text-[#158029]">96%</strong> Seller Score · 1,400+ Followers
              </p>
              <div className="pt-2 border-t border-gray-100 space-y-1 text-gray-600">
                <p className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#20ce41]" /> Order Fulfillment Rate:{' '}
                  <strong>Excellent</strong>
                </p>
                <p className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#20ce41]" /> Quality Score:{' '}
                  <strong>Excellent</strong>
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Product Description & Specifications */}
      <section className="bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-4 sm:px-6 py-3 border-b border-gray-200">
          <h2 className="text-base font-extrabold text-gray-900 uppercase">Product Details</h2>
        </div>
        <div className="p-4 sm:p-6 text-sm text-gray-700 space-y-4">
          <p className="leading-relaxed">{product.description}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2">
            <div className="bg-gray-50 p-3 rounded border border-gray-100">
              <p className="text-[11px] uppercase text-gray-400 font-bold">SKU</p>
              <p className="font-semibold text-gray-800 mt-0.5">HP-{product.id}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded border border-gray-100">
              <p className="text-[11px] uppercase text-gray-400 font-bold">Brand</p>
              <p className="font-semibold text-gray-800 mt-0.5">{product.brand}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded border border-gray-100">
              <p className="text-[11px] uppercase text-gray-400 font-bold">Category</p>
              <p className="font-semibold text-gray-800 mt-0.5">{product.category}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded border border-gray-100">
              <p className="text-[11px] uppercase text-gray-400 font-bold">Currency</p>
              <p className="font-semibold text-gray-800 mt-0.5">Ugandan Shillings (UGX)</p>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Customer Feedback */}
      <section className="bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-4 sm:px-6 py-3 border-b border-gray-200">
          <h2 className="text-base font-extrabold text-gray-900 uppercase">
            Verified Customer Feedback
          </h2>
        </div>
        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Rating Summary */}
          <div className="md:col-span-4 bg-gray-50 rounded-md p-4 flex flex-col items-center justify-center text-center border border-gray-100">
            <div className="text-4xl font-extrabold text-[#150089]">{product.rating.toFixed(1)}/5</div>
            <div className="flex text-amber-400 my-1.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-5 h-5 ${
                    i < Math.round(product.rating) ? 'fill-current' : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <p className="text-xs text-gray-500">{product.reviewCount} verified ratings</p>

            <div className="w-full mt-4 space-y-1.5 text-xs">
              {[
                { stars: 5, pct: 76 },
                { stars: 4, pct: 16 },
                { stars: 3, pct: 5 },
                { stars: 2, pct: 2 },
                { stars: 1, pct: 1 },
              ].map((row) => (
                <div key={row.stars} className="flex items-center gap-2">
                  <span className="w-5 text-right font-semibold text-gray-600">{row.stars}★</span>
                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#20ce41] rounded-full"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-gray-500 text-left">{row.pct}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Review Comments */}
          <div className="md:col-span-8 divide-y divide-gray-100">
            {reviews.map((rev) => (
              <div key={rev.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating ? 'fill-current' : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-gray-400">{rev.date}</span>
                </div>
                <p className="text-sm font-bold text-gray-900">{rev.title}</p>
                <p className="text-xs sm:text-sm text-gray-600 mt-1">{rev.comment}</p>
                <div className="mt-1.5 flex items-center gap-2 text-[11px] text-gray-500">
                  <span>
                    by <strong>{rev.user}</strong> ({rev.location})
                  </span>
                  <span className="text-[#158029] font-semibold flex items-center gap-0.5">
                    <CheckCircle2 className="w-3 h-3" /> Verified Purchase
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customers Also Viewed */}
      {relatedProducts.length > 0 && (
        <section className="bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-gray-900 uppercase">
              Customers Also Viewed
            </h2>
            <Link
              to={`/products?category=${encodeURIComponent(product.category)}`}
              className="text-xs font-bold text-[#150089] hover:text-[#20ce41] uppercase flex items-center gap-1"
            >
              <span>See All</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="p-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} compact />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="text-base font-extrabold text-gray-900 uppercase">Recently Viewed</h2>
          </div>
          <div className="p-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {recentlyViewed.slice(0, 6).map((p) => (
              <ProductCard key={p.id} product={p} compact />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
