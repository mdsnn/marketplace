import React from 'react';
import { NavPage } from '../types';
import styles from './Sidebar.module.css';

interface Props { page: NavPage; onNav: (p: NavPage) => void; onDemo: () => void; }

const NAV: { id: NavPage; icon: string; label: string }[] = [
  { id: 'dashboard', icon: '▦',  label: 'Dashboard' },
  { id: 'sellers',   icon: '🏪', label: 'Sellers'   },
  { id: 'products',  icon: '📦', label: 'Products'  },
  { id: 'orders',    icon: '🛒', label: 'Orders'    },
  { id: 'payouts',   icon: '💸', label: 'Payouts'   },
];

export default function Sidebar({ page, onNav, onDemo }: Props) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>Market<span>Hub</span></div>
      <div className={styles.navLabel}>Admin Panel</div>
      {NAV.map(({ id, icon, label }) => (
        <button
          key={id}
          className={`${styles.item} ${page === id ? styles.active : ''}`}
          onClick={() => onNav(id)}
        >
          <span className={styles.icon}>{icon}</span>{label}
        </button>
      ))}
      <div className={styles.spacer} />
      <button className={styles.demoBtn} onClick={onDemo}>🎲 Seed Demo Data</button>
      <div className={styles.footer}><strong>MarketHub</strong>FastAPI + React</div>
    </aside>
  );
}
