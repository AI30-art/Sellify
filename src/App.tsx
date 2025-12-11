import React, { useState, useEffect, createContext, useContext } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation, Link, useNavigate, useParams, Outlet } from 'react-router-dom';
import { 
  ShoppingBag, Search, Menu, X, Heart, Sun, Moon, 
  LayoutDashboard, Package, Users, Settings, LogOut,
  ChevronRight, Star, Share2, Facebook, Instagram, Twitter, Phone,
  Trash2, Plus, Minus, CheckCircle, Home, ShoppingCart, Truck,
  AlertCircle, XCircle, Edit, ExternalLink, Copy, Search as SearchIcon,
  User as UserIcon, MapPin, Mail, CreditCard, Save, RefreshCw, Filter,
  Store, DollarSign, Briefcase
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Imports
import { storageService } from './services/storageService';
import { CITIES_PAKISTAN, DELIVERY_CHARGES, PAYMENT_METHODS } from './constants';
import { Product, CartItem, Order, User, FilterState } from './types';

// --- Toast System ---
interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

const ToastContext = createContext<{
  addToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}>({ addToast: () => {} });

const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map(toast => (
          <div key={toast.id} className={`pointer-events-auto px-6 py-3 rounded-full shadow-2xl flex items-center gap-2 text-sm font-medium animate-in slide-in-from-bottom-5 fade-in duration-300 ${
            toast.type === 'success' ? 'bg-black text-white dark:bg-white dark:text-black' : 
            toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-blue-600 text-white'
          }`}>
            {toast.type === 'success' && <CheckCircle size={16} />}
            {toast.type === 'error' && <XCircle size={16} />}
            {toast.type === 'info' && <AlertCircle size={16} />}
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

// --- Main Context ---
const AppContext = createContext<{
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, size?: string, color?: string) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (id: string) => void;
  user: User | null;
  login: (user: User) => void;
  updateUser: (user: User) => void;
  logout: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  products: Product[]; 
  refreshProducts: () => void;
}>({} as any);

// --- Components ---

const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' }> = ({ children, className, variant = 'primary', ...props }) => {
  const baseStyle = "px-4 py-2 rounded-lg font-medium transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2";
  const variants = {
    primary: "bg-primary-600 text-white hover:bg-primary-700 shadow-lg shadow-primary-500/30",
    secondary: "bg-gray-800 text-white hover:bg-gray-900 dark:bg-gray-700 dark:hover:bg-gray-600",
    outline: "border-2 border-gray-200 hover:border-primary-600 hover:text-primary-600 dark:border-gray-700 dark:text-gray-300",
    ghost: "hover:bg-gray-100 text-gray-600 dark:text-gray-400 dark:hover:bg-gray-800",
    danger: "bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400"
  };
  return (
    <button className={`${baseStyle} ${variants[variant]} ${className || ''}`} {...props}>
      {children}
    </button>
  );
};

const SellifyLogo = ({ className = "text-xl" }: { className?: string }) => (
  <div className={`flex items-center gap-2 cursor-pointer ${className}`}>
    <div className="relative w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center text-white shadow-lg shadow-primary-500/30">
      <ShoppingBag size={18} strokeWidth={2.5} />
      <div className="absolute -bottom-1 -right-1 bg-white dark:bg-gray-800 rounded-full p-[2px]">
        <div className="bg-primary-600 w-3 h-3 rounded-full flex items-center justify-center text-[8px] font-bold text-white">S</div>
      </div>
    </div>
    <span className="font-extrabold tracking-tight text-gray-900 dark:text-white">Sellify</span>
  </div>
);

const StarRating = ({ rating }: { rating: number }) => {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star 
          key={star} 
          size={14} 
          className={`${star <= Math.round(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 dark:text-gray-600'}`} 
        />
      ))}
    </div>
  );
};

