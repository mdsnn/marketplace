import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import SellersPage from './pages/SellersPage';
import ProductsPage from './pages/ProductsPage';
import OrdersPage from './pages/OrdersPage';
import PayoutsPage from './pages/PayoutsPage';
import { NavPage } from './types';
import { seedDemo } from './api/marketplace';
import styles from './App.module.css';

export default function App() {
  const [page,       setPage]       = useState<NavPage>('dashboard');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleDemo = async () => {
    await seedDemo();
    setRefreshKey(k => k + 1);
    setPage('dashboard');
  };

  return (
    <div className={styles.layout}>
      <Sidebar page={page} onNav={setPage} onDemo={handleDemo} />
      <main className={styles.main}>
        {page === 'dashboard' && <DashboardPage onNav={setPage} refreshKey={refreshKey} />}
        {page === 'sellers'   && <SellersPage />}
        {page === 'products'  && <ProductsPage />}
        {page === 'orders'    && <OrdersPage />}
        {page === 'payouts'   && <PayoutsPage />}
      </main>
    </div>
  );
}
