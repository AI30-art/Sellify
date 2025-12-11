import { Product, CartItem, Order, User, StorePackage, Notification, Transaction } from '../types';
import { INITIAL_PRODUCTS } from '../constants';

const KEYS = {
  PRODUCTS: 'sellify_products',
  CART: 'sellify_cart',
  ORDERS: 'sellify_orders',
  USER_SESSION: 'sellify_user_session', 
  USERS_DB: 'sellify_users_db',         
  THEME: 'sellify_theme',
  WISHLIST: 'sellify_wishlist',
  SETTINGS: 'sellify_settings',
  PACKAGES: 'sellify_packages',
  NOTIFICATIONS: 'sellify_notifications',
  TRANSACTIONS: 'sellify_transactions'
};

// Initial Store Packages
const INITIAL_PACKAGES: StorePackage[] = [
  {
    id: 'pkg_fashion',
    name: 'Fashion Boutique Premium',
    description: 'A complete ready-made store setup optimized for clothing and fashion brands.',
    price: 5000,
    commission: 10,
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80',
    features: ['Fashion Category Priority', 'Unlimited Product Listings', 'Analytics Dashboard', '24/7 Vendor Support']
  },
  {
    id: 'pkg_tech',
    name: 'Tech & Gadgets Hub',
    description: 'Perfect for selling electronics. Includes technical specification fields.',
    price: 8000,
    commission: 10,
    image: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=800&q=80',
    features: ['Electronics Badge', 'High Value Item Protection', 'Tech Support Priority', 'Inventory Management']
  },
  {
    id: 'pkg_starter',
    name: 'Starter General Store',
    description: 'Start small with a general store. Low rent, standard features.',
    price: 2000,
    commission: 10,
    image: 'https://images.unsplash.com/photo-1604719312566-b72d7f72f614?auto=format&fit=crop&w=800&q=80',
    features: ['Up to 50 Products', 'Standard Support', 'Basic Analytics']
  }
];

// Helper for basic "Hashing" (Base64 for demo purposes to avoid plain text)
const hashPassword = (pass: string) => btoa(pass + "_salt");

// Initialize Data
const initData = () => {
  if (!localStorage.getItem(KEYS.PRODUCTS)) {
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
  }
  if (!localStorage.getItem(KEYS.ORDERS)) {
    localStorage.setItem(KEYS.ORDERS, JSON.stringify([]));
  }
  if (!localStorage.getItem(KEYS.PACKAGES)) {
    localStorage.setItem(KEYS.PACKAGES, JSON.stringify(INITIAL_PACKAGES));
  }
  if (!localStorage.getItem(KEYS.TRANSACTIONS)) {
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify([]));
  }
  
  // Ensure Owner Account Exists with Correct Details
  const currentUsers = JSON.parse(localStorage.getItem(KEYS.USERS_DB) || '[]');
  const ownerEmail = 'omaisnawaz30@gmail.com';
  const ownerExists = currentUsers.find((u: User) => u.email === ownerEmail);

  if (!ownerExists) {
    const ownerUser: User = { 
        id: 'u_owner', 
        name: 'Omais Nawaz (Owner)', 
        email: ownerEmail, 
        password: hashPassword('owner123'),
        role: 'admin', 
        phone: '03156068328', 
        city: 'Islamabad', 
        storeName: 'Sellify Platform', 
        storeStatus: 'active',
        balance: 0,
        bankDetails: {
            bankName: 'Bank Account',
            accountTitle: 'Omais Nawaz',
            accountNumber: '05480010111751600015'
        },
        createdAt: new Date().toISOString()
    };
    // Remove old owners or duplicates if necessary, or just append
    const cleanUsers = currentUsers.filter((u: User) => u.role !== 'admin'); 
    cleanUsers.unshift(ownerUser);
    localStorage.setItem(KEYS.USERS_DB, JSON.stringify(cleanUsers));
  } else {
      // Update owner details just in case
      const index = currentUsers.findIndex((u: User) => u.email === ownerEmail);
      if(index !== -1) {
          currentUsers[index].phone = '03156068328';
          currentUsers[index].bankDetails = {
            bankName: 'Bank Account',
            accountTitle: 'Omais Nawaz',
            accountNumber: '05480010111751600015'
          };
          localStorage.setItem(KEYS.USERS_DB, JSON.stringify(currentUsers));
      }
  }
};

