import { allProducts } from '../data/allProducts';
import { Product } from '../types';

export interface EnrichedProduct extends Product {
  originalPrice: number;
  discountPercent: number;
  rating: number;
  reviewCount: number;
  brand: string;
  isExpress: boolean;
  itemsLeft: number;
  totalStock: number;
}

export interface UgandaRegion {
  name: string;
  pickupFee: number;
  doorFee: number;
  deliveryTimeline: string;
  pickupStations: { name: string; address: string; hours: string }[];
}

export const UGANDA_REGIONS: UgandaRegion[] = [
  {
    name: 'Kampala',
    pickupFee: 3500,
    doorFee: 6000,
    deliveryTimeline: 'Same day or next business day (Express 4–24 hrs)',
    pickupStations: [
      { name: 'Oasis Mall Pickup Station', address: 'Yusuf Lule Rd, Central Kampala', hours: 'Mon–Sat 8:00 AM – 7:00 PM' },
      { name: 'Acacia Mall Pickup Point', address: 'John Babiha Ave, Kololo', hours: 'Mon–Sun 9:00 AM – 8:00 PM' },
      { name: 'Ntinda Trading Centre Station', address: 'Ntinda-Kiwatule Rd, Opposite Capital Shoppers', hours: 'Mon–Sat 8:30 AM – 6:30 PM' },
      { name: 'Makindye Luwafu Station', address: 'Mobutu Rd, Makindye', hours: 'Mon–Sat 8:30 AM – 6:00 PM' },
    ],
  },
  {
    name: 'Wakiso & Entebbe',
    pickupFee: 4500,
    doorFee: 8000,
    deliveryTimeline: '1 – 2 business days',
    pickupStations: [
      { name: 'Victoria Mall Entebbe Station', address: 'Berkeley Rd, Entebbe', hours: 'Mon–Sun 9:00 AM – 7:00 PM' },
      { name: 'Kira Town Pickup Point', address: 'Kira-Kasangati Rd, Kira', hours: 'Mon–Sat 8:30 AM – 6:30 PM' },
      { name: 'Nansana Main Stage Station', address: 'Hoima Rd, Nansana', hours: 'Mon–Sat 8:30 AM – 6:30 PM' },
    ],
  },
  {
    name: 'Mukono',
    pickupFee: 5000,
    doorFee: 9000,
    deliveryTimeline: '1 – 2 business days',
    pickupStations: [
      { name: 'Mukono City Centre Station', address: 'Jinja Rd, Opposite UCU Gate', hours: 'Mon–Sat 8:30 AM – 6:00 PM' },
    ],
  },
  {
    name: 'Jinja',
    pickupFee: 6000,
    doorFee: 12000,
    deliveryTimeline: '2 – 3 business days',
    pickupStations: [
      { name: 'Jinja Main Street Pickup Hub', address: 'Main Street, Plot 24, Jinja City', hours: 'Mon–Sat 8:30 AM – 6:00 PM' },
    ],
  },
  {
    name: 'Mbarara',
    pickupFee: 7500,
    doorFee: 14000,
    deliveryTimeline: '2 – 4 business days',
    pickupStations: [
      { name: 'Mbarara High Street Pickup Station', address: 'High Street, Near Amazon Building', hours: 'Mon–Sat 8:30 AM – 6:00 PM' },
    ],
  },
  {
    name: 'Gulu',
    pickupFee: 8500,
    doorFee: 15000,
    deliveryTimeline: '3 – 5 business days',
    pickupStations: [
      { name: 'Gulu Andrea Olal Rd Station', address: 'Andrea Olal Rd, Gulu City Centre', hours: 'Mon–Sat 8:30 AM – 5:30 PM' },
    ],
  },
  {
    name: 'Mbale',
    pickupFee: 7500,
    doorFee: 14000,
    deliveryTimeline: '2 – 4 business days',
    pickupStations: [
      { name: 'Mbale Republic Street Station', address: 'Republic Street, Mbale City', hours: 'Mon–Sat 8:30 AM – 6:00 PM' },
    ],
  },
  {
    name: 'Fort Portal',
    pickupFee: 8000,
    doorFee: 15000,
    deliveryTimeline: '3 – 5 business days',
    pickupStations: [
      { name: 'Fort Portal Lugard Rd Station', address: 'Lugard Rd, Fort Portal Tourism City', hours: 'Mon–Sat 8:30 AM – 5:30 PM' },
    ],
  },
  {
    name: 'Lira',
    pickupFee: 8500,
    doorFee: 15000,
    deliveryTimeline: '3 – 5 business days',
    pickupStations: [
      { name: 'Lira Obote Avenue Station', address: 'Obote Ave, Lira City', hours: 'Mon–Sat 8:30 AM – 5:30 PM' },
    ],
  },
];

export const FREE_DELIVERY_THRESHOLD = 180000;

