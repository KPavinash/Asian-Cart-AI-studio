export interface CartItem {
  id: string;
  name: string;
  weight: string;
  vendor: string;
  price: number;
  quantity: number;
  imageUrl: string;
  sellerId?: string;
}

export interface PriceDetails {
  totalItems: number;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  totalAmount: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export interface Store {
  id: string;
  name: string;
  location: string;
  rating: number;
  imageUrl: string;
}

export interface Product {
  id: string;
  name: string;
  weight: string;
  price: number;
  category: string;
  imageUrl: string;
  sellerId?: string;
}

export interface Order {
  id: string;
  customerId: string;
  sellerIds: string[];
  items: string; // JSON stringified CartItem[]
  totalAmount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: any; // Firestore Timestamp
}
