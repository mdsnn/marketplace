import React, { useEffect, useState } from 'react';
import { Stats, NavPage } from '../types';
import { getStats } from '../api/marketplace';
import styles from './Page.module.css';

const fmt = (n: number) => n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${n.toFixed(0)}`;

interface Props { onNav: (p: NavPage) => void; refreshKey: number; }

export default function DashboardPage({ onNav, refreshKey }: Props) {
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => { getStats().then(setStats); }, [refreshKey]);

  const kpis = stats ? [
    { label: 'Gross Merch. Value', value: fmt(stats.gmv),              color: 'var(--accent)',  sub: `${stats.total_orders} orders`         },
    { label: 'Platform Revenue',  value: fmt(stats.platform_revenue),  color: 'var(--purple)',  sub: 'Commission earned'                     },
    { label: 'Active Sellers',    value: String(stats.active_sellers), color: 'var(--green)',   sub: `${stats.total_sellers} total`           },
    { label: 'Total Products',    value: String(stats.total_products), color: 'var(--orange)',  sub: 'Across all stores'                     },
  ] : [];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Marketplace Overview</h1>
          <p className={styles.sub}>Platform-wide performance at a glance</p>
        </div>
      </div>

      {stats && (
        <>
          <div className={styles.statsGrid}>
            {kpis.map(k => (
              <div className={styles.statCard} key={k.label}>
                <div className={styles.statVal} style={{ color: k.color }}>{k.value}</div>
                <div className={styles.statLabel}>{k.label}</div>
                <div className={styles.statSub}>{k.sub}</div>
              </div>
            ))}
          </div>

          {/* Category breakdown */}
          <div className={styles.card} style={{ padding: 24, marginBottom: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Products by Category</div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {Object.entries(stats.categories).map(([cat, count]) => (
                <div key={cat} style={{
                  padding: '8px 16px', background: 'var(--surface2)',
                  border: '1px solid var(--border)', borderRadius: 9, fontSize: 13,
                }}>
                  <span style={{ fontWeight: 700 }}>{cat}</span>
                  <span style={{ color: 'var(--muted)', marginLeft: 6 }}>{count} products</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick actions */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
            {([['sellers','🏪','Manage Sellers'],['products','📦','Browse Products'],['orders','🛒','View Orders'],['payouts','💸','Process Payouts']] as const).map(([page, icon, label]) => (
              <button key={page} onClick={() => onNav(page)} style={{
                padding: '16px', background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', cursor: 'pointer', textAlign: 'center',
                transition: 'all 0.15s', fontFamily: 'var(--font)',
              }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--accent)')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
              >
                <div style={{ fontSize: 24, marginBottom: 6 }}>{icon}</div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{label}</div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
