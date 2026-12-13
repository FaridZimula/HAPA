import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CheckCircle2, X } from 'lucide-react';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  category?: string;
}

interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
}

interface CartContextType {
  cartItems: CartItem[];
  wishlistIds: string[];
  addToCart: (product: CartItem) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getItemQuantity: (productId: string) => number;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  cartCount: number;
  cartSubtotal: number;
  isCheckoutOpen: boolean;
  customerInfo: CustomerInfo;
  paymentMethod: string;
  toggleCheckout: () => void;
  updateCustomerInfo: (info: CustomerInfo) => void;
  setPaymentMethod: (method: string) => void;
  completeOrder: () => void;
  showToast: (message: string) => void;
}

const CART_STORAGE_KEY = 'pe_ug_cart_v1';
const WISHLIST_STORAGE_KEY = 'pe_ug_wishlist_v1';

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    name: '',
    email: '',
    phone: '',
    address: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore storage errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore storage errors
    }
  }, [wishlistIds]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const addToCart = (product: CartItem) => {
    const qtyToAdd = product.quantity && product.quantity > 0 ? product.quantity : 1;
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => String(item.id) === String(product.id));
      if (existingItem) {
        return prevItems.map((item) =>
          String(item.id) === String(product.id)
            ? { ...item, quantity: item.quantity + qtyToAdd }
            : item
        );
      }
      return [...prevItems, { ...product, quantity: qtyToAdd }];
    });
    showToast('Product added successfully to your cart');
  };

  const removeFromCart = (productId: string) => {
    setCartItems((prevItems) => prevItems.filter((item) => String(item.id) !== String(productId)));
    showToast('Item removed from cart');
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        String(item.id) === String(productId) ? { ...item, quantity } : item
      )
    );
    showToast('Product quantity updated');
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getItemQuantity = (productId: string): number => {
    const found = cartItems.find((item) => String(item.id) === String(productId));
    return found ? found.quantity : 0;
  };

  const toggleWishlist = (productId: string) => {
    const idStr = String(productId);
    setWishlistIds((prev) => {
      const exists = prev.includes(idStr);
      showToast(exists ? 'Removed from Saved Items' : 'Saved to your Wishlist');
      return exists ? prev.filter((id) => id !== idStr) : [idStr, ...prev];
    });
  };

  const isInWishlist = (productId: string) => wishlistIds.includes(String(productId));

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const toggleCheckout = () => setIsCheckoutOpen(!isCheckoutOpen);
  const updateCustomerInfo = (info: CustomerInfo) => setCustomerInfo(info);

  const completeOrder = () => {
    setCartItems([]);
    setIsCheckoutOpen(false);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        wishlistIds,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getItemQuantity,
        toggleWishlist,
        isInWishlist,
        cartCount,
        cartSubtotal,
        isCheckoutOpen,
        customerInfo,
        paymentMethod,
        toggleCheckout,
        updateCustomerInfo,
        setPaymentMethod,
        completeOrder,
        showToast,
      }}
    >
      {children}
      {/* Jumia-style Top Notification Toast Bar */}
      {toastMessage && (
        <div className="fixed top-0 left-0 right-0 z-[100] bg-[#20ce41] text-white shadow-md transition-all">
          <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between text-sm font-semibold">
            <div className="flex items-center gap-2 mx-auto">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button
              onClick={() => setToastMessage(null)}
              className="p-1 hover:bg-white/20 rounded"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