const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { addToCart, toggleWishlist, wishlist } = useContext(AppContext);
  const { addToast } = useContext(ToastContext);
  const isWishlisted = wishlist.includes(product.id);
  const navigate = useNavigate();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product);
    addToast(`Added ${product.name} to cart`);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
    addToast(isWishlisted ? "Removed from wishlist" : "Added to wishlist", 'info');
  };

  return (
    <div className="group bg-white dark:bg-dark-card rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-700 overflow-hidden relative flex flex-col h-full">
      {product.salePrice && (
        <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full z-10 animate-pulse">SALE</span>
      )}
      {product.isNew && !product.salePrice && (
        <span className="absolute top-3 left-3 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full z-10">NEW</span>
      )}
      <button 
        onClick={handleWishlist}
        className="absolute top-3 right-3 p-2 bg-white/80 dark:bg-black/50 backdrop-blur-sm rounded-full text-gray-500 hover:text-red-500 transition-colors z-10"
      >
        <Heart size={18} fill={isWishlisted ? "currentColor" : "none"} className={isWishlisted ? "text-red-500" : ""} />
      </button>

      <div className="relative aspect-square overflow-hidden cursor-pointer bg-gray-100" onClick={() => navigate(`/product/${product.id}`)}>
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <Button variant="primary" onClick={handleAddToCart}>
            Quick Add
          </Button>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-1">
           <p className="text-xs text-gray-500 dark:text-gray-400">{product.category}</p>
           <p className="text-xs font-medium text-primary-600 truncate max-w-[100px]">{product.vendorName}</p>
        </div>
        <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-2 truncate" title={product.name}>{product.name}</h3>
        
        <div className="mt-auto">
          <div className="flex items-center gap-1 mb-2">
            <StarRating rating={product.rating} />
            <span className="text-xs text-gray-400">({product.reviews})</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              {product.salePrice ? (
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-primary-600">Rs. {product.salePrice.toLocaleString()}</span>
                  <span className="text-sm text-gray-400 line-through">Rs. {product.price.toLocaleString()}</span>
                </div>
              ) : (
                <span className="text-lg font-bold text-gray-900 dark:text-white">Rs. {product.price.toLocaleString()}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Navbar = () => {
  const { cart, user, toggleTheme, theme, searchQuery, setSearchQuery, logout } = useContext(AppContext);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/shop');
    setIsMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-dark-bg/90 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
      {/* Top Bar */}
      <div className="bg-primary-600 text-white text-xs py-1 text-center font-medium">
        Start selling today! Rent a store for 10% commission.
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div onClick={() => navigate('/')}>
            <SellifyLogo />
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-600 hover:text-primary-600 dark:text-gray-300 font-medium">Home</Link>
            <Link to="/shop" className="text-gray-600 hover:text-primary-600 dark:text-gray-300 font-medium">Shop</Link>
            {user?.role === 'vendor' ? (
              <Link to="/account?tab=store" className="text-primary-600 font-bold flex items-center gap-1"><Briefcase size={16}/> My Store</Link>
            ) : (
              <Link to="/account?tab=store" className="text-gray-600 hover:text-primary-600 dark:text-gray-300 font-medium">Sell on Sellify</Link>
            )}
            <Link to="/contact" className="text-gray-600 hover:text-primary-600 dark:text-gray-300 font-medium">Contact</Link>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden lg:flex items-center bg-gray-100 dark:bg-gray-800 rounded-full px-4 py-1.5 w-64 border border-transparent focus-within:border-primary-500 focus-within:bg-white dark:focus-within:bg-black transition-all">
            <Search size={18} className="text-gray-400" />
            <input 
              type="text" 
              placeholder="Search products..." 
              className="bg-transparent border-none focus:ring-0 text-sm ml-2 w-full text-gray-700 dark:text-gray-200"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>

          {/* Icons */}
          <div className="flex items-center space-x-4">
            <button onClick={toggleTheme} className="text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-full">
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <Link to="/cart" className="relative text-gray-600 dark:text-gray-300 hover:text-primary-600 p-2">
              <ShoppingBag size={22} />
              {cart.length > 0 && (
                <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-bounce">
                  {cart.length}
                </span>
              )}
            </Link>
            
            {user ? (
              <div className="relative group">
                <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold cursor-pointer border border-primary-200 uppercase">
                  {user.name.charAt(0)}
                </div>
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-dark-card rounded-lg shadow-xl py-2 hidden group-hover:block border border-gray-100 dark:border-gray-700 z-[60]">
                  <div className="px-4 py-2 text-xs text-gray-500 border-b border-gray-100 dark:border-gray-700 mb-2">Signed in as <br/><strong className="text-gray-900 dark:text-white truncate block">{user.name}</strong></div>
                  
                  {user.role === 'admin' ? (
                     <Link to="/admin" className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700">Admin Dashboard</Link>
                  ) : (
                     <Link to="/account" className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700">My Account</Link>
                  )}
                  
                  <button onClick={logout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">Logout</button>
                </div>
              </div>
            ) : (
              <Link to="/login" className="text-sm font-medium text-primary-600 hover:underline">Login</Link>
            )}

            {/* Mobile Menu Button */}
            <button className="md:hidden text-gray-600 dark:text-gray-300" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white dark:bg-dark-card border-b border-gray-200 dark:border-gray-800 animate-in slide-in-from-top-5">
          <div className="px-4 pt-2 pb-4 space-y-1">
             <form onSubmit={handleSearch} className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-2 mb-4">
              <Search size={18} className="text-gray-400" />
              <input 
                type="text" 
                placeholder="Search..." 
                className="bg-transparent border-none focus:ring-0 text-sm ml-2 w-full dark:text-white"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>
            <Link to="/" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700" onClick={() => setIsMenuOpen(false)}>Home</Link>
            <Link to="/shop" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700" onClick={() => setIsMenuOpen(false)}>Shop</Link>
            {user ? (
               <Link to={user.role === 'admin' ? '/admin' : '/account'} className="block px-3 py-2 rounded-md text-base font-medium text-primary-600 dark:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-700" onClick={() => setIsMenuOpen(false)}>
                 {user.role === 'admin' ? 'Admin Dashboard' : 'My Account'}
               </Link>
            ) : (
               <Link to="/login" className="block px-3 py-2 rounded-md text-base font-medium text-primary-600 dark:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-700" onClick={() => setIsMenuOpen(false)}>Login</Link>
            )}
            <Link to="/track-order" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700" onClick={() => setIsMenuOpen(false)}>Track Order</Link>
          </div>
        </div>
      )}
    </nav>
  );
};

const CustomerDashboard = () => {
  const { user, updateUser, logout } = useContext(AppContext);
  const { addToast } = useContext(ToastContext);
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialTab = queryParams.get('tab') || 'profile';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [orders, setOrders] = useState<Order[]>([]);
  const [storeForm, setStoreForm] = useState({ storeName: '' });
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || 'Karachi'
  });

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (user) {
      setOrders(storageService.getOrdersByEmail(user.email));
    }
  }, [user]);

  if (!user) return <Navigate to="/login" />;

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedUser = { ...user, ...formData };
    updateUser(updatedUser);
    addToast('Profile updated successfully');
  };

  const handleStoreRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (storeForm.storeName.length < 3) {
      addToast('Store name must be at least 3 characters', 'error');
      return;
    }
    const updatedUser: User = { 
      ...user, 
      storeName: storeForm.storeName,
      storeStatus: 'pending' 
    };
    updateUser(updatedUser);
    addToast('Store request sent to Admin!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full md:w-64 flex-shrink-0">
          <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
             <div className="text-center mb-6">
                <div className="w-20 h-20 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-3">
                  {user.name.charAt(0)}
                </div>
                <h3 className="font-bold text-lg">{user.name}</h3>
                <p className="text-sm text-gray-500">{user.email}</p>
                {user.role === 'vendor' && <span className="mt-2 inline-block px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-bold">Seller Account</span>}
             </div>
             <nav className="space-y-2">
               <button onClick={() => setActiveTab('profile')} className={`w-full text-left px-4 py-2 rounded-lg text-sm font-medium ${activeTab === 'profile' ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/20' : 'text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800'}`}>My Profile</button>
               <button onClick={() => setActiveTab('orders')} className={`w-full text-left px-4 py-2 rounded-lg text-sm font-medium ${activeTab === 'orders' ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/20' : 'text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800'}`}>Order History</button>
               <button onClick={() => setActiveTab('store')} className={`w-full text-left px-4 py-2 rounded-lg text-sm font-medium ${activeTab === 'store' ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/20' : 'text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800'}`}>
                 {user.role === 'vendor' ? 'My Store' : 'Sell on Sellify'}
               </button>
               <button onClick={logout} className="w-full text-left px-4 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">Logout</button>
             </nav>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
           {activeTab === 'profile' && (
             <div className="bg-white dark:bg-dark-card p-8 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 animate-in fade-in">
                <h2 className="text-2xl font-bold mb-6">Personal Information</h2>
                <form onSubmit={handleUpdateProfile} className="space-y-6 max-w-lg">
                  <div>
                    <label className="block text-sm font-medium mb-1">Full Name</label>
                    <input type="text" className="w-full p-2 border rounded-lg dark:bg-dark-card dark:border-gray-700" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <input type="email" disabled className="w-full p-2 border rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 cursor-not-allowed" value={user.email} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone</label>
                    <input type="text" className="w-full p-2 border rounded-lg dark:bg-dark-card dark:border-gray-700" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">City</label>
                    <select className="w-full p-2 border rounded-lg dark:bg-dark-card dark:border-gray-700" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})}>
                      {CITIES_PAKISTAN.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Address</label>
                    <textarea className="w-full p-2 border rounded-lg dark:bg-dark-card dark:border-gray-700" rows={3} value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})}></textarea>
                  </div>
                  <Button type="submit">Save Changes</Button>
                </form>
             </div>
           )}

           {activeTab === 'orders' && (
             <div className="space-y-4 animate-in fade-in">
               <h2 className="text-2xl font-bold mb-6">Order History</h2>
               {orders.length > 0 ? (
                 orders.map(order => (
                    <div key={order.id} className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                       <div className="flex justify-between items-start mb-4">
                         <div>
                           <p className="font-bold text-lg">{order.id}</p>
                           <p className="text-sm text-gray-500">{new Date(order.date).toLocaleDateString()}</p>
                         </div>
                         <div className="text-right">
                           <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                             order.status === 'delivered' ? 'bg-green-100 text-green-700' : 
                             order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 
                             'bg-blue-100 text-blue-700'
                           }`}>
                             {order.status}
                           </span>
                           <p className="font-bold text-primary-600 mt-1">Rs. {order.total.toLocaleString()}</p>
                         </div>
                       </div>
                       <div className="flex gap-4 overflow-x-auto pb-2 mb-4">
                         {order.items.map((item, idx) => (
                           <img key={idx} src={item.image} className="w-12 h-12 rounded-lg object-cover border border-gray-200" title={item.name} />
                         ))}
                         {order.items.length > 3 && (
                           <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-500 font-medium">+{order.items.length - 3}</div>
                         )}
                       </div>
                       <Link to={`/order/${order.id}`}>
                         <Button variant="outline" className="w-full sm:w-auto text-sm">View Details</Button>
                       </Link>
                    </div>
                 ))
               ) : (
                 <div className="text-center py-12 bg-gray-50 dark:bg-dark-card rounded-xl">
                    <ShoppingBag size={48} className="mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-500">No orders found.</p>
                    <Link to="/shop"><Button variant="ghost" className="mt-2">Start Shopping</Button></Link>
                 </div>
               )}
             </div>
           )}

           {activeTab === 'store' && (
             <div className="animate-in fade-in">
                {user.role === 'vendor' ? (
                  <VendorDashboard />
                ) : (
                  <div className="bg-white dark:bg-dark-card p-8 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 text-center">
                    {user.storeStatus === 'pending' ? (
                      <div className="py-10">
                        <div className="w-16 h-16 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                          <Store size={32} />
                        </div>
                        <h2 className="text-2xl font-bold mb-2">Application Pending</h2>
                        <p className="text-gray-500 max-w-md mx-auto">Your request to open a store is under review by the admin. You will be notified once approved.</p>
                      </div>
                    ) : (
                      <div className="py-6">
                        <Store size={48} className="mx-auto text-primary-600 mb-4" />
                        <h2 className="text-3xl font-bold mb-4">Start Your Business Today</h2>
                        <p className="text-gray-500 max-w-lg mx-auto mb-8">
                          Rent a store on Sellify and reach millions of customers. We charge a flat <span className="font-bold text-gray-900 dark:text-white">10% commission</span> on sales. No hidden fees.
                        </p>
                        
                        <form onSubmit={handleStoreRequest} className="max-w-md mx-auto bg-gray-50 dark:bg-gray-800 p-6 rounded-xl text-left">
                          <label className="block text-sm font-medium mb-2">Store Name</label>
                          <div className="flex gap-2">
                             <input 
                               required 
                               type="text" 
                               placeholder="e.g. Fashion Hub" 
                               className="flex-1 p-3 border rounded-lg dark:bg-dark-card dark:border-gray-700" 
                               value={storeForm.storeName}
                               onChange={e => setStoreForm({storeName: e.target.value})}
                             />
                             <Button type="submit">Apply Now</Button>
                          </div>
                          <p className="text-xs text-gray-400 mt-2">By applying, you agree to our Vendor Terms & Conditions.</p>
                        </form>
                      </div>
                    )}
                  </div>
                )}
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

const VendorDashboard = () => {
  const { user } = useContext(AppContext);
  const allOrders = storageService.getOrders();
  const allProducts = storageService.getProducts();

  // Filter for this vendor
  const vendorProducts = allProducts.filter(p => p.vendorId === user?.id);
  
  // Calculate Sales (Complex because orders contain items from multiple vendors ideally, but for simplicity here we filter items)
  let totalEarnings = 0;
  let totalSalesCount = 0;

  allOrders.forEach(order => {
    order.items.forEach(item => {
      if (item.vendorId === user?.id) {
        totalSalesCount += item.quantity;
        // 90% goes to vendor
        totalEarnings += ((item.salePrice || item.price) * item.quantity) * 0.9; 
      }
    });
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
         <h2 className="text-2xl font-bold">My Store: {user?.storeName}</h2>
         <Link to="/admin/products"><Button variant="outline"><Plus size={16}/> Add New Product</Button></Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-sm text-gray-500 mb-1">Total Earnings (90%)</p>
          <h3 className="text-2xl font-bold text-primary-600">Rs. {totalEarnings.toLocaleString()}</h3>
        </div>
        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
           <p className="text-sm text-gray-500 mb-1">Products Listed</p>
           <h3 className="text-2xl font-bold">{vendorProducts.length}</h3>
        </div>
        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
           <p className="text-sm text-gray-500 mb-1">Items Sold</p>
           <h3 className="text-2xl font-bold">{totalSalesCount}</h3>
        </div>
      </div>

      <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700 font-bold">Your Products</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500">
              <tr>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {vendorProducts.length > 0 ? vendorProducts.map(p => (
                <tr key={p.id}>
                  <td className="px-6 py-4 flex items-center gap-2">
                    <img src={p.image} className="w-8 h-8 rounded object-cover" />
                    <span className="font-medium">{p.name}</span>
                  </td>
                  <td className="px-6 py-4">Rs. {p.price}</td>
                  <td className="px-6 py-4">{p.stock}</td>
                  <td className="px-6 py-4"><span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">Active</span></td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">You haven't added any products yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg flex gap-4 items-start">
         <AlertCircle className="text-blue-600 flex-shrink-0" />
         <p className="text-sm text-blue-800 dark:text-blue-200">
           <strong>Note:</strong> To edit or add products, please use the Product Management Interface. As a vendor, you have full control over your inventory.
           <br/>
           <Link to="/admin/products" className="underline mt-1 block">Go to Product Manager</Link>
         </p>
      </div>
    </div>
  );
};

const ShopPage = () => {
  const { products, searchQuery, setSearchQuery } = useContext(AppContext);
  const [location] = useState(useLocation());
  const queryParams = new URLSearchParams(location.search);
  const initialCategory = queryParams.get('category') || 'All';
  
  const [category, setCategory] = useState(initialCategory);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100000]);
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    if(initialCategory !== 'All') setCategory(initialCategory);
  }, [initialCategory]);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = category === 'All' || p.category === category;
    const matchesPrice = p.price >= priceRange[0] && p.price <= priceRange[1];
    return matchesSearch && matchesCategory && matchesPrice;
  }).sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    return 0; // newest default (assuming array order)
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Filters Sidebar */}
        <div className="w-full md:w-64 flex-shrink-0 space-y-8">
          <div>
            <h3 className="font-bold mb-4 flex items-center gap-2"><Filter size={18}/> Categories</h3>
            <div className="space-y-2">
              {['All', 'Clothes', 'Shoes', 'Accessories', 'Electronics', 'Home'].map(c => (
                <label key={c} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="category" checked={category === c} onChange={() => setCategory(c)} className="text-primary-600 focus:ring-primary-500"/>
                  <span className="text-sm">{c}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-bold mb-4">Price Range</h3>
             <div className="flex items-center gap-2 text-sm">
               <input type="number" value={priceRange[0]} onChange={e => setPriceRange([Number(e.target.value), priceRange[1]])} className="w-20 p-1 border rounded" />
               <span>-</span>
               <input type="number" value={priceRange[1]} onChange={e => setPriceRange([priceRange[0], Number(e.target.value)])} className="w-20 p-1 border rounded" />
             </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-bold text-xl">{filteredProducts.length} Products Found</h2>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="p-2 border rounded-lg bg-white dark:bg-dark-card">
              <option value="newest">Newest</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </div>
    </div>
  );
};

const ProductDetails = () => {
  const { id } = useParams();
  const { addToCart, products } = useContext(AppContext);
  const [qty, setQty] = useState(1);
  const product = products.find(p => p.id === id);

  if (!product) return <div className="p-12 text-center">Product not found</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
       <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
         <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden">
           <img src={product.image} className="w-full h-full object-cover" />
         </div>
         <div className="space-y-6">
           <div>
             <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
             <div className="flex items-center gap-4">
               <StarRating rating={product.rating} />
               <span className="text-sm text-gray-500">({product.reviews} reviews)</span>
               <span className="text-sm text-primary-600 font-medium">{product.stock > 0 ? 'In Stock' : 'Out of Stock'}</span>
             </div>
           </div>
           
           <div className="text-3xl font-bold text-gray-900 dark:text-white">
             Rs. {product.salePrice || product.price}
             {product.salePrice && <span className="text-lg text-gray-400 line-through ml-3">Rs. {product.price}</span>}
           </div>

           <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{product.description}</p>
           
           <div className="flex items-center gap-4">
             <div className="flex items-center border rounded-lg">
                <button onClick={() => setQty(Math.max(1, qty-1))} className="px-3 py-2 hover:bg-gray-100"><Minus size={16}/></button>
                <span className="px-3 font-medium">{qty}</span>
                <button onClick={() => setQty(qty+1)} className="px-3 py-2 hover:bg-gray-100"><Plus size={16}/></button>
             </div>
             <Button onClick={() => addToCart(product, qty)} className="flex-1 py-3 text-lg">Add to Cart</Button>
           </div>
           
           <div className="border-t pt-6 mt-6 space-y-4 text-sm text-gray-500">
             <div className="flex gap-2"><Truck size={18}/> Free delivery on orders over Rs. 5000</div>
             <div className="flex gap-2"><RefreshCw size={18}/> 30 Days Return Policy</div>
             <div className="flex gap-2"><Store size={18}/> Sold by: <strong>{product.vendorName}</strong></div>
           </div>
         </div>
       </div>
    </div>
  );
};

const CartPage = () => {
  const { cart, updateQuantity, removeFromCart } = useContext(AppContext);
  const total = cart.reduce((sum, item) => sum + (item.salePrice || item.price) * item.quantity, 0);

  if (cart.length === 0) return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
      <ShoppingBag size={64} className="text-gray-300" />
      <h2 className="text-2xl font-bold">Your cart is empty</h2>
      <Link to="/shop"><Button>Continue Shopping</Button></Link>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cart.map(item => (
            <div key={item.id} className="flex gap-4 p-4 bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
               <img src={item.image} className="w-24 h-24 object-cover rounded-lg" />
               <div className="flex-1 flex flex-col justify-between">
                 <div>
                   <div className="flex justify-between items-start">
                     <h3 className="font-bold">{item.name}</h3>
                     <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-red-500"><Trash2 size={18}/></button>
                   </div>
                   <p className="text-sm text-gray-500">{item.category} | Sold by {item.vendorName}</p>
                 </div>
                 <div className="flex justify-between items-center">
                   <div className="flex items-center border rounded-lg">
                      <button onClick={() => updateQuantity(item.id, -1)} className="px-2 py-1 hover:bg-gray-100"><Minus size={14}/></button>
                      <span className="px-3 text-sm font-medium">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, 1)} className="px-2 py-1 hover:bg-gray-100"><Plus size={14}/></button>
                   </div>
                   <span className="font-bold">Rs. {((item.salePrice || item.price) * item.quantity).toLocaleString()}</span>
                 </div>
               </div>
            </div>
          ))}
        </div>
        <div className="h-fit bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
          <h3 className="font-bold text-lg">Order Summary</h3>
          <div className="flex justify-between text-gray-600 dark:text-gray-400">
            <span>Subtotal</span>
            <span>Rs. {total.toLocaleString()}</span>
          </div>
          <div className="flex justify-between font-bold text-xl pt-4 border-t">
             <span>Total</span>
             <span>Rs. {total.toLocaleString()}</span>
          </div>
          <Link to="/checkout" className="block"><Button className="w-full py-3">Proceed to Checkout</Button></Link>
        </div>
      </div>
    </div>
  );
};

const SuccessPage = () => {
  const { id } = useParams();
  return (
    <div className="flex flex-col items-center justify-center h-[70vh] gap-6 text-center px-4">
       <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
         <CheckCircle size={40} />
       </div>
       <h1 className="text-3xl font-bold">Order Placed Successfully!</h1>
       <p className="text-gray-500 max-w-md">Thank you for your purchase. Your order ID is <span className="font-mono font-bold text-gray-900 dark:text-white">{id}</span>. You will receive an email confirmation shortly.</p>
       <div className="flex gap-4">
         <Link to="/shop"><Button variant="outline">Continue Shopping</Button></Link>
         <Link to="/track-order"><Button>Track Order</Button></Link>
       </div>
    </div>
  );
};

const TrackOrderPage = () => {
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const found = storageService.getOrderById(orderId);
    setOrder(found || null);
    setSearched(true);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold mb-4">Track Your Order</h1>
        <p className="text-gray-500">Enter your Order ID to see current status</p>
      </div>
      
      <form onSubmit={handleTrack} className="flex gap-4 mb-12">
        <input 
          type="text" 
          placeholder="e.g. ORD-12345" 
          className="flex-1 p-3 border rounded-lg dark:bg-dark-card dark:border-gray-700"
          value={orderId}
          onChange={e => setOrderId(e.target.value)}
        />
        <Button type="submit">Track</Button>
      </form>

      {searched && (
        order ? (
          <div className="bg-white dark:bg-dark-card p-8 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 animate-in fade-in">
             <div className="flex justify-between items-start mb-8">
               <div>
                 <h2 className="text-2xl font-bold mb-1">Order #{order.id}</h2>
                 <p className="text-gray-500">Placed on {new Date(order.date).toLocaleDateString()}</p>
               </div>
               <span className="px-4 py-2 bg-primary-100 text-primary-700 rounded-full font-bold capitalize">{order.status}</span>
             </div>
             
             <div className="space-y-8">
               <div className="flex items-center justify-between relative">
                  <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -z-10"></div>
                  {['pending', 'packed', 'shipped', 'delivered'].map((step, i) => {
                     const steps = ['pending', 'packed', 'shipped', 'delivered'];
                     const currIdx = steps.indexOf(order.status);
                     const stepIdx = steps.indexOf(step);
                     const active = stepIdx <= currIdx;
                     
                     return (
                       <div key={step} className="flex flex-col items-center gap-2 bg-white dark:bg-dark-card px-2">
                         <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${active ? 'bg-green-100 text-white' : 'bg-gray-200 text-gray-500'}`}>
                           {active ? <CheckCircle size={16} /> : i + 1}
                         </div>
                         <span className={`text-xs font-medium capitalize ${active ? 'text-green-600' : 'text-gray-500'}`}>{step}</span>
                       </div>
                     )
                  })}
               </div>
               
               <div>
                 <h3 className="font-bold mb-4">Order Items</h3>
                 {order.items.map((item, idx) => (
                   <div key={idx} className="flex justify-between items-center py-2 border-b last:border-0 border-gray-100 dark:border-gray-700">
                      <div className="flex items-center gap-4">
                         <img src={item.image} className="w-12 h-12 rounded object-cover" />
                         <div>
                            <p className="font-medium">{item.name}</p>
                            <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                         </div>
                      </div>
                      <span className="font-medium">Rs. {((item.salePrice || item.price) * item.quantity).toLocaleString()}</span>
                   </div>
                 ))}
               </div>
             </div>
          </div>
        ) : (
          <div className="text-center p-12 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-xl">
             <AlertCircle size={48} className="mx-auto mb-4" />
             <p className="font-bold">Order not found</p>
             <p className="text-sm">Please check your Order ID and try again.</p>
          </div>
        )
      )}
    </div>
  );
};

