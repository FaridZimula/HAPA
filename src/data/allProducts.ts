// Central product aggregator - Electronics, Fashion, and Computing only
import { electronics } from './categories/Electronics';
import { fashion } from './categories/Fashion';
import { computing } from './categories/Computing';

// Combine all products from the 3 active marketplace categories
export const allProducts = [
  ...electronics,
  ...fashion,
  ...computing,
];

// Export individual categories
export {
  electronics,
  fashion,
  computing,
};

// Category mapping for filtering
export const categoryMapping = {
  'Electronics': electronics,
  'Fashion': fashion,
  'Computing': computing,
};

// Get products by category
export const getProductsByCategory = (category: string) => {
  return categoryMapping[category as keyof typeof categoryMapping] || [];
};
