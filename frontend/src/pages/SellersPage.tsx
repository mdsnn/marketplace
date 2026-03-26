import React, { useEffect, useState } from 'react';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { Seller, SellerPayload } from '../types';
import { listSellers, createSeller, updateSeller, deleteSeller } from '../api/marketplace';
import styles from './Page.module.css';

const CATEGORIES = ['Electronics','Fashion','Home','Food','Arts','Sports','Beauty','Books','Toys','Other'];
const EMPTY: SellerPayload = { name:'', email:'', store_name:'', category:'Electronics', commission:10, description:'' };
const fmt = (n?: number) => n != null ? `$${n.toFixed(2)}` : '—';

export default function SellersPage() {
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [modal,   setModal]   = useState<'new' | Seller | null>(null);
  const [form,    setForm]    = useState<SellerPayload>(EMPTY);
  const [saving,  setSaving]  = useState(false);
  const [search,  setSearch]  = useState('');

  const reload = () => listSellers().then(setSellers);
  useEffect(() => { reload(); }, []);

  const openNew  = () => { setForm(EMPTY); setModal('new'); };
  const openEdit = (s: Seller) => { setForm({ name:s.name, email:s.email, store_name:s.store_name, category:s.category, commission:s.commission, description:s.description }); setModal(s); };

  const save = async () => {
    setSaving(true);
    try {
      if (modal === 'new') await createSeller(form);
      else if (modal)      await updateSeller((modal as Seller).id, form);
      await reload(); setModal(null);
    } finally { setSaving(false); }
  };

  const del = async (id: string) => {
    if (!confirm('Delete this seller and all their data?')) return;
    await deleteSeller(id); reload();
  };

  const toggle = async (s: Seller) => { await updateSeller(s.id, { active: !s.active }); reload(); };

  const filtered = sellers.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.store_name.toLowerCase().includes(search.toLowerCase()) ||
    s.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div><h1 className={styles.title}>Sellers</h1><p className={styles.sub}>{sellers.length} registered sellers</p></div>
        <button className={styles.addBtn} onClick={openNew}>＋ Add Seller</button>
      </div>

      <div className={styles.controls}>
        <input className={styles.searchBox} placeholder="🔍 Search sellers…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className={styles.card}>
        {filtered.length === 0
          ? <div className={styles.empty}>No sellers found</div>
          : <table className={styles.table}>
              <thead><tr><th>Store</th><th>Category</th><th>Commission</th><th>Revenue</th><th>Balance</th><th>Orders</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{s.store_name}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{s.name} · {s.email}</div>
                    </td>
                    <td><span style={{ background:'var(--accent-bg)', color:'var(--accent)', padding:'2px 8px', borderRadius:6, fontSize:11, fontWeight:600 }}>{s.category}</span></td>
                    <td style={{ fontFamily:'var(--mono)' }}>{s.commission}%</td>
                    <td style={{ fontFamily:'var(--mono)', fontWeight:600 }}>{fmt(s.total_revenue)}</td>
                    <td style={{ fontFamily:'var(--mono)', color: (s.balance ?? 0) > 0 ? 'var(--green)' : 'var(--muted)' }}>{fmt(s.balance)}</td>
                    <td>{s.total_orders ?? 0}</td>
                    <td><StatusBadge status={s.active ? 'active' : 'inactive'} /></td>
                    <td>
                      <div className={styles.actions}>
                        <button className={styles.iconBtn} onClick={() => openEdit(s)} title="Edit">✎</button>
                        <button className={styles.iconBtn} onClick={() => toggle(s)} title="Toggle active">{s.active ? '⏸' : '▶'}</button>
                        <button className={`${styles.iconBtn} ${styles.del}`} onClick={() => del(s.id)} title="Delete">✕</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
        }
      </div>

      {modal && (
        <Modal title={modal === 'new' ? 'Add Seller' : 'Edit Seller'} onClose={() => setModal(null)}>
          <div className={styles.row2}>
            <div className={styles.field}><label>Full Name</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Jane Doe" /></div>
            <div className={styles.field}><label>Email</label><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="jane@store.com" /></div>
          </div>
          <div className={styles.row2}>
            <div className={styles.field}><label>Store Name</label><input value={form.store_name} onChange={e=>setForm({...form,store_name:e.target.value})} placeholder="My Awesome Store" /></div>
            <div className={styles.field}><label>Category</label>
              <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className={styles.field}><label>Platform Commission (%)</label><input type="number" min="0" max="50" step="0.5" value={form.commission} onChange={e=>setForm({...form,commission:parseFloat(e.target.value)||0})} /></div>
          <div className={styles.field}><label>Description</label><textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Brief store description…" /></div>
          <div className={styles.modalActions}>
            <button className={styles.cancelBtn} onClick={() => setModal(null)}>Cancel</button>
            <button className={styles.saveBtn} onClick={save} disabled={saving || !form.name || !form.store_name}>
              {saving ? 'Saving…' : modal === 'new' ? 'Add Seller' : 'Save Changes'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