const OrderDetailsPage = () => {
  const { id } = useParams();
  const order = storageService.getOrderById(id || '');
  
  if (!order) return <div className="text-center p-20">Order Not Found</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <Link to="/account?tab=orders" className="flex items-center gap-2 text-gray-500 hover:text-primary-600 mb-6"><ChevronRight className="rotate-180" size={16}/> Back to Orders</Link>
      <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-800">
           <div>
              <h1 className="text-xl font-bold">Order #{order.id}</h1>
              <p className="text-sm text-gray-500">{new Date(order.date).toLocaleString()}</p>
           </div>
           <span className="capitalize px-3 py-1 bg-white dark:bg-dark-card rounded-full text-sm font-bold border shadow-sm">{order.status}</span>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
           <div>
              <h3 className="font-bold mb-4">Delivery Address</h3>
              <p>{order.customer.name}</p>
              <p>{order.customer.address}</p>
              <p>{order.customer.city}</p>
              <p>{order.customer.phone}</p>
           </div>
           <div>
              <h3 className="font-bold mb-4">Payment Info</h3>
              <p className="capitalize">Method: {order.paymentMethod}</p>
              <p>Delivery Fee: Rs. {order.deliveryFee}</p>
              <p className="text-xl font-bold mt-2">Total: Rs. {order.total.toLocaleString()}</p>
           </div>
        </div>
        <div className="p-6 border-t border-gray-100 dark:border-gray-700">
           <h3 className="font-bold mb-4">Items</h3>
           <div className="space-y-4">
             {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center">
                   <div className="flex items-center gap-4">
                      <img src={item.image} className="w-16 h-16 rounded-lg object-cover bg-gray-100" />
                      <div>
                         <p className="font-medium">{item.name}</p>
                         <p className="text-sm text-gray-500">Sold by {item.vendorName}</p>
                         <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                      </div>
                   </div>
                   <p className="font-medium">Rs. {((item.salePrice || item.price) * item.quantity).toLocaleString()}</p>
                </div>
             ))}
           </div>
        </div>
      </div>
    </div>
  );
};

