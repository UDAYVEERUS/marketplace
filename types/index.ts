export interface User {
  _id: string;
  name: string;
  email: string;
  picture?: string;
  phone?: string;
  isAdmin: boolean;
  isActive: boolean;
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  icon?: string;
  isActive: boolean;
}

export interface Listing {
  _id: string;
  title: string;
  description: string;
  price: number;
  category: Category;
  images: string[];
  sellerId: User;
  location: string;
  status: 'active' | 'sold' | 'deleted' | 'pending';
  isPremium: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  senderId: string;
  content: string;
  timestamp: Date;
}

export interface Chat {
  _id: string;
  buyerId: User;
  sellerId: User;
  listingId: Listing;
  messages: Message[];
  lastActivity: Date;
}