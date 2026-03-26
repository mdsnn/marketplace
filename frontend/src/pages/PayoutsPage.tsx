import React, { useEffect, useState } from 'react';
import Modal from '../components/Modal';
import { Payout, Seller } from '../types';
import { listPayouts, listSellers, createPayout } from '../api/marketplace';
import styles from './Page.module.css';

export default function PayoutsPage() {
  const [payouts,  setPayouts]  = useState<Payout[]>([]);
  const [sellers,  setSellers]  = useState<Seller[]>([]);
  const [modal,    setModal]    = useState(false);
  const [sellerId, setSellerId] = useState('');
  const [amount,   setAmount]   = useState('');
  const [note,     setNote]     = useState('');
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState('');

  const reload = async () => {
    const [p, s] = await Promise.all([listPayouts(), listSellers()]);
    setPayouts(p);
    setSellers(s);
  };
  useEffect(() => { reload(); }, []);

  const selectedSeller  = sellers.find(s => s.id === sellerId);
  const balance         = selectedSeller?.balance ?? 0;
  const sellersWithBal  = sellers.filter(s => (s.balance ?? 0) > 0);
  const totalPaid       = payouts.reduce((sum, p) => sum + p.amount, 0);

  const openModal = () => {
    setSellerId(sellersWithBal[0]?.id ?? '');
    setAmount(''); setNote(''); setError('');
    setModal(true);
  };

  const save = async () => {
    setError('');
    const amt = parseFloat(amount);
    if (!sellerId || !amt || amt <= 0)  { setError('Select a seller and enter a valid amount'); return; }
    if (amt > balance)                  { setError(`Amount exceeds available balance ($${balance.toFixed(2)})`); return; }
    setSaving(true);
    try {
      await createPayout(sellerId, amt, note);
      await reload();
      setModal(false);
    } catch (e: any) {
      setError(e?.response?.data?.detail ?? 'Payout failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Payouts</h1>
          <p className={styles.sub}>
            {sellersWithBal.length} seller{sellersWithBal.length !== 1 ? 's' : ''} with pending balance ·
            {' '}${totalPaid.toFixed(2)} total paid out
          </p>
        </div>
        <button className={styles.addBtn} onClick={openModal} disabled={sellersWithBal.length === 0}>
          💸 Process Payout
        </button>
      </div>

      {/* Pending balances */}
      {sellersWithBal.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--muted)', marginBottom: 10 }}>
            Pending Balances
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {sellersWithBal.map(s => (
              <div key={s.id} style={{
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 10, padding: '14px 18px', minWidth: 160,
                boxShadow: 'var(--shadow)',
              }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>{s.store_name}</div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 20, fontWeight: 800, color: 'var(--green)' }}>
                  ${(s.balance ?? 0).toFixed(2)}
                </div>
                <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
                  {s.total_orders} orders · ${(s.total_revenue ?? 0).toFixed(2)} earned
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payout history */}
      <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--muted)', marginBottom: 10 }}>
        Payout History
      </div>
      <div className={styles.card}>
        {payouts.length === 0
          ? <div className={styles.empty}>No payouts processed yet</div>
          : <table className={styles.table}>
              <thead>
                <tr><th>Store</th><th>Amount</th><th>Note</th><th>Date</th></tr>
              </thead>
              <tbody>
                {payouts.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.seller_name}</td>
                    <td style={{ fontFamily: 'var(--mono)', fontWeight: 700, color: 'var(--green)', fontSize: 15 }}>
                      ${p.amount.toFixed(2)}
                    </td>
                    <td style={{ color: 'var(--muted)' }}>{p.note || '—'}</td>
                    <td style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--mono)' }}>
                      {new Date(p.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
        }
      </div>

      {modal && (
        <Modal title="Process Payout" onClose={() => setModal(false)}>
          {error && (
            <div style={{ background: 'var(--red-bg)', border: '1px solid #fca5a5', borderRadius: 8, padding: '8px 12px', color: 'var(--red)', fontSize: 13, marginBottom: 12 }}>
              {error}
            </div>
          )}

          <div className={styles.field}>
            <label>Seller</label>
            <select value={sellerId} onChange={e => { setSellerId(e.target.value); setAmount(''); }}>
              <option value="">Select seller…</option>
              {sellersWithBal.map(s => (
                <option key={s.id} value={s.id}>
                  {s.store_name} — Balance: ${(s.balance ?? 0).toFixed(2)}
                </option>
              ))}
            </select>
          </div>

          {selectedSeller && (
            <div style={{ background: 'var(--green-bg)', borderRadius: 8, padding: '8px 12px', fontSize: 13, color: 'var(--green)', marginBottom: 12 }}>
              Available balance: <strong>${balance.toFixed(2)}</strong>
            </div>
          )}

          <div className={styles.field}>
            <label>Amount ($)</label>
            <input
              type="number" min="0" step="0.01" max={balance}
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="0.00"
            />
          </div>

          <div className={styles.field}>
            <label>Note (optional)</label>
            <input
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Payment reference or memo…"
            />
          </div>

          <div className={styles.modalActions}>
            <button className={styles.cancelBtn} onClick={() => setModal(false)}>Cancel</button>
            <button
              className={styles.saveBtn}
              onClick={save}
              disabled={saving || !sellerId || !amount}
            >
              {saving ? 'Processing…' : '💸 Process Payout'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
