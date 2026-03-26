import axios from 'axios';
import {
  Seller, SellerPayload, Product, ProductPayload,
  Order, OrderPayload, OrderStatus, Payout, Stats,
} from '../types';

const client = axios.create({ baseURL: '/' });

// ── Sellers ───────────────────────────────────────────────────────────────────
export const listSellers   = ()                             => client.get<Seller[]>('/sellers').then(r => r.data);
export const getSeller     = (id: string)                   => client.get<Seller>(`/sellers/${id}`).then(r => r.data);
export const createSeller  = (p: SellerPayload)             => client.post<Seller>('/sellers', p).then(r => r.data);
export const updateSeller  = (id: string, p: Partial<Seller>) => client.patch<Seller>(`/sellers/${id}`, p).then(r => r.data);
export const deleteSeller  = (id: string)                   => client.delete(`/sellers/${id}`);

// ── Products ──────────────────────────────────────────────────────────────────
export const listProducts  = (params?: Record<string, string>) =>
  client.get<Product[]>('/products', { params }).then(r => r.data);
export const createProduct = (p: ProductPayload)            => client.post<Product>('/products', p).then(r => r.data);
export const updateProduct = (id: string, p: Partial<Product>) => client.patch<Product>(`/products/${id}`, p).then(r => r.data);
export const deleteProduct = (id: string)                   => client.delete(`/products/${id}`);

// ── Orders ────────────────────────────────────────────────────────────────────
export const listOrders    = (params?: Record<string, string>) =>
  client.get<Order[]>('/orders', { params }).then(r => r.data);
export const createOrder   = (p: OrderPayload)              => client.post<Order>('/orders', p).then(r => r.data);
export const updateOrderStatus = (id: string, status: OrderStatus) =>
  client.patch<Order>(`/orders/${id}/status`, null, { params: { status } }).then(r => r.data);

// ── Payouts ───────────────────────────────────────────────────────────────────
export const listPayouts   = (sellerId?: string)            =>
  client.get<Payout[]>('/payouts', { params: sellerId ? { seller_id: sellerId } : {} }).then(r => r.data);
export const createPayout  = (seller_id: string, amount: number, note?: string) =>
  client.post<Payout>('/payouts', { seller_id, amount, note }).then(r => r.data);

// ── Stats / Demo ──────────────────────────────────────────────────────────────
export const getStats      = ()                             => client.get<Stats>('/stats').then(r => r.data);
export const seedDemo      = ()                             => client.post('/demo/seed').then(r => r.data);
