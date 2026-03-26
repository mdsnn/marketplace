export type NavPage = 'dashboard' | 'sellers' | 'products' | 'orders' | 'payouts';
export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface Seller {
  id:            string;
  name:          string;
  email:         string;
  store_name:    string;
  category:      string;
  commission:    number;
  description:   string;
  active:        boolean;
  created_at:    string;
  total_orders?:   number;
  total_products?: number;
  total_revenue?:  number;
  paid_out?:       number;
  balance?:        number;
}

export interface SellerPayload {
  name:        string;
  email:       string;
  store_name:  string;
  category:    string;
  commission?: number;
  description?: string;
}

export interface Product {
  id:          string;
  seller_id:   string;
  store_name?: string;
  name:        string;
  description: string;
  price:       number;
  category:    string;
  stock:       number;
  image_emoji: string;
  active:      boolean;
  sales_count: number;
  created_at:  string;
}

export interface ProductPayload {
  seller_id:   string;
  name:        string;
  description?: string;
  price:       number;
  category:    string;
  stock:       number;
  image_emoji?: string;
}

export interface Order {
  id:             string;
  product_id:     string;
  product_name:   string;
  seller_id:      string;
  seller_name:    string;
  quantity:       number;
  unit_price:     number;
  subtotal:       number;
  commission_pct: number;
  commission_amt: number;
  seller_amount:  number;
  customer_name:  string;
  customer_email: string;
  status:         OrderStatus;
  created_at:     string;
}

export interface OrderPayload {
  product_id:     string;
  quantity:       number;
  customer_name:  string;
  customer_email: string;
}

export interface Payout {
  id:          string;
  seller_id:   string;
  seller_name: string;
  amount:      number;
  note:        string;
  created_at:  string;
}

export interface Stats {
  total_sellers:    number;
  active_sellers:   number;
  total_products:   number;
  total_orders:     number;
  gmv:              number;
  platform_revenue: number;
  total_payouts:    number;
  categories:       Record<string, number>;
}
