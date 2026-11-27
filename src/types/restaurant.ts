export interface ProductVariant {
  id: string;
  label: string;
  price: number;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  image: string;
  sortOrder: number;
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number | null; // null when price is configurable / confirmed on order (e.g. unpriced extras)
  variants?: ProductVariant[];
  image: string;
  isBestSeller?: boolean;
  isAvailable: boolean;
  isOfferItem?: boolean;
}

export interface Offer {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  discountBadge: string;
  originalPrice: number | null;
  offerPrice: number | null;
  image: string;
  isActive: boolean;
  featured?: boolean;
}

export interface CartItem {
  key: string; // unique productId + variantId + notes hash
  productId: string;
  name: string;
  variantLabel?: string;
  unitPrice: number | null;
  quantity: number;
  image: string;
  extras?: string[];
  notes?: string;
}

export type OrderStatus =
  | 'new'
  | 'preparing'
  | 'delivering'
  | 'completed'
  | 'cancelled';

export type PaymentMethod = 'cash_on_delivery';

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  variantLabel?: string;
  unitPrice: number | null;
  quantity: number;
  lineTotal: number | null;
  extras?: string[];
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  notes: string;
  paymentMethod: PaymentMethod;
  items: OrderItemSnapshot[];
  subtotal: number;
  deliveryFee: number | null;
  total: number;
  hasUnpricedItems: boolean;
  status: OrderStatus;
  createdAt: string;
}

export interface RestaurantSettings {
  brandName: string;
  slogan: string;
  managerName: string;
  whatsappNumber: string;
  phoneNumber: string;
  walletNumber: string;
  address: string;
  mapsUrl: string;
  deliveryFee: number | null; // null means configurable / confirmed by zone
  workingHours: string; // empty string shows configurable placeholder
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  message: string;
  createdAt: string;
}

export interface CustomerReview {
  id: string;
  customerName: string;
  area: string;
  orderedItem: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface AboutPillar {
  title: string;
  description: string;
}

export interface AboutContent {
  eyebrow: string;
  headline: string;
  homeSummary: string;
  story: string;
  quote: string;
  heroImage: string;
  valuesHeading: string;
  pillars: AboutPillar[];
}

export interface StorefrontPayload {
  categories: Category[];
  products: Product[];
  offers: Offer[];
  reviews: CustomerReview[];
  about: AboutContent;
  settings: RestaurantSettings;
}

export interface CheckoutFormInput {
  customerName: string;
  phone: string;
  address: string;
  notes: string;
  paymentMethod: PaymentMethod;
}

export interface CheckoutValidationErrors {
  customerName?: string;
  phone?: string;
  address?: string;
}
