import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Trash2,
  Plus,
  Minus,
  ShoppingCart,
  ShieldCheck,
  Truck,
  Zap,
  Heart,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import {
  formatUGX,
  FREE_DELIVERY_THRESHOLD,
  getCatalogProducts,
} from '../utils/marketplace';

export default function Cart() {
  const {
    cartItems,
    cartCount,
    cartSubtotal,
    removeFromCart,
    updateQuantity,
    toggleWishlist,
    isInWishlist,
  } = useCart();

  const catalog = useMemo(() => getCatalogProducts(), []);
  const byId = useMemo(() => new Map(catalog.map((p) => [String(p.id), p])), [catalog]);

  const recommendedProducts = useMemo(
    () => catalog.filter((p) => p.discountPercent >= 20).slice(0, 6),
    [catalog]
  );

  const amountRemainingForFreePickup = Math.max(0, FREE_DELIVERY_THRESHOLD - cartSubtotal);
  const freePickupProgress = Math.min(100, Math.round((cartSubtotal / FREE_DELIVERY_THRESHOLD) * 100));

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 space-y-6">
      {cartItems.length === 0 ? (
        <div className="bg-white rounded-md shadow-sm border border-gray-200 py-14 px-4 text-center">
          <div className="w-20 h-20 rounded-full bg-[#150089]/10 text-[#150089] flex items-center justify-center mx-auto mb-4">
            <ShoppingCart className="w-10 h-10" />
          </div>
          <h1 className="text-xl font-extrabold text-gray-900 mb-2">Your cart is empty!</h1>
          <p className="text-sm text-gray-500 max-w-md mx-auto mb-6">
            Browse our categories and discover daily Flash Sales at great UGX prices.
          </p>
          <Link
            to="/products"
            className="inline-block bg-[#20ce41] hover:bg-[#1ab338] text-white font-bold text-sm px-8 py-3 rounded-md uppercase shadow-sm transition-colors"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left: Cart Items Card */}
          <div className="lg:col-span-8 bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-4 sm:px-6 py-3.5 border-b border-gray-200 flex items-center justify-between">
              <h1 className="text-lg font-extrabold text-gray-900">
                Cart ({cartCount})
              </h1>
              <Link
                to="/products"
                className="text-xs font-bold text-[#150089] hover:text-[#20ce41] uppercase"
              >
                Continue Shopping
              </Link>
            </div>

            <div className="divide-y divide-gray-200">
              {cartItems.map((item) => {
                const enriched = byId.get(String(item.id));
                const wished = isInWishlist(item.id);
                return (
                  <div key={item.id} className="p-4 sm:p-5">
                    <div className="flex gap-4">
                      <Link
                        to={`/shop-detail/${item.id}`}
                        className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 border border-gray-100 rounded bg-white p-1 flex items-center justify-center"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-contain"
                        />
                      </Link>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              to={`/shop-detail/${item.id}`}
                              className="text-sm sm:text-base font-semibold text-gray-900 hover:text-[#150089] line-clamp-2"
                            >
                              {item.name}
                            </Link>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                              <span className="text-[#158029] font-semibold">In Stock</span>
                              {enriched?.isExpress && (
                                <span className="inline-flex items-center gap-0.5 bg-[#150089] text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-sm uppercase">
                                  <Zap className="w-2.5 h-2.5 text-[#20ce41] fill-current" /> Express
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="sm:text-right shrink-0">
                            <div className="text-base sm:text-lg font-extrabold text-gray-900">
                              {formatUGX(item.price * item.quantity)}
                            </div>
                            {enriched && enriched.discountPercent > 0 && (
                              <div className="flex sm:justify-end items-center gap-1.5 text-xs">
                                <span className="text-gray-400 line-through">
                                  {formatUGX(enriched.originalPrice * item.quantity)}
                                </span>
                                <span className="bg-[#20ce41]/15 text-[#158029] font-bold px-1 rounded text-[10px]">
                                  -{enriched.discountPercent}%
                                </span>
                              </div>
                            )}
                            <p className="text-[11px] text-gray-500 mt-0.5">
                              {formatUGX(item.price)} each
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Controls Row: Remove, Save, Quantity Stepper */}
                    <div className="mt-4 flex items-center justify-between pt-2">
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#150089] hover:text-red-600 uppercase transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Remove</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(item.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-[#20ce41] transition-colors"
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              wished ? 'fill-[#20ce41] text-[#20ce41]' : ''
                            }`}
                          />
                          <span>{wished ? 'Saved' : 'Save for later'}</span>
                        </button>
                      </div>

                      <div className="flex items-center border border-gray-200 rounded-md overflow-hidden">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="bg-[#20ce41] hover:bg-[#1ab338] text-white p-2 transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-4 py-1 text-sm font-extrabold text-gray-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="bg-[#20ce41] hover:bg-[#1ab338] text-white p-2 transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Sticky CART SUMMARY */}
          <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-28">
            <div className="bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-200">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-gray-900">
                  Cart Summary
                </h2>
              </div>

              <div className="p-4 space-y-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-medium text-gray-700">Subtotal</span>
                  <span className="text-xl font-extrabold text-gray-900">
                    {formatUGX(cartSubtotal)}
                  </span>
                </div>

                {/* Free Pickup Station Progress */}
                <div className="bg-gray-50 rounded-md p-3 border border-gray-100 text-xs">
                  {amountRemainingForFreePickup === 0 ? (
                    <p className="text-[#158029] font-bold flex items-center gap-1.5">
                      <Truck className="w-4 h-4 shrink-0" />
                      Your order qualifies for FREE Pickup Station delivery!
                    </p>
                  ) : (
                    <>
                      <p className="text-gray-600 mb-1.5">
                        Add <strong className="text-[#150089]">{formatUGX(amountRemainingForFreePickup)}</strong>{' '}
                        more for <strong>FREE Pickup Station</strong> delivery!
                      </p>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#20ce41] rounded-full transition-all"
                          style={{ width: `${freePickupProgress}%` }}
                        />
                      </div>
                    </>
                  )}
                </div>

                <p className="text-[11px] text-gray-500">
                  Delivery fees are calculated at checkout based on your Uganda location &amp; pickup option.
                </p>

                <Link
                  to="/checkout"
                  className="block w-full text-center bg-[#20ce41] hover:bg-[#1ab338] text-white font-extrabold text-sm py-3.5 px-4 rounded-md shadow-md uppercase tracking-wide transition-colors"
                >
                  Checkout ({formatUGX(cartSubtotal)})
                </Link>
              </div>
            </div>

            <div className="bg-white rounded-md shadow-sm border border-gray-200 p-4 text-xs text-gray-600 space-y-2">
              <p className="font-bold text-gray-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#20ce41]" />
                Easy Returns &amp; Buyer Protection
              </p>
              <p>
                Free return within 7 days for eligible unopened items. Pay safely with MTN MoMo,
                Airtel Money, or Pay on Delivery.
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Recommended For You Shelf */}
      <section className="bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h2 className="text-base font-extrabold text-gray-900 uppercase">
            Top Deals You May Like
          </h2>
        </div>
        <div className="p-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {recommendedProducts.map((p) => (
            <ProductCard key={p.id} product={p} compact />
          ))}
        </div>
      </section>
    </div>
  );
}