const ShareLinkPage = () => {
   return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
        <Share2 size={48} className="text-primary-600 mb-4" />
        <h1 className="text-2xl font-bold mb-2">Share Sellify</h1>
        <p className="text-gray-500 max-w-sm mb-6">Share this link with your friends to let them know about the best marketplace in Pakistan.</p>
        <div className="flex items-center gap-2 bg-gray-100 dark:bg-dark-card p-2 rounded-lg w-full max-w-md">
           <input type="text" readOnly value="https://sellify.com/shop" className="flex-1 bg-transparent border-none focus:ring-0 text-sm" />
           <Button variant="ghost" onClick={() => navigator.clipboard.writeText("https://sellify.com/shop")}><Copy size={16}/></Button>
        </div>
      </div>
   );
};

const CheckoutPage = () => {
  const { cart, clearCart, user } = useContext(AppContext);
  const { addToast } = useContext(ToastContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', address: '', city: 'Karachi', paymentMethod: 'cod'
  });

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        city: user.city || 'Karachi',
        address: user.address || ''
      }));
    }
  }, [user]);

  const subtotal = cart.reduce((sum, item) => sum + (item.salePrice || item.price) * item.quantity, 0);
  const deliveryFee = DELIVERY_CHARGES[formData.city as keyof typeof DELIVERY_CHARGES] || DELIVERY_CHARGES.DEFAULT;
  const total = subtotal + deliveryFee;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const orderId = 'ORD-' + Math.floor(Math.random() * 100000);
    // Platform Fee Logic: 10% of subtotal
    const platformFee = Math.round(subtotal * 0.10);

    const order: Order = {
      id: orderId,
      date: new Date().toISOString(),
      customer: { ...formData },
      items: cart,
      total,
      deliveryFee,
      platformFee, 
      status: 'pending',
      paymentMethod: formData.paymentMethod as any
    };
    storageService.saveOrder(order);
    clearCart();
    addToast('Order placed successfully!');
    navigate(`/success/${orderId}`);
  };

  if (cart.length === 0) return <Navigate to="/shop" />;
  
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8 text-center">Checkout</h1>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-12">
         {/* ... (Shipping Form Fields - same as before) ... */}
         <div className="space-y-6">
          <h2 className="text-xl font-bold">Shipping Details</h2>
          <div>
            <label className="block text-sm font-medium mb-1">Full Name</label>
            <input required type="text" className="w-full p-2 border rounded-lg dark:bg-dark-card dark:border-gray-700" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email (Optional)</label>
            <input type="email" className="w-full p-2 border rounded-lg dark:bg-dark-card dark:border-gray-700" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Phone (Pakistan)</label>
            <input required type="tel" placeholder="0300-1234567" pattern="^03[0-9]{2}-?[0-9]{7}$" className="w-full p-2 border rounded-lg dark:bg-dark-card dark:border-gray-700" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">City</label>
            <select className="w-full p-2 border rounded-lg dark:bg-dark-card dark:border-gray-700" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})}>
              {CITIES_PAKISTAN.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Address</label>
            <textarea required className="w-full p-2 border rounded-lg dark:bg-dark-card dark:border-gray-700" rows={3} value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})}></textarea>
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-bold">Payment & Summary</h2>
          <div className="bg-gray-50 dark:bg-dark-card p-6 rounded-xl space-y-4">
            {cart.map(item => (
              <div key={item.id} className="flex justify-between text-sm">
                <div className="flex flex-col">
                  <span>{item.name} x {item.quantity}</span>
                  <span className="text-xs text-gray-500">Sold by: {item.vendorName}</span>
                </div>
                <span>Rs. {((item.salePrice || item.price) * item.quantity).toLocaleString()}</span>
              </div>
            ))}
            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Subtotal</span>
                <span>Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Delivery ({formData.city})</span>
                <span>Rs. {deliveryFee}</span>
              </div>
              <div className="flex justify-between font-bold text-xl pt-2 border-t">
                <span>Total</span>
                <span>Rs. {total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Payment Method</label>
            <div className="grid grid-cols-1 gap-2">
              {PAYMENT_METHODS.map(method => (
                <label key={method.id} className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${formData.paymentMethod === method.id ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20' : 'hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                  <input type="radio" name="payment" value={method.id} checked={formData.paymentMethod === method.id} onChange={() => setFormData({...formData, paymentMethod: method.id})} className="text-primary-600 focus:ring-primary-500 mr-3" />
                  <span>{method.label}</span>
                </label>
              ))}
            </div>
          </div>

          <Button type="submit" className="w-full py-3 text-lg">Place Order</Button>
        </div>
      </form>
    </div>
  );
};

