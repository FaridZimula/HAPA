import React from 'react';
import { Heart, Star, ShoppingCart, Plus, Minus, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductImage from './ProductImage';
import { useCart } from '../context/CartContext';
import { EnrichedProduct, enrichProduct, formatUGX } from '../utils/marketplace';

interface ProductCardProps {
  product?: EnrichedProduct;
  // Backward-compatible individual props if needed
  id?: string;
  name?: string;
  price?: number;
  image?: string;
  category?: string;
  showStockBar?: boolean;
  compact?: boolean;
}

export default function ProductCard({
  product: passedProduct,
  id,
  name,
  price,
  image,
  category,
  showStockBar = false,
  compact = false,
}: ProductCardProps) {
  const { addToCart, updateQuantity, getItemQuantity, toggleWishlist, isInWishlist } = useCart();

  const item: EnrichedProduct = passedProduct
    ? passedProduct
    : enrichProduct({
        id: String(id || ''),
        name: name || '',
        price: price || 0,
        image: image || '',
        category: category || 'Supplements',
        description: '',
      });

  const qtyInCart = getItemQuantity(item.id);
  const wished = isInWishlist(item.id);
  const stockPercent = Math.min(100, Math.max(12, Math.round((item.itemsLeft / item.totalStock) * 100)));

  return (
    <div className="group bg-white rounded-md border border-gray-100 hover:shadow-lg transition-all duration-200 flex flex-col h-full relative overflow-hidden">
      {/* Image + Badges */}
      <div className="relative pt-2 px-2">
        {/* Discount Badge */}
        {item.discountPercent > 0 && (
          <span className="absolute top-2 right-2 z-10 bg-[#20ce41]/15 text-[#158029] font-extrabold text-[11px] px-1.5 py-0.5 rounded">
            -{item.discountPercent}%
          </span>
        )}

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(item.id);
          }}
          aria-label="Save item"
          className="absolute top-2 left-2 z-10 w-7 h-7 rounded-full bg-white/90 shadow-sm flex items-center justify-center hover:scale-110 transition-transform"
        >
          <Heart
            className={`w-4 h-4 ${
              wished ? 'fill-[#20ce41] text-[#20ce41]' : 'text-gray-400 hover:text-[#150089]'
            }`}
          />
        </button>

        <Link
          to={`/shop-detail/${item.id}`}
          className={`block w-full ${compact ? 'h-36 sm:h-40' : 'h-40 sm:h-44'} flex items-center justify-center overflow-hidden bg-white`}
        >
          <ProductImage
            src={item.image}
            alt={item.name}
            category={item.category}
            className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
      </div>

      {/* Details */}
      <div className="p-2.5 sm:p-3 flex-1 flex flex-col">
        {/* Express Tag */}
        {item.isExpress && (
          <div className="mb-1">
            <span className="inline-flex items-center gap-0.5 bg-[#150089] text-white text-[9px] font-extrabold tracking-wider px-1.5 py-0.5 rounded-sm uppercase">
              <Zap className="w-2.5 h-2.5 text-[#20ce41] fill-current" />
              Express
            </span>
          </div>
        )}

        {/* Title */}
        <Link to={`/shop-detail/${item.id}`} className="block mb-1.5">
          <h3 className="text-xs sm:text-sm text-gray-800 group-hover:text-[#150089] line-clamp-2 leading-snug min-h-[2.4em]">
            {item.name}
          </h3>
        </Link>

        {/* Pricing */}
        <div className="mt-auto">
          <div className="text-sm sm:text-base font-extrabold text-gray-900 leading-tight">
            {formatUGX(item.price)}
          </div>
          {item.discountPercent > 0 ? (
            <div className="text-[11px] text-gray-400 line-through">
              {formatUGX(item.originalPrice)}
            </div>
          ) : (
            <div className="h-4" />
          )}

          {/* Rating Row (hidden in ultra-compact Flash Sale strip to prioritize stock bar) */}
          {!showStockBar && (
            <div className="flex items-center gap-1 mt-1">
              <div className="flex items-center text-amber-400">
                {[...Array(5)].map((_, idx) => (
                  <Star
                    key={idx}
                    className={`w-3 h-3 ${
                      idx < Math.round(item.rating) ? 'fill-current' : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] text-gray-500">({item.reviewCount})</span>
            </div>
          )}

          {/* Flash Sale Stock Progress Bar */}
          {showStockBar && (
            <div className="mt-2">
              <div className="flex items-center justify-between text-[11px] text-gray-600 mb-1">
                <span>{item.itemsLeft} items left</span>
              </div>
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#20ce41] rounded-full transition-all"
                  style={{ width: `${stockPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Jumia-style Add to Cart / Quantity Stepper */}
        <div className="mt-2.5 pt-1">
          {qtyInCart > 0 ? (
            <div className="flex items-center justify-between bg-gray-50 border border-[#20ce41] rounded-md overflow-hidden">
              <button
                type="button"
                onClick={() => updateQuantity(item.id, qtyInCart - 1)}
                className="bg-[#20ce41] hover:bg-[#1ab338] text-white p-2 transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs sm:text-sm font-extrabold text-[#150089] px-2">
                {qtyInCart}
              </span>
              <button
                type="button"
                onClick={() => updateQuantity(item.id, qtyInCart + 1)}
                className="bg-[#20ce41] hover:bg-[#1ab338] text-white p-2 transition-colors"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() =>
                addToCart({
                  id: item.id,
                  name: item.name,
                  price: item.price,
                  image: item.image,
                  category: item.category,
                  quantity: 1,
                })
              }
              className="w-full bg-[#150089] hover:bg-[#20ce41] text-white font-bold text-xs py-2 px-3 rounded-md shadow-sm flex items-center justify-center gap-1.5 uppercase tracking-wide transition-colors"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Add to Cart</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
