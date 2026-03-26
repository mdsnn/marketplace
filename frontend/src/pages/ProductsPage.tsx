import React, { useEffect, useState } from 'react';
import Modal from '../components/Modal';
import { Product, ProductPayload, Seller } from '../types';
import { listProducts, createProduct, updateProduct, deleteProduct, listSellers } from '../api/marketplace';
import styles from './Page.module.css';

const CATEGORIES = ['Electronics','Fashion','Home','Food','Arts','Sports','Beauty','Books','Toys','Other'];
const EMOJIS = ['📦','🎧','⌚','👗','👟','🧥','🍯','☕','🕯','🪵','🎨','🖼','💻','📱','🎮','🏋','📚','🧴'];

export default function ProductsPage() {
  const [products,  setProducts]  = useState<Product[]>([]);
  const [sellers,   setSellers]   = useState<Seller[]>([]);
  const [modal,     setModal]     = useState<'new' | Product | null>(null);
  const [search,    setSearch]    = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [saving,    setSaving]    = useState(false);
  const [form, setForm] = useState<ProductPayload>({
    seller_id: '', name: '', price: 0, category: 'Electronics',
    stock: 0, description: '', image_emoji: '📦',
  });

  const reload = async () => {
    const [p, s] = await Promise.all([listProducts(), listSellers()]);
    setProducts(p); setSellers(s);
  };
  useEffect(() => { reload(); }, []);

  const openNew  = () => {
    setForm({ seller_id: sellers[0]?.id ?? '', name: '', price: 0, category: 'Electronics', stock: 0, description: '', image_emoji: '📦' });
    setModal('new');
  };
  const openEdit = (p: Product) => {
    setForm({ seller_id: p.seller_id, name: p.name, price: p.price, category: p.category, stock: p.stock, description: p.description, image_emoji: p.image_emoji });
    setModal(p);
  };

  const save = async () => {
    setSaving(true);
    try {
      if (modal === 'new') await createProduct(form);
      else if (modal)      await updateProduct((modal as Product).id, form);
      await reload(); setModal(null);
    } finally { setSaving(false); }
  };

  const del = async (id: string) => {
    if (!confirm('Delete this product?')) return;
    await deleteProduct(id); reload();
  };

  const filtered = products.filter(p => {
    const q = search.toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || (p.store_name ?? '').toLowerCase().includes(q);
    const matchCat    = !catFilter || p.category === catFilter;
    return matchSearch && matchCat;
  });

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Products</h1>
          <p className={styles.sub}>{products.length} listings across all stores</p>
        </div>
        <button className={styles.addBtn} onClick={openNew}>＋ Add Product</button>
      </div>

      <div className={styles.controls}>
        <input className={styles.searchBox} placeholder="🔍 Search products…" value={search} onChange={e => setSearch(e.target.value)} />
        <select className={styles.filterSelect} value={catFilter} onChange={e => setCatFilter(e.target.value)}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className={styles.card}>
        {filtered.length === 0
          ? <div className={styles.empty}>No products found</div>
          : <table className={styles.table}>
              <thead>
                <tr><th>Product</th><th>Store</th><th>Category</th><th>Price</th><th>Stock</th><th>Sold</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontSize: 22 }}>{p.image_emoji}</span>
                        <div>
                          <div style={{ fontWeight: 600 }}>{p.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--muted)' }}>{p.description}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--muted)' }}>{p.store_name}</td>
                    <td>
                      <span style={{ background: 'var(--accent-bg)', color: 'var(--accent)', padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 600 }}>
                        {p.category}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'var(--mono)', fontWeight: 600 }}>${p.price.toFixed(2)}</td>
                    <td>
                      <span style={{ color: p.stock < 5 ? 'var(--red)' : p.stock < 20 ? 'var(--yellow)' : 'var(--green)', fontWeight: 600 }}>
                        {p.stock}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'var(--mono)' }}>{p.sales_count}</td>
                    <td>
                      <div className={styles.actions}>
                        <button className={styles.iconBtn} onClick={() => openEdit(p)} title="Edit">✎</button>
                        <button className={`${styles.iconBtn} ${styles.del}`} onClick={() => del(p.id)} title="Delete">✕</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
        }
      </div>

      {modal && (
        <Modal title={modal === 'new' ? 'Add Product' : 'Edit Product'} onClose={() => setModal(null)}>
          <div className={styles.row2}>
            <div className={styles.field}>
              <label>Seller</label>
              <select value={form.seller_id} onChange={e => setForm({ ...form, seller_id: e.target.value })}>
                <option value="">Select seller…</option>
                {sellers.map(s => <option key={s.id} value={s.id}>{s.store_name}</option>)}
              </select>
            </div>
            <div className={styles.field}>
              <label>Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className={styles.field}>
            <label>Product Name</label>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Wireless Earbuds Pro" />
          </div>

          <div className={styles.field}>
            <label>Description</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Brief product description…" />
          </div>

          <div className={styles.row2}>
            <div className={styles.field}>
              <label>Price ($)</label>
              <input type="number" min="0" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: parseFloat(e.target.value) || 0 })} />
            </div>
            <div className={styles.field}>
              <label>Stock</label>
              <input type="number" min="0" value={form.stock} onChange={e => setForm({ ...form, stock: parseInt(e.target.value) || 0 })} />
            </div>
          </div>

          <div className={styles.field}>
            <label>Icon</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              {EMOJIS.map(em => (
                <button key={em} onClick={() => setForm({ ...form, image_emoji: em })} style={{
                  width: 34, height: 34, fontSize: 18,
                  border: `2px solid ${form.image_emoji === em ? 'var(--accent)' : 'var(--border)'}`,
                  borderRadius: 8, background: 'var(--surface2)', cursor: 'pointer',
                }}>{em}</button>
              ))}
            </div>
          </div>

          <div className={styles.modalActions}>
            <button className={styles.cancelBtn} onClick={() => setModal(null)}>Cancel</button>
            <button className={styles.saveBtn} onClick={save} disabled={saving || !form.name || !form.seller_id}>
              {saving ? 'Saving…' : modal === 'new' ? 'Add Product' : 'Save Changes'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
