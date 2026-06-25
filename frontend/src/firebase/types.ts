export interface Product {
  id?: string;
  name: string;
  category: string;
  price: number;
  weight: number;
  description: string;
  image: string;
  inStock: boolean;
  createdAt: Date;
  gender?: string;
  purity?: string;
  totalPrice?: number;
}

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
}

export interface Order {
  id?: string;
  userId: string;
  items: OrderItem[];
  totalAmount: number;
  status: "pending" | "completed" | "cancelled";
  createdAt: Date;
}

export interface Category {
  id: string;
  name: string;
  img: string;
}

export interface Banner {
  id: string;
  image: string;
  title?: string;
  subtitle?: string;
}

export interface UserProfile {
  id?: string;
  username: string;
  email: string;
  role: string;
  createdAt?: any;
  pushToken?: string;
  phoneNumber?: string;
  avatar?: string;
}

export interface Booking {
  id?: string;
  userId: string;
  productId?: string;
  productName?: string;
  productImage?: string;
  productPrice?: number;
  bookingType: "in_store" | "video_consult" | "home_try_on" | "reserve_hold";
  dateTime: string; // ISO string representation
  status: "pending" | "confirmed" | "completed" | "cancelled";
  notes?: string;
  storeLocation?: string;
  videoCallLink?: string;
  addressDetails?: {
    name: string;
    phone: string;
    address: string;
    city: string;
  };
  depositPaid?: boolean;
  depositAmount?: number;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt?: any;
}

export interface ShopConfig {
  shopName: string;
  shopTagline: string;
  aboutText: string;
  aboutQuote: string;
  aboutAuthor: string;
  contactEmail: string;
  contactPhone: string;
  primaryColor: string;
  copyrightText: string;
  razorpayName: string;
  razorpayDescription: string;
}