const AdminLayout = () => {
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-gray-100">
      <div className="w-64 bg-white dark:bg-dark-card border-r border-gray-200 dark:border-gray-800 flex-shrink-0 flex flex-col">
        <div className="p-6">
          <SellifyLogo />
          <span className="text-xs font-bold text-gray-400 uppercase mt-2 block tracking-widest">Admin Control</span>
        </div>
        <nav className="flex-1 px-4 space-y-2 mt-4">
          <Link to="/admin" className="flex items-center px-4 py-3 text-sm font-medium rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"><LayoutDashboard size={20} className="mr-3" /> Dashboard</Link>
          <Link to="/admin/orders" className="flex items-center px-4 py-3 text-sm font-medium rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"><ShoppingBag size={20} className="mr-3" /> Orders</Link>
          <Link to="/admin/products" className="flex items-center px-4 py-3 text-sm font-medium rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"><Package size={20} className="mr-3" /> Products</Link>
          <Link to="/admin/customers" className="flex items-center px-4 py-3 text-sm font-medium rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"><Users size={20} className="mr-3" /> Users</Link>
          <Link to="/admin/requests" className="flex items-center px-4 py-3 text-sm font-medium rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"><Store size={20} className="mr-3" /> Store Requests</Link>
          <Link to="/admin/settings" className="flex items-center px-4 py-3 text-sm font-medium rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"><Settings size={20} className="mr-3" /> Settings</Link>
        </nav>
        <div className="p-4 border-t border-gray-200 dark:border-gray-800">
           <Link to="/" className="flex items-center px-4 py-3 text-sm font-medium rounded-lg text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"><ExternalLink size={20} className="mr-3" /> View Store</Link>
        </div>
      </div>
      <div className="flex-1 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
};

const AdminStoreRequests = () => {
  const users = storageService.getAllUsers();
  const { updateUser } = useContext(AppContext);
  const { addToast } = useContext(ToastContext);
  const [localUsers, setLocalUsers] = useState(users);

  const pendingRequests = localUsers.filter(u => u.storeStatus === 'pending');

  const handleApprove = (u: User) => {
    const updated = { ...u, role: 'vendor' as const, storeStatus: 'active' as const };
    storageService.updateUserProfile(updated);
    setLocalUsers(storageService.getAllUsers());
    addToast(`Approved store for ${u.name}`);
  };

  const handleReject = (u: User) => {
    const updated = { ...u, storeStatus: 'none' as const, storeName: undefined };
    storageService.updateUserProfile(updated);
    setLocalUsers(storageService.getAllUsers());
    addToast(`Rejected request from ${u.name}`);
  };

  return (
     <div className="p-8">
      <h1 className="text-2xl font-bold mb-8">Store Open Requests</h1>
      {pendingRequests.length === 0 ? (
        <div className="text-center p-12 bg-white dark:bg-dark-card rounded-xl shadow-sm">
          <p className="text-gray-500">No pending store requests.</p>
        </div>
      ) : (
        <div className="grid gap-4">
           {pendingRequests.map(u => (
             <div key={u.id} className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm flex items-center justify-between">
               <div>
                  <h3 className="font-bold text-lg">{u.storeName}</h3>
                  <p className="text-gray-500">Applicant: {u.name} ({u.email})</p>
                  <p className="text-xs text-gray-400 mt-1">Requested on: {new Date().toLocaleDateString()}</p>
               </div>
               <div className="flex gap-2">
                 <Button onClick={() => handleApprove(u)} className="bg-green-600 hover:bg-green-700 text-white">Approve</Button>
                 <Button onClick={() => handleReject(u)} variant="danger">Reject</Button>
               </div>
             </div>
           ))}
        </div>
      )}
     </div>
  );
};