initData();

export const storageService = {
  // --- Products ---
  getProducts: (): Product[] => {
    return JSON.parse(localStorage.getItem(KEYS.PRODUCTS) || '[]');
  },
  getProductById: (id: string): Product | undefined => {
    const products = JSON.parse(localStorage.getItem(KEYS.PRODUCTS) || '[]');
    return products.find((p: Product) => p.id === id);
  },
  saveProduct: (product: Product) => {
    const products = storageService.getProducts();
    const index = products.findIndex(p => p.id === product.id);
    if (index >= 0) {
      products[index] = product;
    } else {
      products.push(product);
    }
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
  },
  deleteProduct: (id: string) => {
    const products = storageService.getProducts().filter(p => p.id !== id);
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
  },

  // --- Store Packages ---
  getPackages: (): StorePackage[] => {
    return JSON.parse(localStorage.getItem(KEYS.PACKAGES) || '[]');
  },
  savePackage: (pkg: StorePackage) => {
    const packages = storageService.getPackages();
    const index = packages.findIndex(p => p.id === pkg.id);
    if (index >= 0) {
      packages[index] = pkg;
    } else {
      packages.push(pkg);
    }
    localStorage.setItem(KEYS.PACKAGES, JSON.stringify(packages));
  },
  deletePackage: (id: string) => {
    const packages = storageService.getPackages().filter(p => p.id !== id);
    localStorage.setItem(KEYS.PACKAGES, JSON.stringify(packages));
  },

  // --- Cart ---
  getCart: (): CartItem[] => {
    return JSON.parse(localStorage.getItem(KEYS.CART) || '[]');
  },
  saveCart: (cart: CartItem[]) => {
    localStorage.setItem(KEYS.CART, JSON.stringify(cart));
  },

  // --- Wishlist ---
  getWishlist: (): string[] => {
    return JSON.parse(localStorage.getItem(KEYS.WISHLIST) || '[]');
  },
  toggleWishlist: (productId: string) => {
    const list = storageService.getWishlist();
    const newList = list.includes(productId) 
      ? list.filter(id => id !== productId)
      : [...list, productId];
    localStorage.setItem(KEYS.WISHLIST, JSON.stringify(newList));
    return newList;
  },

  // --- Orders & Financials ---
  getOrders: (): Order[] => {
    return JSON.parse(localStorage.getItem(KEYS.ORDERS) || '[]');
  },
  getOrderById: (id: string): Order | undefined => {
    const orders = JSON.parse(localStorage.getItem(KEYS.ORDERS) || '[]');
    return orders.find((o: Order) => o.id === id);
  },
  getOrdersByEmail: (email: string): Order[] => {
    const orders = JSON.parse(localStorage.getItem(KEYS.ORDERS) || '[]');
    return orders.filter((o: Order) => o.customer.email.toLowerCase() === email.toLowerCase());
  },
  saveOrder: (order: Order) => {
    const orders = storageService.getOrders();
    orders.unshift(order); // Add to top
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
  },
  
  updateOrderStatus: (id: string, status: Order['status']) => {
    const orders = storageService.getOrders();
    const orderIndex = orders.findIndex(o => o.id === id);
    
    if (orderIndex >= 0) {
      const order = orders[orderIndex];
      const oldStatus = order.status;
      order.status = status;
      localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));

      // FINANCIAL LOGIC: If status changes to delivered, credit the vendor
      if (oldStatus !== 'delivered' && status === 'delivered') {
        const users = storageService.getAllUsers();
        
        // Group items by vendor
        const vendorEarnings: { [key: string]: number } = {};
        
        order.items.forEach(item => {
          if (item.vendorId) {
            const itemTotal = (item.salePrice || item.price) * item.quantity;
            const earning = itemTotal * 0.9; // 90% to vendor
            vendorEarnings[item.vendorId] = (vendorEarnings[item.vendorId] || 0) + earning;
          }
        });

        // Credit each vendor
        Object.keys(vendorEarnings).forEach(vendorId => {
          const amount = vendorEarnings[vendorId];
          const userIndex = users.findIndex(u => u.id === vendorId);
          
          if (userIndex >= 0) {
            users[userIndex].balance = (users[userIndex].balance || 0) + amount;
            
            // Record Transaction
            const transaction: Transaction = {
              id: 'txn_' + Date.now() + Math.random().toString(36).substr(2, 5),
              userId: vendorId,
              type: 'credit',
              amount: amount,
              description: `Earnings from Order #${order.id}`,
              status: 'completed',
              date: new Date().toISOString(),
              method: 'Platform Sale'
            };
            
            storageService.saveTransaction(transaction);
          }
        });
        
        localStorage.setItem(KEYS.USERS_DB, JSON.stringify(users));
      }
    }
  },

  // --- Transactions & Wallet ---
  getTransactions: (userId?: string): Transaction[] => {
    const txns = JSON.parse(localStorage.getItem(KEYS.TRANSACTIONS) || '[]');
    if (userId) {
      return txns.filter((t: Transaction) => t.userId === userId).sort((a: Transaction, b: Transaction) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }
    return txns.sort((a: Transaction, b: Transaction) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  saveTransaction: (txn: Transaction) => {
    const txns = JSON.parse(localStorage.getItem(KEYS.TRANSACTIONS) || '[]');
    txns.unshift(txn);
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(txns));
  },

  requestWithdrawal: (userId: string, amount: number, details: string): boolean => {
    const users = storageService.getAllUsers();
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) return false;
    
    const user = users[userIndex];
    if ((user.balance || 0) < amount) return false; // Insufficient funds

    // Deduct balance immediately to prevent double spending
    user.balance = (user.balance || 0) - amount;
    localStorage.setItem(KEYS.USERS_DB, JSON.stringify(users));

    // Create pending transaction
    const txn: Transaction = {
      id: 'wd_' + Date.now(),
      userId,
      type: 'debit',
      amount,
      description: `Withdrawal Request`,
      status: 'pending',
      date: new Date().toISOString(),
      method: details
    };
    storageService.saveTransaction(txn);
    
    return true;
  },

  processWithdrawal: (transactionId: string, action: 'approve' | 'reject') => {
    const txns = JSON.parse(localStorage.getItem(KEYS.TRANSACTIONS) || '[]');
    const txnIndex = txns.findIndex((t: Transaction) => t.id === transactionId);
    
    if (txnIndex === -1) return;
    const txn = txns[txnIndex];

    if (action === 'approve') {
      txn.status = 'completed';
    } else {
      // Refund if rejected
      txn.status = 'rejected';
      const users = storageService.getAllUsers();
      const userIndex = users.findIndex((u: User) => u.id === txn.userId);
      if (userIndex >= 0) {
        users[userIndex].balance = (users[userIndex].balance || 0) + txn.amount;
        localStorage.setItem(KEYS.USERS_DB, JSON.stringify(users));
      }
    }
    
    txns[txnIndex] = txn;
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(txns));
  },

  // --- User & Auth ---
  getCurrentUser: (): User | null => {
    const u = localStorage.getItem(KEYS.USER_SESSION);
    // Reload user from DB to get fresh balance if needed
    if (!u) return null;
    const sessionUser = JSON.parse(u);
    const dbUsers = storageService.getAllUsers();
    const freshUser = dbUsers.find(dbu => dbu.id === sessionUser.id);
    return freshUser || sessionUser;
  },
  getAllUsers: (): User[] => {
    return JSON.parse(localStorage.getItem(KEYS.USERS_DB) || '[]');
  },
  
  // Verify credentials for login
  verifyCredentials: (email: string, pass: string): User | null => {
    const users = storageService.getAllUsers();
    const hashed = hashPassword(pass);
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === hashed);
    return user || null;
  },

  // Start Session
  loginUser: (user: User) => {
    // We don't store password in session
    const { password, ...safeUser } = user;
    localStorage.setItem(KEYS.USER_SESSION, JSON.stringify(safeUser));
  },

  registerUser: (user: User, pass: string) => {
    const users = storageService.getAllUsers();
    if (users.find(u => u.email.toLowerCase() === user.email.toLowerCase())) {
      throw new Error('Email already exists');
    }
    const newUser = {
      ...user,
      password: hashPassword(pass),
      balance: 0,
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    localStorage.setItem(KEYS.USERS_DB, JSON.stringify(users));
    storageService.loginUser(newUser);
  },

  updateUserProfile: (updatedUser: User) => {
    const users = storageService.getAllUsers();
    const index = users.findIndex(u => u.id === updatedUser.id);
    if (index >= 0) {
      // Preserve sensitive fields that might not be in updatedUser
      const existing = users[index];
      users[index] = { 
        ...existing, 
        ...updatedUser, 
        password: existing.password,
        balance: existing.balance // Prevent balance overwrite from UI unless intended
      };
      
      // Allow explicit bank details update
      if (updatedUser.bankDetails) {
        users[index].bankDetails = updatedUser.bankDetails;
      }

      localStorage.setItem(KEYS.USERS_DB, JSON.stringify(users));
      
      // Update session if it's the current user
      const currentUser = storageService.getCurrentUser();
      if(currentUser && currentUser.id === updatedUser.id) {
        storageService.loginUser(users[index]);
      }
    }
  },

  deleteUser: (userId: string) => {
    let users = storageService.getAllUsers();
    users = users.filter(u => u.id !== userId);
    localStorage.setItem(KEYS.USERS_DB, JSON.stringify(users));
  },

  logout: () => {
    localStorage.removeItem(KEYS.USER_SESSION);
  },

  // --- Password Recovery ---
  sendRecoveryCode: (email: string): boolean => {
    const users = storageService.getAllUsers();
    const index = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (index === -1) return false;

    // Generate 6 digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    // Set expiry 10 mins from now
    const expiry = Date.now() + 10 * 60 * 1000;

    users[index].recoveryCode = code;
    users[index].recoveryExpiry = expiry;
    localStorage.setItem(KEYS.USERS_DB, JSON.stringify(users));

    // Simulate sending email
    console.log(`[EMAIL SYSTEM] Recovery Code for ${email}: ${code}`);
    alert(`[DEMO MODE] Recovery Code sent to ${email}: ${code}`);
    return true;
  },

  verifyRecoveryCode: (email: string, code: string): boolean => {
    const users = storageService.getAllUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user || !user.recoveryCode || !user.recoveryExpiry) return false;
    
    if (Date.now() > user.recoveryExpiry) return false; // Expired
    return user.recoveryCode === code;
  },

  resetPassword: (email: string, newPass: string) => {
    const users = storageService.getAllUsers();
    const index = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (index >= 0) {
      users[index].password = hashPassword(newPass);
      // Clear recovery fields
      delete users[index].recoveryCode;
      delete users[index].recoveryExpiry;
      localStorage.setItem(KEYS.USERS_DB, JSON.stringify(users));
    }
  },

  // --- Notifications ---
  getNotifications: (userId: string): Notification[] => {
    const all = JSON.parse(localStorage.getItem(KEYS.NOTIFICATIONS) || '[]');
    return all.filter((n: Notification) => n.userId === userId || n.userId === 'admin');
  },
  sendNotification: (userId: string, title: string, message: string, type: 'email' | 'system' = 'system') => {
    const all = JSON.parse(localStorage.getItem(KEYS.NOTIFICATIONS) || '[]');
    const notification: Notification = {
      id: Date.now().toString(),
      userId,
      title,
      message,
      date: new Date().toISOString(),
      read: false,
      type
    };
    all.unshift(notification);
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(all));
    
    if (type === 'email') {
      console.log(`[EMAIL SERVER] Sending email to User ${userId}: ${title} - ${message}`);
    }
  },

  // --- Settings ---
  getSettings: () => {
    return JSON.parse(localStorage.getItem(KEYS.SETTINGS) || '{"storeName": "Sellify", "supportEmail": "support@sellify.com", "currency": "PKR"}');
  },
  saveSettings: (settings: any) => {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  },

  // --- Theme ---
  getTheme: (): 'light' | 'dark' => {
    return (localStorage.getItem(KEYS.THEME) as 'light' | 'dark') || 'light';
  },
  setTheme: (theme: 'light' | 'dark') => {
    localStorage.setItem(KEYS.THEME, theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }
};