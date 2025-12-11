export interface Product {
  id: string;
  name: string;
  price: number;
  salePrice?: number;
  category: string;
  image: string;
  description: string;
  stock: number;
  rating: number;
  reviews: number;
  isNew?: boolean;
  vendorId: string; // ID of the user who sells this
  vendorName: string;
}

export interface CartItem extends Product {
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
}

export interface StorePackage {
  id: string;
  name: string;
  description: string;
  price: number; // Rental Price
  commission: number; // Percentage
  image: string;
  features: string[];
}

export interface SocialLinks {
  tiktok?: string;
  youtube?: string;
  instagram?: string;
  twitter?: string;
  telegram?: string;
}

export interface BankDetails {
  bankName: string; // e.g., JazzCash, Easypaisa, HBL
  accountTitle: string;
  accountNumber: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string; // Hashed password
  role: 'admin' | 'vendor' | 'customer'; 
  cnic?: string; 
  phone?: string;
  address?: string;
  city?: string;
  storeName?: string; 
  storeStatus?: 'none' | 'pending' | 'active'; 
  storePackage?: string; 
  socials?: SocialLinks;
  bankDetails?: BankDetails;
  balance?: number; // Current Wallet Balance
  createdAt?: string;
  recoveryCode?: string;
  recoveryExpiry?: number;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'credit' | 'debit'; // Credit = Income, Debit = Withdrawal
  amount: number;
  description: string;
  status: 'pending' | 'completed' | 'rejected';
  date: string;
  method?: string; // e.g., "Order #123" or "JazzCash"
}

export interface Order {
  id: string;
  date: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
  };
  items: CartItem[];
  total: number;
  platformFee: number; // 10% commission
  deliveryFee: number;
  status: 'pending' | 'packed' | 'shipped' | 'delivered';
  paymentMethod: 'cod' | 'jazzcash' | 'easypaisa' | 'stripe';
}

export interface FilterState {
  category: string;
  minPrice: number;
  maxPrice: number;
  sortBy: 'newest' | 'price-low' | 'price-high' | 'popular';
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  type: 'email' | 'system'; // simulate email
}