export const STORE_CATEGORIES = [
  'Electronics',
  'Fashion',
  'Computing',
] as const;

export type StoreCategory = (typeof STORE_CATEGORIES)[number];

export const CATEGORY_SUBLINKS: Record<StoreCategory, { label: string; query: string }[]> = {
  Electronics: [
    { label: 'Smart TVs & Video', query: 'TV' },
    { label: 'Speakers & Home Audio', query: 'Speaker' },
    { label: 'Headphones & Earbuds', query: 'Earbuds' },
    { label: 'Cameras & Smartwatches', query: 'Watch' },
  ],
  Fashion: [
    { label: 'Sneakers & Footwear', query: 'Shoes' },
    { label: "Men's & Women's Wear", query: 'Jacket' },
    { label: 'Watches & Sunglasses', query: 'Watch' },
    { label: 'Bags, Wallets & Belts', query: 'Bag' },
  ],
  Computing: [
    { label: 'Laptops & MacBooks', query: 'Laptop' },
    { label: 'Monitors & Printers', query: 'Monitor' },
    { label: 'Storage & External SSDs', query: 'SSD' },
    { label: 'Keyboards, Mice & Routers', query: 'Wireless' },
  ],
};

// Deterministic hash from product id so discounts/ratings remain stable across renders
function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function extractBrand(product: Product): string {
  if (product.name.includes(',')) {
    const candidate = product.name.split(',')[0].trim();
    if (candidate.length >= 2 && candidate.length <= 32) {
      return candidate;
    }
  }
  const firstWords = product.name.split(' ').slice(0, 2).join(' ').trim();
  return firstWords || 'Pure Essence';
}

export function isValidProduct(p: Product): boolean {
  const hasRealImage =
    Boolean(p.image) &&
    p.image.trim() !== '' &&
    !p.image.toLowerCase().includes('placeholder') &&
    !p.image.toLowerCase().includes('undefined');
  const isTestName =
    p.name.includes('Item ') || Boolean(p.name.match(new RegExp(`^${p.category} \\d+$`, 'i')));
  return hasRealImage && !isTestName && p.price > 370;
}

export function enrichProduct(p: Product): EnrichedProduct {
  const h = hashString(String(p.id) + p.name);
  const discountOptions = [0, 12, 15, 18, 20, 22, 25, 28, 30, 35, 40, 45];
  const discountPercent = discountOptions[h % discountOptions.length];
  const rawOriginal =
    discountPercent > 0 ? Math.round(p.price / (1 - discountPercent / 100) / 500) * 500 : p.price;
  const originalPrice = Math.max(rawOriginal, p.price);

  const ratingSteps = [4.0, 4.2, 4.3, 4.5, 4.6, 4.7, 4.8, 4.9, 5.0];
  const rating = ratingSteps[(h >> 3) % ratingSteps.length];
  const reviewCount = 8 + ((h >> 5) % 235);
  const isExpress = (h >> 2) % 3 !== 0; // ~66% eligible for Express
  const totalStock = 25 + ((h >> 4) % 50);
  const itemsLeft = Math.max(2, Math.min(totalStock - 3, 3 + ((h >> 6) % 28)));

  return {
    ...p,
    originalPrice,
    discountPercent,
    rating,
    reviewCount,
    brand: extractBrand(p),
    isExpress,
    itemsLeft,
    totalStock,
  };
}

let cachedCatalog: EnrichedProduct[] | null = null;

export function getCatalogProducts(): EnrichedProduct[] {
  if (!cachedCatalog) {
    const seen = new Set<string>();
    cachedCatalog = (allProducts as Product[])
      .filter((p) => {
        if (!isValidProduct(p)) return false;
        if (seen.has(String(p.id))) return false;
        seen.add(String(p.id));
        return true;
      })
      .map(enrichProduct);
  }
  return cachedCatalog;
}

export function formatUGX(amount: number): string {
  return `UGX ${Math.round(amount).toLocaleString()}`;
}

const RECENTLY_VIEWED_KEY = 'pe_recently_viewed_ids';

export function recordRecentlyViewed(productId: string): void {
  try {
    const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
    const existing: string[] = raw ? JSON.parse(raw) : [];
    const updated = [String(productId), ...existing.filter((id) => id !== String(productId))].slice(0, 12);
    localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage quota errors
  }
}

export function getRecentlyViewedProducts(excludeId?: string): EnrichedProduct[] {
  try {
    const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
    if (!raw) return [];
    const ids: string[] = JSON.parse(raw);
    const catalog = getCatalogProducts();
    const byId = new Map(catalog.map((p) => [String(p.id), p]));
    return ids
      .filter((id) => id !== String(excludeId))
      .map((id) => byId.get(id))
      .filter((p): p is EnrichedProduct => Boolean(p));
  } catch {
    return [];
  }
}

