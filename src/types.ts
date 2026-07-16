export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'burgers' | 'pizzas' | 'sides' | 'beverages' | 'desserts';
  image: string;
  rating: number;
  prepTime: string;
  isSpicy?: boolean;
  isVegetarian?: boolean;
  isBestSeller?: boolean;
  calories: number;
}

export interface CartItem {
  foodItem: FoodItem;
  quantity: number;
  customizations?: {
    size?: 'Regular' | 'Large';
    extraCheese?: boolean;
    extraPatty?: boolean;
    noOnions?: boolean;
  };
}

export interface OrderDetails {
  id: string;
  items: CartItem[];
  customerInfo: {
    name: string;
    phone: string;
    address: string;
    notes?: string;
  };
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'upi';
  status: 'received' | 'preparing' | 'dispatched' | 'delivered';
  timestamp: string;
}

export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
  avatar?: string;
}
