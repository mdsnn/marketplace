import React, { useEffect, useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import { Order, OrderStatus } from '../types';
import { listOrders, updateOrderStatus } from '../api/marketplace';
import styles from './Page.module.css';

const STATUSES: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

export default function OrdersPage() {
  const [orders,    setOrders]    = useState<Order[]>([]);
  const [statusFil, setStatusFil] = useState('');
  const [search,    setSearch]    = useState('');

  const reload = () =>
    listOrders(statusFil ? { status: statusFil } : undefined).then(setOrders);

  useEffect(() => { reload(); }, [statusFil]);

  const setStatus = async (id: string, status: OrderStatus) => {
    await updateOrderStatus(id, status);
    reload();
  };

  const filtered = orders.filter(o => {
    const q = search.toLowerCase();
    return !q ||
      o.product_name.toLowerCase().includes(q) ||
      o.seller_name.toLowerCase().includes(q)  ||
      o.customer_name.toLowerCase().includes(q);
  });

  const fmt = (n: number) => `$${n.toFixed(2)}`;

  // Summary row totals
  const totalGMV        = filtered.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.subtotal, 0);
  const totalCommission = filtered.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.commission_amt, 0);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Orders</h1>
          <p className={styles.sub}>{orders.length} total · GMV {fmt(totalGMV)} · Commission {fmt(totalCommission)}</p>
        </div>
      </div>

      <div className={styles.controls}>
        <input
          className={styles.searchBox}
          placeholder="🔍 Search by product, seller, customer…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className={styles.filterSelect} value={statusFil} onChange={e => setStatusFil(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      <div className={styles.card}>
        {filtered.length === 0
          ? <div className={styles.empty}>No orders found</div>
          : <table className={styles.table}>
              <thead>
                <tr>
                  <th>Product</th><th>Store</th><th>Customer</th><th>Qty</th>
                  <th>Total</th><th>Commission</th><th>Seller Gets</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(o => (
                  <tr key={o.id}>
                    <td style={{ fontWeight: 600 }}>{o.product_name}</td>
                    <td style={{ fontSize: 12, color: 'var(--muted)' }}>{o.seller_name}</td>
                    <td>
                      <div>{o.customer_name}</div>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                        {new Date(o.created_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td>{o.quantity}</td>
                    <td style={{ fontFamily: 'var(--mono)', fontWeight: 600 }}>{fmt(o.subtotal)}</td>
                    <td style={{ fontFamily: 'var(--mono)', color: 'var(--purple)' }}>
                      {fmt(o.commission_amt)}
                      <span style={{ fontSize: 10, color: 'var(--muted)', marginLeft: 3 }}>({o.commission_pct}%)</span>
                    </td>
                    <td style={{ fontFamily: 'var(--mono)', color: 'var(--green)', fontWeight: 600 }}>
                      {fmt(o.seller_amount)}
                    </td>
                    <td>
                      <select
                        value={o.status}
                        onChange={e => setStatus(o.id, e.target.value as OrderStatus)}
                        style={{
                          border: '1px solid var(--border)', borderRadius: 7,
                          padding: '4px 8px', fontSize: 12, background: 'var(--surface)',
                          cursor: 'pointer', outline: 'none', fontFamily: 'var(--font)',
                        }}
                      >
                        {STATUSES.map(s => (
                          <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
        }
      </div>
    </div>
  );
}
