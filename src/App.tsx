import React, { useState, useEffect, useMemo } from 'react';
import { 
  ChefHat, 
  ShoppingBag, 
  Search, 
  Star, 
  Flame, 
  Leaf, 
  Clock, 
  Plus, 
  Minus, 
  Trash2, 
  Check, 
  MapPin, 
  Phone, 
  User, 
  Bike, 
  Sparkles, 
  TrendingUp, 
  X, 
  Info, 
  Heart,
  ChevronRight,
  ArrowRight,
  Utensils
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { foodItems } from './data';
import { FoodItem, CartItem, OrderDetails, Review } from './types';

export default function App() {
  // Navigation & Category States
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'menu' | 'reviews' | 'about'>('menu');
  
  // Filter States
  const [showVegOnly, setShowVegOnly] = useState<boolean>(false);
  const [showSpicyOnly, setShowSpicyOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'popular' | 'low-to-high' | 'high-to-low'>('popular');

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  
  // Promo / Coupon State
  const [promoCode, setPromoCode] = useState<string>('');
  const [discountApplied, setDiscountApplied] = useState<number>(0); // percentage
  const [promoError, setPromoError] = useState<string>('');
  const [promoSuccess, setPromoSuccess] = useState<string>('');

  // Favorites state (persisted locally)
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('ak_favorites');
    return saved ? JSON.parse(saved) : [];
  });

  // User details for order
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerAddress, setCustomerAddress] = useState<string>('');
  const [orderNotes, setOrderNotes] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'upi'>('cash');

  // Checkout and Active Order State
  const [activeOrder, setActiveOrder] = useState<OrderDetails | null>(null);
  const [orderTimeRemaining, setOrderTimeRemaining] = useState<number>(1200); // 20 minutes in seconds
  const [trackerInterval, setTrackerInterval] = useState<any>(null);

  // Reviews State
  const [reviews, setReviews] = useState<Review[]>([
    {
      id: 'r1',
      name: 'Aditya Kumar',
      rating: 5,
      comment: 'The AK Supreme Cheese Burger is absolute perfection! Super juicy, arrived piping hot, and the brioche bun was soft and sweet. Highly recommended!',
      date: 'July 14, 2026',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=120'
    },
    {
      id: 'r2',
      name: 'Pooja Sharma',
      rating: 5,
      comment: 'Loved the Spicy Paneer Pizza! Perfectly spicy and cheese was premium. Mint mojito was refreshing too. Cleanest packaging ever.',
      date: 'July 12, 2026',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120'
    },
    {
      id: 'r3',
      name: 'Vikram Singh',
      rating: 4,
      comment: 'Very fast delivery! The crinkle cut fries were super crispy even after 20 minutes. Will order again on weekend.',
      date: 'July 10, 2026',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120'
    }
  ]);
  
  // New Review Form State
  const [newReviewName, setNewReviewName] = useState<string>('');
  const [newReviewRating, setNewReviewRating] = useState<number>(5);
  const [newReviewComment, setNewReviewComment] = useState<string>('');
  const [reviewSubmitMessage, setReviewSubmitMessage] = useState<string>('');

  // Save favorites to localStorage
  useEffect(() => {
    localStorage.setItem('ak_favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Order stage simulator
  useEffect(() => {
    let timer: any;
    if (activeOrder && activeOrder.status !== 'delivered') {
      timer = setInterval(() => {
        setOrderTimeRemaining((prev) => {
          if (prev <= 10) {
            // Delivery simulation finished
            setActiveOrder(current => {
              if (current) {
                return { ...current, status: 'delivered' };
              }
              return null;
            });
            clearInterval(timer);
            return 0;
          }

          // Simulate staging updates based on countdown progress
          setActiveOrder(current => {
            if (!current) return null;
            let currentStatus: 'received' | 'preparing' | 'dispatched' | 'delivered' = 'received';
            if (prev > 900) {
              currentStatus = 'received';
            } else if (prev > 450) {
              currentStatus = 'preparing';
            } else if (prev > 30) {
              currentStatus = 'dispatched';
            } else {
              currentStatus = 'delivered';
            }

            if (current.status !== currentStatus) {
              return { ...current, status: currentStatus };
            }
            return current;
          });

          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [activeOrder]);

  // Handle Favorites toggle
  const toggleFavorite = (id: string) => {
    setFavorites((prev) => 
      prev.includes(id) ? prev.filter(favId => favId !== id) : [...prev, id]
    );
  };

  // Filter and sort items list
  const filteredItems = useMemo(() => {
    return foodItems
      .filter((item) => {
        const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              item.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesVeg = !showVegOnly || item.isVegetarian;
        const matchesSpicy = !showSpicyOnly || item.isSpicy;
        return matchesCategory && matchesSearch && matchesVeg && matchesSpicy;
      })
      .sort((a, b) => {
        if (sortBy === 'low-to-high') return a.price - b.price;
        if (sortBy === 'high-to-low') return b.price - a.price;
        return b.rating - a.rating; // default: popular / rating
      });
  }, [selectedCategory, searchQuery, showVegOnly, showSpicyOnly, sortBy]);

  // Cart operations
  const addToCart = (item: FoodItem, customizations = {}) => {
    setCart((prevCart) => {
      // Find if item with exact same customizations already exists
      const existingItemIndex = prevCart.findIndex(
        (cartItem) => 
          cartItem.foodItem.id === item.id && 
          JSON.stringify(cartItem.customizations) === JSON.stringify(customizations)
      );

      if (existingItemIndex > -1) {
        const newCart = [...prevCart];
        newCart[existingItemIndex].quantity += 1;
        return newCart;
      } else {
        return [...prevCart, { foodItem: item, quantity: 1, customizations }];
      }
    });
    // Visual trigger to open cart drawer or prompt
    setIsCartOpen(true);
  };

  const updateQuantity = (index: number, delta: number) => {
    setCart((prevCart) => {
      const newCart = [...prevCart];
      newCart[index].quantity += delta;
      if (newCart[index].quantity <= 0) {
        newCart.splice(index, 1);
      }
      return newCart;
    });
  };

  const removeFromCart = (index: number) => {
    setCart((prevCart) => {
      const newCart = [...prevCart];
      newCart.splice(index, 1);
      return newCart;
    });
  };

  // Calculate pricing
  const subtotal = useMemo(() => {
    return cart.reduce((total, item) => {
      let itemPrice = item.foodItem.price;
      // Add small premium for large size custom
      if (item.customizations?.size === 'Large') itemPrice += 1.50;
      if (item.customizations?.extraCheese) itemPrice += 1.00;
      if (item.customizations?.extraPatty) itemPrice += 2.00;
      return total + (itemPrice * item.quantity);
    }, 0);
  }, [cart]);

  const deliveryFee = subtotal > 15 || subtotal === 0 ? 0 : 2.99;
  const discountAmount = subtotal * (discountApplied / 100);
  const tax = (subtotal - discountAmount) * 0.05; // 5% GST
  const total = subtotal - discountAmount + deliveryFee + tax;

  // Apply promo code
  const applyPromo = () => {
    const code = promoCode.trim().toUpperCase();
    if (code === 'AKFREE') {
      setDiscountApplied(15);
      setPromoSuccess('Promo Code "AKFREE" applied! 15% discount on total cart value!');
      setPromoError('');
    } else if (code === 'FIRSTORDER') {
      setDiscountApplied(20);
      setPromoSuccess('Welcome offer "FIRSTORDER" applied! Enjoy 20% discount!');
      setPromoError('');
    } else if (code === '') {
      setPromoError('Please enter a valid code');
      setPromoSuccess('');
    } else {
      setPromoError('Invalid promo code. Try "AKFREE" (15% off) or "FIRSTORDER" (20% off)');
      setPromoSuccess('');
    }
  };

  // Submit Order
  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!customerName || !customerPhone || !customerAddress) {
      alert('Please fill in your name, phone number, and delivery address to continue.');
      return;
    }

    const newOrder: OrderDetails = {
      id: 'AK-' + Math.floor(1000 + Math.random() * 9000),
      items: [...cart],
      customerInfo: {
        name: customerName,
        phone: customerPhone,
        address: customerAddress,
        notes: orderNotes
      },
      subtotal,
      deliveryFee,
      tax,
      total,
      paymentMethod,
      status: 'received',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setActiveOrder(newOrder);
    setOrderTimeRemaining(1200); // reset 20 mins countdown
    setCart([]); // clear cart
    setPromoCode('');
    setDiscountApplied(0);
    setPromoSuccess('');
    setIsCartOpen(false);
  };

  // Reset active order simulation
  const handleCancelOrder = () => {
    if (confirm('Are you sure you want to cancel your ongoing active order tracking?')) {
      setActiveOrder(null);
    }
  };

  // Add review
  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewName.trim() || !newReviewComment.trim()) {
      setReviewSubmitMessage('Please fill out both Name and Comment to submit your review.');
      return;
    }

    const freshReview: Review = {
      id: 'r_new_' + Date.now(),
      name: newReviewName,
      rating: newReviewRating,
      comment: newReviewComment,
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${newReviewName}`
    };

    setReviews([freshReview, ...reviews]);
    setNewReviewName('');
    setNewReviewComment('');
    setReviewSubmitMessage('Thank you so much! Your wonderful review was submitted successfully.');
    
    // Clear message after 3 seconds
    setTimeout(() => {
      setReviewSubmitMessage('');
    }, 4000);
  };

  // Helper helper to convert minutes/seconds remaining to clean text
  const formatTimeRemaining = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-800 font-sans antialiased">
      {/* Top Banner Promotion Alert */}
      <div className="bg-amber-500 text-neutral-900 font-semibold px-4 py-1.5 text-center text-xs md:text-sm flex justify-center items-center gap-2 select-none shadow-sm z-50 relative">
        <Sparkles className="w-4 h-4 text-neutral-900 animate-pulse" />
        <span>Grand Opening! Use code <strong className="underline decoration-2">AKFREE</strong> for 15% Off or <strong className="underline decoration-2">FIRSTORDER</strong> for 20% Off!</span>
      </div>

      {/* Main Navigation Header */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-neutral-200/80 z-40 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo Brand Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setActiveTab('menu'); setSelectedCategory('all'); }}>
            <div className="w-12 h-12 rounded-2xl bg-amber-500 flex items-center justify-center text-white shadow-md shadow-amber-500/20 transform hover:rotate-6 transition-transform">
              <ChefHat className="w-7 h-7 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black tracking-tight text-neutral-900 flex items-center gap-1.5">
                AK <span className="text-amber-500">Fast Food</span>
              </h1>
              <p className="text-[11px] text-neutral-500 font-medium tracking-wider uppercase -mt-1">
                Deliciously Fresh • Hot Corner
              </p>
            </div>
          </div>

          {/* Nav Tabs Desktop */}
          <nav className="hidden md:flex items-center gap-1.5 bg-neutral-100/80 p-1.5 rounded-full border border-neutral-200/50">
            <button 
              id="tab-btn-menu"
              onClick={() => setActiveTab('menu')}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                activeTab === 'menu' 
                  ? 'bg-white text-amber-600 shadow-sm' 
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Our Menu
            </button>
            <button 
              id="tab-btn-reviews"
              onClick={() => setActiveTab('reviews')}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                activeTab === 'reviews' 
                  ? 'bg-white text-amber-600 shadow-sm' 
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Reviews & Stories
            </button>
            <button 
              id="tab-btn-about"
              onClick={() => setActiveTab('about')}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                activeTab === 'about' 
                  ? 'bg-white text-amber-600 shadow-sm' 
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              About AK
            </button>
          </nav>

          {/* Quick Actions Bar */}
          <div className="flex items-center gap-3">
            {/* Store Status Clock Indicator */}
            <div className="hidden lg:flex items-center gap-2.5 bg-neutral-50 px-3.5 py-1.5 rounded-xl border border-neutral-200">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <div className="text-left">
                <p className="text-[10px] text-neutral-400 uppercase font-bold tracking-wider -mb-0.5">Kitchen is Open</p>
                <p className="text-xs font-semibold text-neutral-700">Fast 20-Min Delivery</p>
              </div>
            </div>

            {/* Cart Trigger Badge Button */}
            <button
              id="cart-trigger-btn"
              onClick={() => setIsCartOpen(true)}
              className="relative p-3 bg-amber-50 hover:bg-amber-100 text-amber-700 hover:text-amber-800 border border-amber-200/50 rounded-2xl transition-all duration-200 flex items-center justify-center"
            >
              <ShoppingBag className="w-6 h-6 stroke-[2]" />
              {cart.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-rose-500 text-white font-bold text-xs flex items-center justify-center border-2 border-white shadow-md shadow-rose-500/20">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Nav for Mobile Devices */}
      <div className="md:hidden flex justify-around bg-white border-b border-neutral-200 py-3 text-sm font-bold shadow-xs">
        <button 
          onClick={() => setActiveTab('menu')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'menu' ? 'text-amber-600 bg-amber-50' : 'text-neutral-600'}`}
        >
          <Utensils className="w-4 h-4" /> Menu
        </button>
        <button 
          onClick={() => setActiveTab('reviews')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'reviews' ? 'text-amber-600 bg-amber-50' : 'text-neutral-600'}`}
        >
          <Star className="w-4 h-4" /> Reviews
        </button>
        <button 
          onClick={() => setActiveTab('about')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'about' ? 'text-amber-600 bg-amber-50' : 'text-neutral-600'}`}
        >
          <Info className="w-4 h-4" /> About Us
        </button>
      </div>

      {/* ACTIVE TRACKING HEADER - IF ORDER PLACED */}
      {activeOrder && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-white p-6 rounded-3xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 opacity-10">
              <Bike className="w-64 h-64" />
            </div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-2.5 mb-2">
                <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                  Order ID: {activeOrder.id}
                </span>
                <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                <span className="text-xs font-semibold text-amber-100">Live Delivery Tracker</span>
              </div>
              <h2 className="text-xl md:text-3xl font-black tracking-tight">
                Your Delicious Food is {
                  activeOrder.status === 'received' ? 'Received & Approved' :
                  activeOrder.status === 'preparing' ? 'Sizzling in the Oven' :
                  activeOrder.status === 'dispatched' ? 'On its way to you!' :
                  'Delivered!'
                }
              </h2>
              <p className="text-sm text-amber-100 mt-1 font-medium">
                {activeOrder.status === 'delivered' 
                  ? 'Hope you enjoy your fresh meal! Leave a review below!' 
                  : `Estimated hot delivery in: ${formatTimeRemaining(orderTimeRemaining)}`
                }
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center relative z-10 shrink-0">
              {/* Stepper tracker */}
              <div className="flex items-center bg-white/10 p-3 rounded-2xl backdrop-blur-xs gap-3">
                <div className="flex items-center gap-1.5">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    activeOrder.status !== 'received' ? 'bg-amber-400 text-amber-950' : 'bg-white text-amber-800'
                  }`}>
                    {activeOrder.status !== 'received' ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : '1'}
                  </div>
                  <span className="text-xs font-bold">Received</span>
                </div>
                <div className="w-4 h-0.5 bg-white/30" />
                <div className="flex items-center gap-1.5">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    ['preparing', 'dispatched', 'delivered'].includes(activeOrder.status)
                      ? (activeOrder.status !== 'preparing' ? 'bg-amber-400 text-amber-950' : 'bg-white text-amber-800 animate-pulse')
                      : 'bg-white/20 text-amber-100'
                  }`}>
                    {['dispatched', 'delivered'].includes(activeOrder.status) ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : '2'}
                  </div>
                  <span className="text-xs font-bold">Kitchen</span>
                </div>
                <div className="w-4 h-0.5 bg-white/30" />
                <div className="flex items-center gap-1.5">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    ['dispatched', 'delivered'].includes(activeOrder.status)
                      ? (activeOrder.status !== 'dispatched' ? 'bg-amber-400 text-amber-950' : 'bg-white text-amber-800 animate-pulse')
                      : 'bg-white/20 text-amber-100'
                  }`}>
                    {activeOrder.status === 'delivered' ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : '3'}
                  </div>
                  <span className="text-xs font-bold">Transit</span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2">
                <button
                  onClick={handleCancelOrder}
                  className="bg-red-500/80 hover:bg-red-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl border border-red-400/20 transition-all duration-150 flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
                {activeOrder.status === 'delivered' && (
                  <button
                    onClick={() => setActiveOrder(null)}
                    className="bg-white text-amber-800 hover:bg-neutral-50 font-bold text-xs px-4 py-2.5 rounded-xl transition-all duration-150"
                  >
                    New Order
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MAIN VIEW CONTENT CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* TAB 1: FOOD MENU & CATALOG */}
        {activeTab === 'menu' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Catalog list section (Left Column) */}
            <div className="lg:col-span-8 space-y-8">
              
              {/* Premium Promo Hero Banner Card */}
              <div className="bg-neutral-900 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-xl shadow-neutral-950/20">
                <div className="absolute right-0 top-0 translate-x-12 -translate-y-8 opacity-20 transform rotate-12 pointer-events-none">
                  <ChefHat className="w-72 h-72 text-amber-500" />
                </div>
                
                <div className="relative z-10 max-w-lg space-y-4">
                  <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-500/30 text-amber-400 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                    <TrendingUp className="w-3.5 h-3.5" /> Fast Food, Hand-Crafted
                  </div>
                  <h3 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
                    Satisfy Your Hunger Instant & Hot!
                  </h3>
                  <p className="text-sm md:text-base text-neutral-300">
                    Sizzle up your day with our signature flame-grilled cheese burgers, crispy peri-peri fires, artisan sourdough pizzas and rich thick shakes.
                  </p>
                  <div className="pt-2 flex flex-wrap gap-4">
                    <div className="bg-neutral-800/80 border border-neutral-700/50 px-4 py-2 rounded-2xl flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-semibold text-neutral-200">15-20 Min Deliver</span>
                    </div>
                    <div className="bg-neutral-800/80 border border-neutral-700/50 px-4 py-2 rounded-2xl flex items-center gap-2.5">
                      <Bike className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-semibold text-neutral-200">Free over $15</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sticky category search + filters board */}
              <div className="bg-white p-5 rounded-3xl border border-neutral-200/80 shadow-sm space-y-4">
                
                {/* Search & Category Header */}
                <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
                  
                  {/* Search Bar Input */}
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400 pointer-events-none" />
                    <input
                      id="food-search-input"
                      type="text"
                      placeholder="Search juicy burgers, cheese pizzas, peri fries..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-neutral-50 hover:bg-neutral-100/50 focus:bg-white border border-neutral-200 focus:border-amber-500 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-medium outline-none transition-all duration-150"
                    />
                    {searchQuery && (
                      <button 
                        onClick={() => setSearchQuery('')}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-200/50 rounded-full transition-all"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Sorter Dropdown */}
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Sort:</span>
                    <select
                      id="food-sort-select"
                      value={sortBy}
                      onChange={(e: any) => setSortBy(e.target.value)}
                      className="bg-neutral-50 hover:bg-neutral-100/50 border border-neutral-200 focus:border-amber-500 rounded-xl px-3 py-2 text-xs font-bold outline-none transition-all"
                    >
                      <option value="popular">Popularity & Rating</option>
                      <option value="low-to-high">Price: Low to High</option>
                      <option value="high-to-low">Price: High to Low</option>
                    </select>
                  </div>
                </div>

                {/* Categories Horizonal Slider */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                  {[
                    { id: 'all', label: 'All Items' },
                    { id: 'burgers', label: '🍔 Burgers' },
                    { id: 'pizzas', label: '🍕 Pizzas' },
                    { id: 'sides', label: '🍟 Sides' },
                    { id: 'beverages', label: '🥤 Shakes & Drinks' },
                    { id: 'desserts', label: '🍰 Desserts' },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all duration-200 ${
                        selectedCategory === cat.id
                          ? 'bg-amber-500 text-white shadow-md shadow-amber-500/15'
                          : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100 border border-neutral-200/50'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Vegetarian / Spicy Toggles */}
                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-neutral-100">
                  <button
                    onClick={() => setShowVegOnly(!showVegOnly)}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                      showVegOnly 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 shadow-xs' 
                        : 'bg-white text-neutral-600 border-neutral-200/60 hover:bg-neutral-50'
                    }`}
                  >
                    <Leaf className="w-4 h-4 text-emerald-500 fill-emerald-500/20" />
                    <span>Pure Veg Only</span>
                  </button>

                  <button
                    onClick={() => setShowSpicyOnly(!showSpicyOnly)}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                      showSpicyOnly 
                        ? 'bg-rose-50 text-rose-700 border-rose-200/80 shadow-xs' 
                        : 'bg-white text-neutral-600 border-neutral-200/60 hover:bg-neutral-50'
                    }`}
                  >
                    <Flame className="w-4 h-4 text-rose-500 fill-rose-500/20" />
                    <span>Spicy Feast</span>
                  </button>

                  {(showVegOnly || showSpicyOnly || searchQuery !== '') && (
                    <button
                      onClick={() => {
                        setShowVegOnly(false);
                        setShowSpicyOnly(false);
                        setSearchQuery('');
                        setSelectedCategory('all');
                      }}
                      className="text-xs font-extrabold text-rose-500 hover:text-rose-600 hover:underline underline-offset-4 ml-auto flex items-center gap-1"
                    >
                      Reset All Filters
                    </button>
                  )}
                </div>
              </div>

              {/* Dynamic products list grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <AnimatePresence mode="popLayout">
                  {filteredItems.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="group bg-white rounded-3xl border border-neutral-200/80 hover:border-amber-300/60 shadow-xs hover:shadow-lg hover:shadow-amber-950/5 overflow-hidden flex flex-col justify-between h-full group"
                    >
                      {/* Product Image Frame */}
                      <div className="relative aspect-[16/10] overflow-hidden bg-neutral-100">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        
                        {/* Rating overlay badge */}
                        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-xl shadow-xs flex items-center gap-1 font-bold text-xs text-neutral-800">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          <span>{item.rating}</span>
                        </div>

                        {/* Top badges bar */}
                        <div className="absolute top-3 right-3 flex flex-col gap-1.5 items-end">
                          {/* Favorite button */}
                          <button
                            onClick={(e) => { e.stopPropagation(); toggleFavorite(item.id); }}
                            className="p-2 rounded-xl bg-white/90 backdrop-blur-md text-neutral-500 hover:text-rose-500 transition-colors shadow-xs"
                          >
                            <Heart className={`w-4 h-4 ${favorites.includes(item.id) ? 'text-rose-500 fill-rose-500' : ''}`} />
                          </button>
                        </div>

                        {/* Category & Tag indicators bottom overlays */}
                        <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
                          {item.isBestSeller && (
                            <span className="bg-amber-500 text-white text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg shadow-sm">
                              Best Seller
                            </span>
                          )}
                          {item.isVegetarian && (
                            <span className="bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg shadow-sm flex items-center gap-1">
                              <Leaf className="w-2.5 h-2.5" /> Veg
                            </span>
                          )}
                          {item.isSpicy && (
                            <span className="bg-rose-600 text-white text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg shadow-sm flex items-center gap-1 animate-pulse">
                              <Flame className="w-2.5 h-2.5" /> Spicy
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Info & Content body */}
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div className="space-y-2">
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="font-extrabold text-neutral-900 group-hover:text-amber-600 transition-colors text-lg leading-snug">
                              {item.name}
                            </h4>
                            <span className="text-xl font-black text-neutral-900 shrink-0">
                              ${item.price.toFixed(2)}
                            </span>
                          </div>
                          
                          <p className="text-xs text-neutral-500 leading-relaxed line-clamp-2">
                            {item.description}
                          </p>
                        </div>

                        {/* Prep and Add Action row */}
                        <div className="mt-5 pt-4 border-t border-neutral-100 flex items-center justify-between">
                          <div className="flex items-center gap-3 text-neutral-400 text-xs font-semibold">
                            <span className="flex items-center gap-1 text-neutral-500">
                              <Clock className="w-3.5 h-3.5 text-neutral-400" />
                              {item.prepTime}
                            </span>
                            <span className="w-1.5 h-1.5 rounded-full bg-neutral-200" />
                            <span className="text-neutral-500">{item.calories} kCal</span>
                          </div>

                          <button
                            onClick={() => addToCart(item)}
                            className="bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs px-4 py-2.5 rounded-2xl flex items-center gap-1.5 shadow-sm hover:shadow-md transition-all active:scale-95"
                          >
                            <Plus className="w-4 h-4 stroke-[3]" /> Add to Cart
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {/* Empty product catalog fallback */}
                {filteredItems.length === 0 && (
                  <div className="col-span-full bg-white p-12 text-center rounded-3xl border border-neutral-200/80 space-y-4">
                    <div className="w-16 h-16 rounded-2xl bg-amber-50 mx-auto flex items-center justify-center text-amber-500">
                      <Search className="w-8 h-8" />
                    </div>
                    <h5 className="text-lg font-bold text-neutral-900">No Food Items Match Your Search</h5>
                    <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                      Try resetting your dietary toggle, looking for simpler keywords, or looking into our delicious milkshake category.
                    </p>
                    <button
                      onClick={() => {
                        setShowVegOnly(false);
                        setShowSpicyOnly(false);
                        setSearchQuery('');
                        setSelectedCategory('all');
                      }}
                      className="bg-amber-500 text-white font-extrabold text-xs px-5 py-2.5 rounded-2xl"
                    >
                      Reset Catalog Filter
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Cart checkout section (Right Column) */}
            <div className="lg:col-span-4 sticky top-28 space-y-6">
              
              {/* Order checkout form panel */}
              <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-md p-6 overflow-hidden">
                <div className="flex justify-between items-center pb-4 border-b border-neutral-100">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-amber-600" />
                    <h3 className="text-lg font-extrabold text-neutral-900">Your Fresh Order</h3>
                  </div>
                  <span className="bg-amber-50 text-amber-700 text-xs font-extrabold px-2.5 py-1 rounded-lg">
                    {cart.reduce((sum, item) => sum + item.quantity, 0)} items
                  </span>
                </div>

                {/* Cart list elements */}
                <div className="mt-4 max-h-80 overflow-y-auto space-y-4 pr-1 scrollbar-thin">
                  <AnimatePresence initial={false}>
                    {cart.map((cartItem, idx) => {
                      // Custom premium pricing calculations if any customizations
                      let itemPrice = cartItem.foodItem.price;
                      if (cartItem.customizations?.size === 'Large') itemPrice += 1.50;
                      if (cartItem.customizations?.extraCheese) itemPrice += 1.00;
                      if (cartItem.customizations?.extraPatty) itemPrice += 2.00;

                      return (
                        <motion.div
                          key={`${cartItem.foodItem.id}-${idx}`}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="flex gap-3 py-3 border-b border-neutral-50 last:border-0"
                        >
                          <img
                            src={cartItem.foodItem.image}
                            alt={cartItem.foodItem.name}
                            className="w-14 h-14 object-cover rounded-xl shrink-0"
                          />
                          <div className="flex-1 space-y-1">
                            <div className="flex justify-between items-start gap-1">
                              <h5 className="font-bold text-neutral-900 text-xs leading-snug line-clamp-2">
                                {cartItem.foodItem.name}
                              </h5>
                              <span className="font-extrabold text-neutral-900 text-xs shrink-0">
                                ${(itemPrice * cartItem.quantity).toFixed(2)}
                              </span>
                            </div>

                            {/* Customization Details toggle and control inside item */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1 text-[10px] text-neutral-400 font-bold">
                                <span>Size:</span>
                                <button
                                  onClick={() => {
                                    setCart(prev => {
                                      const next = [...prev];
                                      next[idx].customizations = {
                                        ...next[idx].customizations,
                                        size: next[idx].customizations?.size === 'Large' ? 'Regular' : 'Large'
                                      };
                                      return next;
                                    });
                                  }}
                                  className={`px-1.5 py-0.5 rounded ${
                                    cartItem.customizations?.size === 'Large' 
                                      ? 'bg-amber-100 text-amber-700' 
                                      : 'bg-neutral-100 text-neutral-600'
                                  }`}
                                >
                                  {cartItem.customizations?.size || 'Regular'}
                                </button>
                              </div>

                              {/* Simple Quantity Stepper controls */}
                              <div className="flex items-center gap-2 bg-neutral-100 px-2 py-1 rounded-xl">
                                <button
                                  onClick={() => updateQuantity(idx, -1)}
                                  className="p-0.5 hover:bg-neutral-200 text-neutral-600 rounded-md transition-colors"
                                >
                                  <Minus className="w-3 h-3 stroke-[3]" />
                                </button>
                                <span className="text-xs font-black text-neutral-800 leading-none">
                                  {cartItem.quantity}
                                </span>
                                <button
                                  onClick={() => updateQuantity(idx, 1)}
                                  className="p-0.5 hover:bg-neutral-200 text-neutral-600 rounded-md transition-colors"
                                >
                                  <Plus className="w-3 h-3 stroke-[3]" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>

                  {/* Empty state fallback */}
                  {cart.length === 0 && (
                    <div className="py-8 text-center space-y-3">
                      <div className="w-12 h-12 rounded-full bg-neutral-50 mx-auto flex items-center justify-center text-neutral-400">
                        <ShoppingBag className="w-6 h-6" />
                      </div>
                      <p className="text-xs text-neutral-500 font-medium">Your cart is feeling a bit empty.</p>
                      <p className="text-[10px] text-neutral-400">Add food items above or tap this quick recommendation:</p>
                      <button
                        onClick={() => addToCart(foodItems[0])}
                        className="bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold text-xs px-3.5 py-1.5 rounded-xl transition-all border border-amber-200/50"
                      >
                        + Add AK Supreme Burger
                      </button>
                    </div>
                  )}
                </div>

                {cart.length > 0 && (
                  <>
                    <div className="mt-6 pt-5 border-t border-neutral-100 space-y-4">
                    {/* Promo Code Fields */}
                    <div className="space-y-1.5">
                      <div className="flex gap-2">
                        <input
                          id="promo-code-input"
                          type="text"
                          placeholder="PROMO CODE (e.g. AKFREE)"
                          value={promoCode}
                          onChange={(e) => setPromoCode(e.target.value)}
                          className="flex-1 bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-extrabold tracking-wider outline-none focus:border-amber-500 uppercase"
                        />
                        <button
                          onClick={applyPromo}
                          className="bg-neutral-800 hover:bg-neutral-900 text-white font-extrabold text-xs px-4 py-2 rounded-xl"
                        >
                          Apply
                        </button>
                      </div>
                      {promoError && <p className="text-[10px] text-rose-500 font-semibold">{promoError}</p>}
                      {promoSuccess && <p className="text-[10px] text-emerald-600 font-semibold">{promoSuccess}</p>}
                    </div>

                    {/* Cost Breakdown lines */}
                    <div className="space-y-2 text-xs font-semibold text-neutral-600">
                      <div className="flex justify-between">
                        <span>Cart Subtotal</span>
                        <span className="text-neutral-900">${subtotal.toFixed(2)}</span>
                      </div>
                      {discountApplied > 0 && (
                        <div className="flex justify-between text-emerald-600">
                          <span>Promo Discount ({discountApplied}%)</span>
                          <span>-${discountAmount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Hot Delivery Service</span>
                        {deliveryFee === 0 ? (
                          <span className="text-emerald-600 font-bold flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> FREE
                          </span>
                        ) : (
                          <span className="text-neutral-900">${deliveryFee.toFixed(2)}</span>
                        )}
                      </div>
                      <div className="flex justify-between">
                        <span>GST Tax & Packaging (5%)</span>
                        <span className="text-neutral-900">${tax.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-base font-black text-neutral-900 pt-3 border-t border-neutral-100">
                        <span>Total Bill Amount</span>
                        <span className="text-amber-600">${total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                    {/* PLACE ORDER SECURE DELIVERY FORM */}
                    <form onSubmit={handlePlaceOrder} className="mt-6 pt-5 border-t border-neutral-100 space-y-4">
                      <h4 className="text-xs font-extrabold text-neutral-900 uppercase tracking-widest flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-amber-500" /> Delivery Address & Info
                      </h4>
                      
                      <div className="space-y-3">
                        {/* Delivery Name */}
                        <div className="relative">
                          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                          <input
                            id="order-name-input"
                            type="text"
                            required
                            placeholder="Your Name"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            className="w-full bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-amber-500 rounded-xl pl-10 pr-3 py-2.5 text-xs font-medium outline-none transition-all"
                          />
                        </div>

                        {/* Delivery Phone */}
                        <div className="relative">
                          <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                          <input
                            id="order-phone-input"
                            type="tel"
                            required
                            placeholder="Phone Number"
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            className="w-full bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-amber-500 rounded-xl pl-10 pr-3 py-2.5 text-xs font-medium outline-none transition-all"
                          />
                        </div>

                        {/* Delivery Address */}
                        <div className="relative">
                          <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-400" />
                          <textarea
                            id="order-address-input"
                            required
                            rows={2}
                            placeholder="Full Delivery Address (Street, House/Flat No., Landmark)"
                            value={customerAddress}
                            onChange={(e) => setCustomerAddress(e.target.value)}
                            className="w-full bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-amber-500 rounded-xl pl-10 pr-3 py-2.5 text-xs font-medium outline-none transition-all resize-none"
                          />
                        </div>

                        {/* Order Notes optional */}
                        <input
                          id="order-notes-input"
                          type="text"
                          placeholder="Optional: Call upon arrival, no onions, etc."
                          value={orderNotes}
                          onChange={(e) => setOrderNotes(e.target.value)}
                          className="w-full bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-amber-500 rounded-xl px-3.5 py-2 text-xs font-medium outline-none transition-all"
                        />
                      </div>

                      {/* Payment Mode Selector */}
                      <div className="space-y-1.5 pt-1">
                        <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">Select Payment Method</label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: 'cash', label: '💴 Cash/COD' },
                            { id: 'upi', label: '📱 UPI App' },
                            { id: 'card', label: '💳 Visa/Card' },
                          ].map((pm) => (
                            <button
                              key={pm.id}
                              type="button"
                              onClick={() => setPaymentMethod(pm.id as any)}
                              className={`py-2 rounded-xl text-[10px] font-bold text-center border transition-all ${
                                paymentMethod === pm.id
                                  ? 'bg-amber-500 border-amber-500 text-white shadow-xs'
                                  : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50'
                              }`}
                            >
                              {pm.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* PLACE ORDER TRIGGER BUTTON */}
                      <button
                        id="submit-order-btn"
                        type="submit"
                        className="w-full mt-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-black py-3.5 rounded-2xl flex items-center justify-center gap-2 shadow-md shadow-amber-500/15 cursor-pointer transform transition hover:-translate-y-0.5 active:translate-y-0 text-sm"
                      >
                        <Bike className="w-5 h-5 animate-bounce" /> Place Delivery Order (${total.toFixed(2)})
                      </button>
                    </form>
                  </>
                )}
                </div>

              {/* Promo code helpful assistant guide card */}
              <div className="bg-amber-50/60 p-5 rounded-3xl border border-amber-200/40 text-xs space-y-2 text-amber-800">
                <h5 className="font-extrabold flex items-center gap-1.5 text-amber-900">
                  <Info className="w-4 h-4" /> Freshness Guarantee
                </h5>
                <p className="leading-relaxed font-medium">
                  At AK Fast Food Corner, we guarantee that your food is prepared from scratch immediately after order approval, packaged inside specialized thermal bags, and dispatched to you.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: LIVE REVIEWS BOARD */}
        {activeTab === 'reviews' && (
          <div className="max-w-4xl mx-auto space-y-12">
            
            {/* Reviews Introduction Header */}
            <div className="text-center space-y-3">
              <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                Our Fan Love
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-neutral-900">
                What Food Lovers Say About Us
              </h2>
              <p className="text-sm text-neutral-500 max-w-lg mx-auto">
                We are extremely proud of the 4.8/5.0 aggregate customer rating on our juicy burgers and crispy crinkle-cut peri fires. Read or share your love below!
              </p>
            </div>

            {/* Grid for writing a review + list */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Create feedback form */}
              <div className="md:col-span-5 bg-white p-6 rounded-3xl border border-neutral-200/80 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-neutral-100">
                  <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                  <h3 className="font-extrabold text-neutral-900">Write Your Review</h3>
                </div>

                <form onSubmit={handleAddReview} className="space-y-4">
                  {reviewSubmitMessage && (
                    <div className="p-3 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-100">
                      {reviewSubmitMessage}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">Your Full Name</label>
                    <input
                      id="review-name-input"
                      type="text"
                      required
                      placeholder="e.g. Rahul Verma"
                      value={newReviewName}
                      onChange={(e) => setNewReviewName(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-200 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs font-medium outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">Select Rating Star</label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewReviewRating(star)}
                          className="p-1 hover:scale-110 transition-transform"
                        >
                          <Star 
                            className={`w-6 h-6 ${
                              star <= newReviewRating 
                                ? 'text-amber-500 fill-amber-500' 
                                : 'text-neutral-200'
                            }`} 
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">Share Your Delicious Story</label>
                    <textarea
                      id="review-comment-textarea"
                      required
                      rows={4}
                      placeholder="How was the taste, crunch, spice level, or hot delivery packaging?"
                      value={newReviewComment}
                      onChange={(e) => setNewReviewComment(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-200 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs font-medium outline-none resize-none"
                    />
                  </div>

                  <button
                    id="submit-review-btn"
                    type="submit"
                    className="w-full bg-amber-500 hover:bg-amber-600 text-white font-black py-3 rounded-xl text-xs flex items-center justify-center gap-1 shadow-sm transition-all active:scale-95 cursor-pointer"
                  >
                    Post Review Now <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>

              {/* Right Column: List reviews */}
              <div className="md:col-span-7 space-y-4">
                <h4 className="text-xs font-black text-neutral-400 uppercase tracking-widest pb-1 border-b border-neutral-200/60">
                  Recent Experience Reports ({reviews.length})
                </h4>

                <div className="space-y-4">
                  <AnimatePresence initial={false}>
                    {reviews.map((rev) => (
                      <motion.div
                        key={rev.id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white p-5 rounded-3xl border border-neutral-200/80 shadow-xs space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            {rev.avatar ? (
                              <img
                                src={rev.avatar}
                                alt={rev.name}
                                className="w-10 h-10 rounded-full border border-neutral-200 object-cover bg-neutral-50"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-bold text-sm">
                                {rev.name.charAt(0)}
                              </div>
                            )}
                            <div>
                              <h5 className="text-xs font-black text-neutral-900">{rev.name}</h5>
                              <p className="text-[10px] text-neutral-400 font-bold">{rev.date}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star 
                                key={i} 
                                className={`w-3.5 h-3.5 ${
                                  i < rev.rating ? 'text-amber-500 fill-amber-500' : 'text-neutral-200'
                                }`} 
                              />
                            ))}
                          </div>
                        </div>

                        <p className="text-xs text-neutral-600 leading-relaxed italic">
                          "{rev.comment}"
                        </p>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ABOUT US SECTION */}
        {activeTab === 'about' && (
          <div className="max-w-3xl mx-auto space-y-8 bg-white p-8 md:p-12 rounded-3xl border border-neutral-200/80 shadow-xs">
            
            {/* Header intro */}
            <div className="text-center space-y-3 pb-6 border-b border-neutral-100">
              <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-2xl mx-auto flex items-center justify-center">
                <ChefHat className="w-9 h-9" />
              </div>
              <h2 className="text-3xl font-extrabold text-neutral-900">AK Fast Food Corner</h2>
              <p className="text-xs text-neutral-400 font-extrabold uppercase tracking-widest">
                Our Heritage • Since 2024
              </p>
            </div>

            {/* Content body layout */}
            <div className="space-y-6 text-sm text-neutral-600 leading-relaxed">
              <p>
                Welcome to <strong>AK Fast Food Corner</strong>, the ultimate local destination for authentic, mouth-watering fast-food. Our story began with a simple recipe idea: to deliver extreme freshness, hand-selected seasonal ingredients, and double flame-grilled lamb and paneer goodness at unbeatable local value.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-200/30">
                  <h4 className="font-extrabold text-amber-900 text-xs uppercase tracking-wider mb-2">Our Culinary Promise</h4>
                  <p className="text-xs text-amber-800 leading-relaxed">
                    We never pre-make or frozen reheat our meals. Burgers are constructed from 100% grass-fed lamb, and our signature pizzas are baked in clay ovens with live hickory logs.
                  </p>
                </div>
                <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-200/30">
                  <h4 className="font-extrabold text-emerald-950 text-xs uppercase tracking-wider mb-2">Vegetarian Friendly</h4>
                  <p className="text-xs text-emerald-900 leading-relaxed">
                    We feature dedicated utensils and separate hot surfaces to cook vegetarian items like our award-winning Spicy Paneer Tikka Sourdough and Veggie Burger patties.
                  </p>
                </div>
              </div>

              <div className="pt-6">
                <h4 className="font-black text-neutral-900 text-sm mb-3 uppercase tracking-widest flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-amber-500" /> Visit Our Kitchen Location
                </h4>
                <p className="text-xs">
                  We operate from our primary dark kitchen and drive-thru counter situated at:
                  <br />
                  <strong className="text-neutral-800">Shop No 12, Fast Food Hub, Ring Road Sector 4, New Delhi - 110001</strong>
                </p>
              </div>

              <div className="flex gap-4 pt-6 border-t border-neutral-100 text-center justify-around text-xs font-extrabold uppercase tracking-wider">
                <div>
                  <span className="block text-2xl font-black text-amber-500">10+</span>
                  <span className="text-neutral-400 text-[10px]">Unique Dishes</span>
                </div>
                <div>
                  <span className="block text-2xl font-black text-amber-500">20 Mins</span>
                  <span className="text-neutral-400 text-[10px]">Average Dispatch</span>
                </div>
                <div>
                  <span className="block text-2xl font-black text-amber-500">4.8 ★</span>
                  <span className="text-neutral-400 text-[10px]">Customer Rating</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer copyright */}
      <footer className="bg-neutral-900 text-neutral-400 mt-20 border-t border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-neutral-950 font-bold">
              <ChefHat className="w-6 h-6" />
            </div>
            <div>
              <p className="font-extrabold text-white text-sm">AK Fast Food Corner</p>
              <p className="text-[11px] text-neutral-500">Fresh Taste, Delivered Fast</p>
            </div>
          </div>

          <div className="flex gap-6 text-xs font-semibold">
            <button onClick={() => { setActiveTab('menu'); setSelectedCategory('all'); }} className="hover:text-white transition-colors">Order Menu</button>
            <button onClick={() => setActiveTab('reviews')} className="hover:text-white transition-colors">Read Reviews</button>
            <button onClick={() => setActiveTab('about')} className="hover:text-white transition-colors">Our Story</button>
          </div>

          <p className="text-[11px] text-neutral-500">
            &copy; 2026 AK Fast Food Corner. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
