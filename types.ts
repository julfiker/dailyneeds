
export type Language = 'en' | 'bn';
export type AppView = 'shop' | 'auth' | 'checkout';

export interface User {
  id: string;
  name: string;
  mobile: string;
  address: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  description: string;
  unit: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface AIRecommendation {
  productId: string;
  reason: string;
}

export interface AISearchResult {
  recommendations: AIRecommendation[];
  explanation: string;
  transcription?: string;
}
