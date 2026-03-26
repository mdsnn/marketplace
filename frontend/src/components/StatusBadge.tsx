import React from 'react';
import { OrderStatus } from '../types';
import styles from './StatusBadge.module.css';

const MAP: Record<OrderStatus | 'active' | 'inactive', { label: string; cls: string }> = {
  pending:   { label: 'Pending',   cls: 'yellow'  },
  confirmed: { label: 'Confirmed', cls: 'blue'    },
  shipped:   { label: 'Shipped',   cls: 'purple'  },
  delivered: { label: 'Delivered', cls: 'green'   },
  cancelled: { label: 'Cancelled', cls: 'red'     },
  active:    { label: 'Active',    cls: 'green'   },
  inactive:  { label: 'Inactive',  cls: 'red'     },
};

export default function StatusBadge({ status }: { status: string }) {
  const { label, cls } = MAP[status as keyof typeof MAP] ?? { label: status, cls: 'yellow' };
  return <span className={`${styles.badge} ${styles[cls]}`}>{label}</span>;
}