const AdminDashboard = () => {
  const orders = storageService.getOrders();
  const products = storageService.getProducts();
  const users = storageService.getAllUsers();
  
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const totalCommission = orders.reduce((sum, o) => sum + (o.platformFee || 0), 0);
  const activeVendors = users.filter(u => u.role === 'vendor').length;

  const data = [
    { name: 'Jan', sales: 4000 },
    { name: 'Feb', sales: 3000 },
    { name: 'Mar', sales: 2000 },
    { name: 'Apr', sales: 2780 },
    { name: 'May', sales: 1890 },
    { name: 'Jun', sales: 2390 },
  ];

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-8">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Platform Revenue (10%)', value: `Rs. ${totalCommission.toLocaleString()}`, icon: DollarSign, color: 'text-green-600 bg-green-100' },
          { label: 'Total Orders', value: orders.length, icon: ShoppingBag, color: 'text-blue-600 bg-blue-100' },
          { label: 'Active Vendors', value: activeVendors, icon: Store, color: 'text-purple-600 bg-purple-100' },
          { label: 'Total Customers', value: users.length - 1 - activeVendors, icon: Users, color: 'text-orange-600 bg-orange-100' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4">
             <div className={`p-3 rounded-full ${stat.color}`}>
               <stat.icon size={24} />
             </div>
             <div>
               <p className="text-sm text-gray-500">{stat.label}</p>
               <h3 className="text-2xl font-bold">{stat.value}</h3>
             </div>
          </div>
        ))}
      </div>
      
      {/* ... Chart code remains the same ... */}
       <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 mb-8">
        <h3 className="font-bold text-lg mb-6">Sales Overview</h3>
        <div className="h-80 w-full">
           <ResponsiveContainer width="100%" height="100%">
             <BarChart data={data}>
               <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
               <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9CA3AF'}} />
               <YAxis axisLine={false} tickLine={false} tick={{fill: '#9CA3AF'}} />
               <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
               <Bar dataKey="sales" fill="#16a34a" radius={[4, 4, 0, 0]} />
             </BarChart>
           </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const AdminOrders = () => {
  const { user } = useContext(AppContext);
  const [orders, setOrders] = useState<Order[]>(storageService.getOrders());
  const { addToast } = useContext(ToastContext);

  const displayOrders = user?.role === 'vendor' 
     ? orders.filter(o => o.items.some(i => i.vendorId === user.id))
     : orders;

  const handleStatusUpdate = (id: string, newStatus: Order['status']) => {
    storageService.updateOrderStatus(id, newStatus);
    setOrders(storageService.getOrders());
    addToast(`Order #${id} marked as ${newStatus}`);
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-8">Orders Management</h1>
      <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
           <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 border-b border-gray-100 dark:border-gray-700">
             <tr>
               <th className="px-6 py-4">Order ID</th>
               <th className="px-6 py-4">Customer</th>
               <th className="px-6 py-4">Total</th>
               <th className="px-6 py-4">Date</th>
               <th className="px-6 py-4">Status</th>
               <th className="px-6 py-4">Action</th>
             </tr>
           </thead>
           <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
             {displayOrders.map(order => (
               <tr key={order.id}>
                 <td className="px-6 py-4 font-mono font-medium">{order.id}</td>
                 <td className="px-6 py-4">
                   <div className="font-medium">{order.customer.name}</div>
                   <div className="text-xs text-gray-500">{order.customer.city}</div>
                 </td>
                 <td className="px-6 py-4 font-bold">Rs. {order.total.toLocaleString()}</td>
                 <td className="px-6 py-4 text-gray-500">{new Date(order.date).toLocaleDateString()}</td>
                 <td className="px-6 py-4">
                   <span className={`px-2 py-1 rounded-full text-xs font-bold capitalize ${
                     order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                     order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                     'bg-blue-100 text-blue-700'
                   }`}>
                     {order.status}
                   </span>
                 </td>
                 <td className="px-6 py-4">
                   <select 
                     className="p-1 border rounded text-xs bg-white dark:bg-dark-card"
                     value={order.status}
                     onChange={(e) => handleStatusUpdate(order.id, e.target.value as Order['status'])}
                   >
                     <option value="pending">Pending</option>
                     <option value="packed">Packed</option>
                     <option value="shipped">Shipped</option>
                     <option value="delivered">Delivered</option>
                   </select>
                 </td>
               </tr>
             ))}
             {displayOrders.length === 0 && (
                <tr>
                   <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No orders found.</td>
                </tr>
             )}
           </tbody>
        </table>
      </div>
    </div>
  );
};

const AdminCustomers = () => {
  const users = storageService.getAllUsers();
  const customers = users.filter(u => u.role === 'customer');

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-8">Customers</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {customers.map(customer => (
           <div key={customer.id} className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4">
              <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center font-bold text-xl">
                 {customer.name.charAt(0)}
              </div>
              <div className="overflow-hidden">
                 <h3 className="font-bold truncate">{customer.name}</h3>
                 <p className="text-sm text-gray-500 truncate">{customer.email}</p>
                 <p className="text-xs text-gray-400 mt-1 flex items-center gap-1"><MapPin size={12}/> {customer.city || 'Unknown City'}</p>
              </div>
           </div>
        ))}
      </div>
    </div>
  );
};

const AdminSettings = () => {
  const [settings, setSettings] = useState(storageService.getSettings());
  const { addToast } = useContext(ToastContext);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    storageService.saveSettings(settings);
    addToast('Settings saved successfully');
  };

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-8">Store Settings</h1>
      <form onSubmit={handleSave} className="bg-white dark:bg-dark-card p-8 rounded-xl shadow-sm space-y-6">
         <div>
            <label className="block text-sm font-bold mb-2">Store Name</label>
            <input type="text" className="w-full p-2 border rounded-lg dark:bg-dark-card dark:border-gray-700" value={settings.storeName} onChange={e => setSettings({...settings, storeName: e.target.value})} />
         </div>
         <div>
            <label className="block text-sm font-bold mb-2">Support Email</label>
            <input type="email" className="w-full p-2 border rounded-lg dark:bg-dark-card dark:border-gray-700" value={settings.supportEmail} onChange={e => setSettings({...settings, supportEmail: e.target.value})} />
         </div>
         <div>
            <label className="block text-sm font-bold mb-2">Currency</label>
            <input type="text" className="w-full p-2 border rounded-lg dark:bg-dark-card dark:border-gray-700" value={settings.currency} onChange={e => setSettings({...settings, currency: e.target.value})} />
         </div>
         <Button type="submit">Save Changes</Button>
      </form>
    </div>
  );
};

