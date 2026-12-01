import React, { useState, useEffect } from 'react';
import NearRetailLayout from '../../components/layout/NearRetailLayout';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { Package, Plus, Edit, Trash2, ArrowUpCircle, ArrowDownCircle, AlertTriangle, Loader2 } from 'lucide-react';

export default function NearRetailBarang() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modals
  const [showProductModal, setShowProductModal] = useState(false);
  const [showStockModal, setShowStockModal] = useState(false);
  
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ 
    sku: '', name: '', category: 'Umum', 
    purchase_price: '', selling_price: '', 
    current_stock: '', min_stock_alert: 5, unit: 'pcs' 
  });
  
  const [stockFormData, setStockFormData] = useState({
    product_id: '',
    change_type: 'Inbound (Masuk)',
    quantity_changed: '',
    notes: '',
    staff_id: null
  });

  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchProducts();
    // Try to get current staff ID if available
    const getSession = async () => {
      if (isSupabaseConfigured) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          // Find their nret_users id by email
          const { data } = await supabase.from('nret_users').select('id, full_name').eq('email', session.user.email).single();
          if (data) {
            setStockFormData(prev => ({ ...prev, staff_id: data.id, staff_name: data.full_name }));
          }
        }
      }
    };
    getSession();
  }, []);

  const fetchProducts = async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    
    try {
      const { data, error } = await supabase
        .from('nret_products')
        .select('*')
        .order('name', { ascending: true });
        
      if (error) throw error;
      setProducts(data || []);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = () => {
    setEditingId(null);
    setFormData({ 
      sku: 'SKU-' + Date.now().toString().slice(-6), 
      name: '', category: 'Umum', 
      purchase_price: '', selling_price: '', 
      current_stock: '', min_stock_alert: 5, unit: 'pcs' 
    });
    setShowProductModal(true);
  };

  const handleEditProduct = (product) => {
    setEditingId(product.id);
    setFormData({ ...product });
    setShowProductModal(true);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Hapus barang ini? Data transaksi yang terkait mungkin akan hilang referensinya.")) return;
    if (!isSupabaseConfigured) return;
    
    try {
      const { error } = await supabase.from('nret_products').delete().eq('id', id);
      if (error) throw error;
      fetchProducts();
    } catch (err) {
      alert("Gagal menghapus data: " + err.message);
    }
  };

  const submitProduct = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured) return;

    setActionLoading(true);
    try {
      const dataToSubmit = {
        sku: formData.sku,
        name: formData.name,
        category: formData.category,
        purchase_price: Number(formData.purchase_price) || 0,
        selling_price: Number(formData.selling_price) || 0,
        min_stock_alert: Number(formData.min_stock_alert) || 0,
        unit: formData.unit
      };
      
      if (!editingId) {
        dataToSubmit.current_stock = Number(formData.current_stock) || 0;
      }

      if (editingId) {
        const { error } = await supabase
          .from('nret_products')
          .update(dataToSubmit)
          .eq('id', editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('nret_products')
          .insert([dataToSubmit]);
        if (error) throw error;
      }
      setShowProductModal(false);
      fetchProducts();
    } catch (err) {
      alert("Gagal menyimpan data: " + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAdjustStock = (product) => {
    setStockFormData(prev => ({
      ...prev,
      product_id: product.id,
      product_name: product.name,
      current_stock: product.current_stock,
      quantity_changed: '',
      notes: ''
    }));
    setShowStockModal(true);
  };

  const submitStockAdjustment = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured) return;

    setActionLoading(true);
    try {
      const qty = parseInt(stockFormData.quantity_changed, 10);
      if (isNaN(qty) || qty === 0) throw new Error("Kuantitas tidak valid");

      const isOutbound = stockFormData.change_type === 'Outbound (Keluar/Terjual)';
      const finalQty = isOutbound ? -Math.abs(qty) : Math.abs(qty);
      const newStock = stockFormData.current_stock + finalQty;

      if (newStock < 0) throw new Error("Stok tidak boleh minus");

      // Insert log
      const { error: logError } = await supabase
        .from('nret_inventory_logs')
        .insert([{
          product_id: stockFormData.product_id,
          change_type: stockFormData.change_type,
          quantity_changed: finalQty,
          previous_stock: stockFormData.current_stock,
          new_stock: newStock,
          notes: stockFormData.notes,
          staff_id: stockFormData.staff_id,
          staff_name: stockFormData.staff_name || 'Admin Gudang'
        }]);

      if (logError) throw logError;

      // Update product stock
      const { error: updateError } = await supabase
        .from('nret_products')
        .update({ current_stock: newStock })
        .eq('id', stockFormData.product_id);

      if (updateError) throw updateError;

      setShowStockModal(false);
      fetchProducts();
    } catch (err) {
      alert("Gagal memperbarui stok: " + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <NearRetailLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Data Barang & Master Produk</h2>
          <p style={{ margin: 0, color: '#64748b' }}>Kelola daftar produk, harga, dan penyesuaian stok gudang.</p>
        </div>
        <button 
          onClick={handleAddProduct}
          style={{ padding: '12px 20px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          <Plus size={20} /> Tambah Barang
        </button>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
        <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <th style={{ padding: '16px', color: '#475569' }}>SKU / Barcode</th>
              <th style={{ padding: '16px', color: '#475569' }}>Nama Produk</th>
              <th style={{ padding: '16px', color: '#475569' }}>Kategori</th>
              <th style={{ padding: '16px', color: '#475569' }}>Harga Jual</th>
              <th style={{ padding: '16px', color: '#475569' }}>Stok</th>
              <th style={{ padding: '16px', color: '#475569', textAlign: 'right' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>Memuat data...</td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>Belum ada data barang.</td>
              </tr>
            ) : (
              products.map(p => {
                const isLowStock = p.current_stock <= p.min_stock_alert;
                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '16px', fontFamily: 'monospace', color: '#64748b' }}>{p.sku}</td>
                    <td style={{ padding: '16px', fontWeight: 'bold', color: '#0f172a' }}>{p.name}</td>
                    <td style={{ padding: '16px', color: '#475569' }}>{p.category}</td>
                    <td style={{ padding: '16px', fontWeight: 'bold', color: '#16a34a' }}>
                      Rp {p.selling_price.toLocaleString('id-ID')}
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: isLowStock ? '#ef4444' : '#1e293b' }}>
                          {p.current_stock} <span style={{ fontSize: '0.85rem', fontWeight: 'normal', color: '#64748b' }}>{p.unit}</span>
                        </span>
                        {isLowStock && <AlertTriangle size={16} color="#ef4444" title="Stok Menipis!" />}
                      </div>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button onClick={() => handleAdjustStock(p)} style={{ padding: '6px 12px', background: '#e0e7ff', border: 'none', borderRadius: '4px', cursor: 'pointer', color: '#4f46e5', fontWeight: '600', fontSize: '0.85rem' }}>
                          Ubah Stok
                        </button>
                        <button onClick={() => handleEditProduct(p)} style={{ padding: '6px', background: '#f1f5f9', border: 'none', borderRadius: '4px', cursor: 'pointer', color: '#0ea5e9' }}>
                          <Edit size={16} />
                        </button>
                        <button onClick={() => handleDeleteProduct(p.id)} style={{ padding: '6px', background: '#f1f5f9', border: 'none', borderRadius: '4px', cursor: 'pointer', color: '#ef4444' }}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        </div>
      </div>

      {/* Modal Tambah/Edit Produk */}
      {showProductModal && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="suite-modal-panel" style={{ background: 'white', width: '500px', borderRadius: '16px', padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ margin: '0 0 20px' }}>{editingId ? 'Edit Barang' : 'Tambah Barang Baru'}</h3>
            <form onSubmit={submitProduct}>
              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>SKU / Barcode</label>
                  <input type="text" value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} required />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Kategori</label>
                  <input type="text" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} required />
                </div>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Nama Produk</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} required />
              </div>
              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Harga Beli (Modal)</label>
                  <input type="number" value={formData.purchase_price} onChange={e => setFormData({...formData, purchase_price: e.target.value === '' ? '' : Number(e.target.value)})} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} required />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Harga Jual</label>
                  <input type="number" value={formData.selling_price} onChange={e => setFormData({...formData, selling_price: e.target.value === '' ? '' : Number(e.target.value)})} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} required />
                </div>
              </div>
              {!editingId && (
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Stok Awal</label>
                  <input type="number" value={formData.current_stock} onChange={e => setFormData({...formData, current_stock: e.target.value === '' ? '' : Number(e.target.value)})} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} required />
                </div>
              )}
              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Batas Stok Menipis</label>
                  <input type="number" value={formData.min_stock_alert} onChange={e => setFormData({...formData, min_stock_alert: e.target.value === '' ? '' : Number(e.target.value)})} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} required />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Satuan (Pcs/Kg/Pack)</label>
                  <input type="text" value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} required />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setShowProductModal(false)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Batal</button>
                <button type="submit" disabled={actionLoading} style={{ flex: 1, padding: '12px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: actionLoading ? 'not-allowed' : 'pointer', fontWeight: 'bold', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                  {actionLoading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : 'Simpan Barang'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Penyesuaian Stok (Inventory Log) */}
      {showStockModal && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="suite-modal-panel" style={{ background: 'white', width: '400px', borderRadius: '16px', padding: '24px' }}>
            <h3 style={{ margin: '0 0 8px' }}>Penyesuaian Stok</h3>
            <p style={{ margin: '0 0 20px', color: '#64748b', fontSize: '0.95rem' }}>{stockFormData.product_name} (Stok saat ini: <b>{stockFormData.current_stock}</b>)</p>
            
            <form onSubmit={submitStockAdjustment}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Jenis Perubahan</label>
                <select 
                  value={stockFormData.change_type} 
                  onChange={e => setStockFormData({...stockFormData, change_type: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                >
                  <option value="Inbound (Masuk)">Barang Masuk (Dari Supplier)</option>
                  <option value="Outbound (Keluar/Terjual)">Barang Keluar (Rusak/Retur)</option>
                  <option value="Opname (Penyesuaian)">Stock Opname (Penyesuaian)</option>
                </select>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Kuantitas (+/-)</label>
                <input 
                  type="number" 
                  value={stockFormData.quantity_changed} 
                  onChange={e => setStockFormData({...stockFormData, quantity_changed: e.target.value === '' ? '' : Number(e.target.value)})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  required
                />
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Catatan</label>
                <textarea 
                  value={stockFormData.notes} 
                  onChange={e => setStockFormData({...stockFormData, notes: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box', minHeight: '80px' }}
                  placeholder="Opsional"
                />
              </div>
              
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setShowStockModal(false)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Batal</button>
                <button type="submit" disabled={actionLoading} style={{ flex: 1, padding: '12px', background: '#16a34a', color: 'white', border: 'none', borderRadius: '8px', cursor: actionLoading ? 'not-allowed' : 'pointer', fontWeight: 'bold', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                  {actionLoading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : 'Simpan Stok'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </NearRetailLayout>
  );
}
