import { Product } from './types';

export const CITIES_PAKISTAN = [
  "Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta", "Sialkot", "Gujranwala"
];

// Default products sold by Sellify Official (Admin)
export const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Classic White Sneakers',
    price: 4500,
    salePrice: 3999,
    category: 'Shoes',
    image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=500&q=80',
    description: 'Minimalist white sneakers perfect for everyday wear. Comfortable sole and breathable material.',
    stock: 50,
    rating: 5,
    reviews: 120,
    isNew: true,
    vendorId: 'u1',
    vendorName: 'Sellify Official'
  },
  {
    id: '2',
    name: 'Denim Jacket Vintage',
    price: 3200,
    category: 'Clothes',
    image: 'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=500&q=80',
    description: 'Vintage style denim jacket. Rugged look with modern fit.',
    stock: 25,
    rating: 4.5,
    reviews: 45,
    vendorId: 'u1',
    vendorName: 'Sellify Official'
  },
  {
    id: '3',
    name: 'Smart Watch Series 7',
    price: 15000,
    salePrice: 12500,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=500&q=80',
    description: 'Keep track of your fitness and notifications with this sleek smart watch.',
    stock: 10,
    rating: 5,
    reviews: 230,
    vendorId: 'u1',
    vendorName: 'Sellify Official'
  },
  {
    id: '4',
    name: 'Leather Crossbody Bag',
    price: 6000,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=500&q=80',
    description: 'Genuine leather bag, perfect for travel and daily commute.',
    stock: 15,
    rating: 4.6,
    reviews: 89,
    vendorId: 'u1',
    vendorName: 'Sellify Official'
  },
  {
    id: '5',
    name: 'Running Sports Shoes',
    price: 5500,
    category: 'Shoes',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=500&q=80',
    description: 'High performance running shoes with extra cushioning.',
    stock: 40,
    rating: 4.8,
    reviews: 150,
    vendorId: 'u1',
    vendorName: 'Sellify Official'
  },
  {
    id: '6',
    name: 'Cotton Graphic T-Shirt',
    price: 1200,
    category: 'Clothes',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=500&q=80',
    description: 'Soft cotton t-shirt with a unique graphic print.',
    stock: 100,
    rating: 4.2,
    reviews: 300,
    isNew: true,
    vendorId: 'u1',
    vendorName: 'Sellify Official'
  }
];

export const DELIVERY_CHARGES = {
  Karachi: 150,
  Lahore: 250,
  Islamabad: 300,
  DEFAULT: 350
};

export const PAYMENT_METHODS = [
  { id: 'cod', label: 'Cash on Delivery (COD)' },
  { id: 'jazzcash', label: 'JazzCash' },
  { id: 'easypaisa', label: 'Easypaisa' },
  { id: 'sadapay', label: 'SadaPay' },
  { id: 'bank', label: 'Bank Transfer' },
  { id: 'stripe', label: 'Credit/Debit Card (Stripe)' }
];