// ... AdminProducts updated to include ALL fields
const AdminProducts = () => {
  const { products, refreshProducts, user } = useContext(AppContext);
  const { addToast } = useContext(ToastContext);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Partial<Product>>({});

  // If vendor, only show own products
  const displayProducts = user?.role === 'vendor' 
    ? products.filter(p => p.vendorId === user.id)
    : products;

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      storageService.deleteProduct(id);
      refreshProducts();
      addToast('Product deleted');
    }
  };

  const handleEdit = (product: Product) => {
    setCurrentProduct(product);
    setIsEditing(true);
  };

  const handleAddNew = () => {
    setCurrentProduct({
      id: Date.now().toString(),
      name: '',
      price: 0,
      category: 'Clothes',
      image: 'https://images.unsplash.com/photo-1550989460-0adf9ea622e2?auto=format&fit=crop&w=500&q=80',
      description: '',
      stock: 10,
      rating: 5,
      reviews: 0,
      vendorId: user?.id,
      vendorName: user?.storeName || 'Sellify Official'
    });
    setIsEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentProduct.name && currentProduct.price) {
      storageService.saveProduct(currentProduct as Product);
      refreshProducts();
      setIsEditing(false);
      addToast('Product saved successfully');
    }
  };

  if (isEditing) {
    return (
      <div className="p-8 max-w-3xl">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-gray-100 rounded-full"><ChevronRight className="rotate-180" /></button>
          <h1 className="text-2xl font-bold">{currentProduct.id ? 'Edit Product' : 'Add New Product'}</h1>
        </div>
        <form onSubmit={handleSave} className="space-y-6 bg-white dark:bg-dark-card p-8 rounded-xl shadow-sm">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="md:col-span-2">
                <label className="block text-sm font-bold mb-1">Product Name</label>
                <input required type="text" className="w-full p-2 border rounded-lg dark:bg-dark-card dark:border-gray-700" value={currentProduct.name} onChange={e => setCurrentProduct({...currentProduct, name: e.target.value})} />
             </div>
             
             <div>
               <label className="block text-sm font-bold mb-1">Price</label>
               <input required type="number" className="w-full p-2 border rounded-lg dark:bg-dark-card dark:border-gray-700" value={currentProduct.price} onChange={e => setCurrentProduct({...currentProduct, price: Number(e.target.value)})} />
             </div>
             <div>
               <label className="block text-sm font-bold mb-1">Sale Price</label>
               <input type="number" className="w-full p-2 border rounded-lg dark:bg-dark-card dark:border-gray-700" value={currentProduct.salePrice || ''} onChange={e => setCurrentProduct({...currentProduct, salePrice: Number(e.target.value) || undefined})} />
             </div>

             <div>
               <label className="block text-sm font-bold mb-1">Category</label>
               <select className="w-full p-2 border rounded-lg dark:bg-dark-card dark:border-gray-700" value={currentProduct.category} onChange={e => setCurrentProduct({...currentProduct, category: e.target.value})}>
                 {['Clothes', 'Shoes', 'Accessories', 'Electronics', 'Home'].map(c => <option key={c} value={c}>{c}</option>)}
               </select>
             </div>
             <div>
               <label className="block text-sm font-bold mb-1">Stock</label>
               <input type="number" className="w-full p-2 border rounded-lg dark:bg-dark-card dark:border-gray-700" value={currentProduct.stock} onChange={e => setCurrentProduct({...currentProduct, stock: Number(e.target.value)})} />
             </div>

             <div className="md:col-span-2">
               <label className="block text-sm font-bold mb-1">Image URL</label>
               <input required type="url" className="w-full p-2 border rounded-lg dark:bg-dark-card dark:border-gray-700" value={currentProduct.image} onChange={e => setCurrentProduct({...currentProduct, image: e.target.value})} />
               {currentProduct.image && <img src={currentProduct.image} alt="Preview" className="h-32 w-32 object-cover mt-2 rounded-lg border border-gray-200" />}
             </div>

             <div className="md:col-span-2">
               <label className="block text-sm font-bold mb-1">Description</label>
               <textarea required className="w-full p-2 border rounded-lg dark:bg-dark-card dark:border-gray-700" rows={4} value={currentProduct.description} onChange={e => setCurrentProduct({...currentProduct, description: e.target.value})}></textarea>
             </div>
             
             {/* Admin only or Hidden fields */}
             <div className="flex gap-4">
                <label className="flex items-center space-x-2">
                   <input type="checkbox" checked={currentProduct.isNew || false} onChange={e => setCurrentProduct({...currentProduct, isNew: e.target.checked})} />
                   <span>Mark as New Arrival</span>
                </label>
             </div>
           </div>
           
           <div className="flex gap-4 pt-4 border-t dark:border-gray-700">
              <Button type="submit" className="w-full py-3 text-lg">Save Product</Button>
           </div>
        </form>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="text-gray-500">Managing inventory for {user?.role === 'vendor' ? user.storeName : 'Platform'}</p>
        </div>
        <Button onClick={handleAddNew}><Plus size={20} /> Add Product</Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {displayProducts.map(p => (
          <div key={p.id} className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden group flex flex-col">
            <div className="aspect-square relative">
              <img src={p.image} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button onClick={() => handleEdit(p)} className="p-2 bg-white text-gray-900 rounded-full hover:bg-gray-100"><Edit size={18} /></button>
                <button onClick={() => handleDelete(p.id)} className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600"><Trash2 size={18} /></button>
              </div>
            </div>
            <div className="p-4 flex-1">
              <p className="text-xs text-gray-400 mb-1">{p.vendorName}</p>
              <h3 className="font-bold truncate">{p.name}</h3>
              <p className="text-sm text-gray-500 mb-2">{p.category}</p>
              <div className="flex justify-between items-center mt-auto">
                <span className="font-bold text-primary-600">Rs. {p.price}</span>
                <span className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">Stock: {p.stock}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ... HomePage update for Hero section
const HomePage = () => {
  const { products } = useContext(AppContext);
  const featured = products.filter(p => p.rating >= 4.5).slice(0, 4);
  const newArrivals = products.filter(p => p.isNew).slice(0, 4);

  return (
    <div>
      {/* Hero */}
      <div className="relative bg-gray-900 text-white py-24 px-4 overflow-hidden">
        <div className="absolute inset-0 opacity-40">
           <img src="https://images.unsplash.com/photo-1557821552-17105176677c?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80" className="w-full h-full object-cover" />
        </div>
        <div className="relative max-w-7xl mx-auto z-10">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-in slide-in-from-bottom-10 fade-in duration-700">Start Your Business <br/><span className="text-primary-500">With Sellify</span></h1>
          <p className="text-xl text-gray-300 mb-8 max-w-lg animate-in slide-in-from-bottom-10 fade-in duration-700 delay-100">The professional marketplace. Shop premium products or rent a store to sell your own items today.</p>
          <div className="flex gap-4 animate-in slide-in-from-bottom-10 fade-in duration-700 delay-200">
            <Link to="/shop">
              <Button className="py-3 px-8 text-lg">Shop Now <ChevronRight size={20} /></Button>
            </Link>
            <Link to="/account?tab=store">
               <Button variant="outline" className="py-3 px-8 text-lg text-white border-white hover:bg-white hover:text-gray-900">Start Selling</Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16">
        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-16">
           {[
             { icon: Store, title: "Rent a Store", desc: "Start selling instantly" },
             { icon: CheckCircle, title: "Quality Guarantee", desc: "Verified vendors" },
             { icon: Phone, title: "24/7 Support", desc: "Professional support" },
             { icon: CreditCard, title: "Secure Payment", desc: "100% Secure payment" }
           ].map((f, i) => (
             <div key={i} className="flex items-center gap-4 p-6 bg-gray-50 dark:bg-dark-card rounded-xl border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-all">
               <div className="p-3 bg-white dark:bg-gray-800 rounded-full text-primary-600 shadow-sm">
                 <f.icon size={24} />
               </div>
               <div>
                 <h3 className="font-bold">{f.title}</h3>
                 <p className="text-xs text-gray-500">{f.desc}</p>
               </div>
             </div>
           ))}
        </div>

        {/* Featured Products */}
        <div className="mb-16">
          <div className="flex justify-between items-end mb-8">
            <h2 className="text-3xl font-bold">Featured Products</h2>
            <Link to="/shop" className="text-primary-600 hover:underline flex items-center">View All <ChevronRight size={16} /></Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>

        {/* Banner */}
        <div className="bg-primary-600 rounded-2xl overflow-hidden relative mb-16 text-white p-12 flex items-center">
           <div className="relative z-10 max-w-lg">
             <span className="bg-white/20 text-white px-3 py-1 rounded-full text-xs font-bold mb-4 inline-block">LIMITED OFFER</span>
             <h2 className="text-4xl font-bold mb-4">Smart Watch Series 7</h2>
             <p className="mb-6 text-primary-100">Experience the future on your wrist. Advanced health monitoring, always-on retina display, and faster charging.</p>
             <Link to="/shop?category=Accessories"><Button variant="secondary" className="bg-white text-primary-600 hover:bg-gray-100 border-none">Buy Now</Button></Link>
           </div>
           <img src="https://images.unsplash.com/photo-1579586337278-3befd40fd17a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" className="absolute right-0 top-0 h-full w-1/2 object-cover opacity-20 md:opacity-100 md:mask-linear" />
        </div>

        {/* New Arrivals */}
        <div>
          <div className="flex justify-between items-end mb-8">
            <h2 className="text-3xl font-bold">New Arrivals</h2>
            <Link to="/shop" className="text-primary-600 hover:underline flex items-center">View All <ChevronRight size={16} /></Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </div>
    </div>
  );
};

// ... Main Layout update footer
const MainLayout: React.FC<{children: React.ReactNode}> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-dark-bg text-gray-900 dark:text-gray-100 transition-colors duration-300">
      <Navbar />
      <main className="flex-grow">
        {children}
      </main>
      <footer className="bg-gray-100 dark:bg-dark-card border-t border-gray-200 dark:border-gray-800 py-12">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="mb-4">
              <SellifyLogo />
            </div>
            <p className="text-gray-500 text-sm">Professional marketplace for buying and selling premium goods. Join thousands of satisfied customers and vendors today.</p>
          </div>
          <div>
            <h4 className="font-bold mb-4">Shop</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link to="/shop">All Products</Link></li>
              <li><Link to="/shop?category=Clothes">Clothes</Link></li>
              <li><Link to="/shop?category=Shoes">Shoes</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Business</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link to="/account?tab=store">Sell on Sellify</Link></li>
              <li><Link to="/account?tab=store">Vendor Dashboard</Link></li>
              <li><Link to="/contact">Business Support</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Connect</h4>
            <div className="flex space-x-4">
              <Facebook size={20} className="text-gray-400 hover:text-blue-600 cursor-pointer" />
              <Instagram size={20} className="text-gray-400 hover:text-pink-600 cursor-pointer" />
              <Twitter size={20} className="text-gray-400 hover:text-blue-400 cursor-pointer" />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

// ... App Router Update to include new routes
export default function App() {
  const [cart, setCart] = useState<CartItem[]>(storageService.getCart());
  const [wishlist, setWishlist] = useState<string[]>(storageService.getWishlist());
  const [user, setUser] = useState<User | null>(storageService.getCurrentUser());
  const [theme, setTheme] = useState<'light' | 'dark'>(storageService.getTheme());
  const [products, setProducts] = useState<Product[]>(storageService.getProducts());
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    document.documentElement.className = theme;
  }, [theme]);

  const contextValue = {
    cart,
    addToCart: (product: Product, quantity = 1, size = 'M', color = 'Default') => {
      const newCart = [...cart];
      const existing = newCart.find(i => i.id === product.id && i.selectedSize === size);
      if (existing) {
        existing.quantity += quantity;
      } else {
        newCart.push({ ...product, quantity, selectedSize: size, selectedColor: color });
      }
      setCart(newCart);
      storageService.saveCart(newCart);
    },
    removeFromCart: (id: string) => {
      const newCart = cart.filter(i => i.id !== id);
      setCart(newCart);
      storageService.saveCart(newCart);
    },
    updateQuantity: (id: string, delta: number) => {
      const newCart = cart.map(item => {
        if (item.id === id) {
          return { ...item, quantity: Math.max(1, item.quantity + delta) };
        }
        return item;
      });
      setCart(newCart);
      storageService.saveCart(newCart);
    },
    clearCart: () => {
      setCart([]);
      storageService.saveCart([]);
    },
    wishlist,
    toggleWishlist: (id: string) => {
      const newWishlist = storageService.toggleWishlist(id);
      setWishlist(newWishlist);
    },
    user,
    login: (u: User) => {
      setUser(u);
      storageService.loginUser(u);
    },
    updateUser: (u: User) => {
      setUser(u);
      storageService.updateUserProfile(u);
    },
    logout: () => {
      setUser(null);
      storageService.logout();
    },
    theme,
    toggleTheme: () => {
      const newTheme = theme === 'light' ? 'dark' : 'light';
      setTheme(newTheme);
      storageService.setTheme(newTheme);
    },
    searchQuery,
    setSearchQuery,
    products,
    refreshProducts: () => setProducts(storageService.getProducts())
  };

  return (
    <ToastProvider>
      <AppContext.Provider value={contextValue}>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<MainLayout><HomePage /></MainLayout>} />
            <Route path="/shop" element={<MainLayout><ShopPage /></MainLayout>} />
            <Route path="/product/:id" element={<MainLayout><ProductDetails /></MainLayout>} />
            <Route path="/cart" element={<MainLayout><CartPage /></MainLayout>} />
            <Route path="/checkout" element={<MainLayout><CheckoutPage /></MainLayout>} />
            <Route path="/success/:id" element={<MainLayout><SuccessPage /></MainLayout>} />
            <Route path="/track-order" element={<MainLayout><TrackOrderPage /></MainLayout>} />
            <Route path="/order/:id" element={<MainLayout><OrderDetailsPage /></MainLayout>} />
            <Route path="/contact" element={<MainLayout><div className="p-20 text-center text-2xl">Contact Page Placeholder</div></MainLayout>} />
            <Route path="/share-link" element={<MainLayout><ShareLinkPage /></MainLayout>} />
            
            {/* Customer & Vendor Routes */}
            <Route path="/account" element={<MainLayout><CustomerDashboard /></MainLayout>} />
            
            {/* Auth */}
            <Route path="/login" element={
              <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-bg">
                <div className="bg-white dark:bg-dark-card p-8 rounded-xl shadow-lg w-full max-w-md">
                  <div className="text-center mb-8">
                     <div className="flex justify-center mb-4">
                        <SellifyLogo className="text-3xl" />
                     </div>
                     <h2 className="text-2xl font-bold">Welcome Back</h2>
                     <p className="text-gray-500">Sign in to access your account</p>
                  </div>
                  
                  <div className="space-y-4">
                    <Button className="w-full py-3" onClick={() => {
                      contextValue.login({ id: 'u1', name: 'Admin User', email: 'admin@sellify.com', role: 'admin', phone: '03001234567', city: 'Islamabad', storeName: 'Sellify Official' });
                      window.location.hash = '#/admin';
                    }}>Login as Admin (Demo)</Button>
                    
                    <div className="relative">
                       <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200 dark:border-gray-700"></div></div>
                       <div className="relative flex justify-center text-sm"><span className="px-2 bg-white dark:bg-dark-card text-gray-500">Or continue as</span></div>
                    </div>

                    <Button variant="outline" className="w-full py-3" onClick={() => {
                      contextValue.login({ id: 'u2', name: 'John Doe', email: 'john@example.com', role: 'customer', phone: '03211234567', city: 'Karachi', address: '123 Main St, Clifton' });
                      window.location.hash = '#/account';
                    }}>Login as Customer (Demo)</Button>
                  </div>
                </div>
              </div>
            } />

            {/* Admin Routes */}
            <Route path="/admin" element={ user?.role === 'admin' || user?.role === 'vendor' ? <AdminLayout /> : <Navigate to="/login" /> }>
              <Route index element={<AdminDashboard />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="customers" element={ user?.role === 'admin' ? <AdminCustomers /> : <Navigate to="/admin" /> } />
              <Route path="requests" element={ user?.role === 'admin' ? <AdminStoreRequests /> : <Navigate to="/admin" /> } />
              <Route path="settings" element={ user?.role === 'admin' ? <AdminSettings /> : <Navigate to="/admin" /> } />
            </Route>

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Router>
      </AppContext.Provider>
    </ToastProvider>
  );
}