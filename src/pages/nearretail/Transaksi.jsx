import React, { useState, useEffect, useRef } from 'react';
import NearRetailLayout from '../../components/layout/NearRetailLayout';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { Search, ShoppingCart, Trash2, Plus, Minus, UserCheck, CheckCircle2, Loader2, Receipt, Barcode, Tags } from 'lucide-react';

export default function NearRetailTransaksi() {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);
  
  const [cart, setCart] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('Tunai');
  const [amountPaid, setAmountPaid] = useState('');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [lastReceipt, setLastReceipt] = useState(null);

  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState('');

  const [cashierId, setCashierId] = useState(null);
  const [cashierName, setCashierName] = useState('');

  useEffect(() => {
    fetchData();
    getSession();
  }, []);

  const getSession = async () => {
    if (isSupabaseConfigured) {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data } = await supabase.from('nret_users').select('id, full_name').eq('email', session.user.email).single();
        if (data) {
          setCashierId(data.id);
          setCashierName(data.full_name);
        } else {
          setCashierName(session.user.email);
        }
      }
    }
  };

  const fetchData = async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    try {
      const [prodRes, custRes] = await Promise.all([
        supabase.from('nret_products').select('*').gt('current_stock', 0).order('name', { ascending: true }),
        supabase.from('nret_customers').select('*').order('full_name', { ascending: true })
      ]);
      if (prodRes.error) throw prodRes.error;
      if (custRes.error) throw custRes.error;
      
      setProducts(prodRes.data || []);
      setCustomers(custRes.data || []);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleBarcodeScan = (e) => {
    if (e.key === 'Enter' && searchQuery.trim() !== '') {
      // Barcode scanners usually end with 'Enter'
      // Find exact SKU match first, or fallback to the only item in filtered list
      const exactMatch = products.find(p => p.sku.toLowerCase() === searchQuery.toLowerCase());
      
      if (exactMatch) {
        addToCart(exactMatch);
        setSearchQuery('');
      } else if (filteredProducts.length === 1) {
        addToCart(filteredProducts[0]);
        setSearchQuery('');
      } else {
        alert("Barang tidak ditemukan atau nama terlalu umum!");
      }
      
      // Keep focus on input for next scan
      if (searchInputRef.current) {
        searchInputRef.current.focus();
      }
    }
  };

  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      if (existing.qty >= product.current_stock) {
        alert("Stok tidak mencukupi!");
        return;
      }
      setCart(cart.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
  };

  const updateCartQty = (id, delta) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        if (newQty > item.current_stock) {
          alert("Stok tidak mencukupi!");
          return item;
        }
        return { ...item, qty: newQty };
      }
      return item;
    }).filter(item => item.qty > 0));
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const handleApplyPromo = async () => {
    if (!promoCodeInput.trim()) return;
    setPromoLoading(true);
    setPromoError('');
    try {
      const { data, error } = await supabase
        .from('nret_promos')
        .select('*')
        .eq('promo_code', promoCodeInput.trim().toUpperCase())
        .single();
      
      if (error || !data) throw new Error("Kode promo tidak ditemukan.");
      if (!data.is_active) throw new Error("Promo sudah tidak aktif.");
      
      const now = new Date();
      if (data.start_date && new Date(data.start_date) > now) throw new Error("Promo belum dimulai.");
      if (data.end_date && new Date(data.end_date) < now) throw new Error("Promo sudah kedaluwarsa.");

      setAppliedPromo(data);
      setPromoCodeInput('');
    } catch (err) {
      setPromoError(err.message);
      setAppliedPromo(null);
    } finally {
      setPromoLoading(false);
    }
  };

  const subTotal = cart.reduce((sum, item) => sum + (item.selling_price * item.qty), 0);
  let discountAmount = 0;
  if (appliedPromo) {
    if (appliedPromo.discount_type === 'PERCENTAGE') {
      discountAmount = Math.floor(subTotal * (appliedPromo.discount_value / 100));
    } else {
      discountAmount = appliedPromo.discount_value;
    }
    if (discountAmount > subTotal) discountAmount = subTotal;
  }
  const totalAmount = subTotal - discountAmount;
  const changeAmount = amountPaid ? Math.max(0, parseInt(amountPaid, 10) - totalAmount) : 0;

  const handleCheckout = async () => {
    if (cart.length === 0) return alert("Keranjang kosong!");
    if (paymentMethod === 'Tunai' && (parseInt(amountPaid, 10) || 0) < totalAmount) {
      return alert("Uang pembayaran kurang!");
    }
    if (!isSupabaseConfigured) return;

    setIsProcessing(true);
    try {
      const receiptNumber = 'TRX-' + Date.now();
      
      // 1. Insert Transaction Header
      const { data: trxData, error: trxError } = await supabase
        .from('nret_transactions')
        .insert([{
          receipt_number: receiptNumber,
          cashier_id: cashierId,
          cashier_name: cashierName || 'Kasir',
          customer_id: selectedCustomer || null,
          payment_method: paymentMethod,
          total_amount: totalAmount,
          amount_paid: parseInt(amountPaid, 10) || totalAmount,
          change_amount: changeAmount,
          discount_amount: discountAmount,
          promo_id: appliedPromo ? appliedPromo.id : null,
          promo_code: appliedPromo ? appliedPromo.promo_code : null,
          status: 'Lunas'
        }])
        .select()
        .single();
        
      if (trxError) throw trxError;

      // 2. Insert Transaction Items & Update Stock (Using Promise.all for speed)
      const itemsToInsert = cart.map(item => ({
        transaction_id: trxData.id,
        product_id: item.id,
        product_sku: item.sku,
        product_name: item.name,
        quantity: item.qty,
        price_at_time: item.selling_price,
        subtotal: item.selling_price * item.qty
      }));

      const { error: itemsError } = await supabase.from('nret_transaction_items').insert(itemsToInsert);
      if (itemsError) throw itemsError;

      // 3. Update stock & Log inventory (Simulated atomicity via frontend batch)
      const stockUpdates = cart.map(item => 
        supabase.from('nret_products').update({ current_stock: item.current_stock - item.qty }).eq('id', item.id)
      );
      
      const logInserts = cart.map(item => ({
        product_id: item.id,
        change_type: 'Outbound (Keluar/Terjual)',
        quantity_changed: -item.qty,
        previous_stock: item.current_stock,
        new_stock: item.current_stock - item.qty,
        notes: `Penjualan ${receiptNumber}`,
        staff_id: cashierId,
        staff_name: cashierName || 'Kasir'
      }));
      
      const updateResponses = await Promise.all([
        ...stockUpdates,
        supabase.from('nret_inventory_logs').insert(logInserts)
      ]);
      
      // 4. Update customer loyalty points if a customer is selected
      if (selectedCustomer) {
        const cust = customers.find(c => c.id === selectedCustomer);
        if (cust) {
          const pointsEarned = Math.floor(totalAmount / 1000); // 1 point per 1000 Rp
          await supabase.from('nret_customers').update({ loyalty_points: cust.loyalty_points + pointsEarned }).eq('id', selectedCustomer);
        }
      }

      setLastReceipt(trxData.receipt_number);
      setCheckoutSuccess(true);
      setCart([]);
      setAmountPaid('');
      setSelectedCustomer(null);
      setPaymentMethod('Tunai');
      setAppliedPromo(null);
      fetchData(); // Refresh product stocks
    } catch (err) {
      alert("Checkout gagal: " + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  if (checkoutSuccess) {
    return (
      <NearRetailLayout>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '80vh', textAlign: 'center' }}>
          <div style={{ background: '#dcfce7', padding: '24px', borderRadius: '50%', marginBottom: '24px', color: '#16a34a' }}>
            <CheckCircle2 size={64} />
          </div>
          <h2 style={{ fontSize: '2rem', margin: '0 0 8px', color: '#1e293b' }}>Transaksi Berhasil!</h2>
          <p style={{ fontSize: '1.2rem', color: '#64748b', marginBottom: '32px' }}>Nomor Struk: <b>{lastReceipt}</b></p>
          <div style={{ display: 'flex', gap: '16px' }}>
            <button onClick={() => setCheckoutSuccess(false)} style={{ padding: '12px 24px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer' }}>
              Kembali ke POS
            </button>
            <button style={{ padding: '12px 24px', background: 'white', color: '#2563eb', border: '2px solid #2563eb', borderRadius: '8px', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Receipt size={20} /> Cetak Struk
            </button>
          </div>
        </div>
      </NearRetailLayout>
    );
  }

  return (
    <NearRetailLayout>
      <div style={{ display: 'flex', gap: '24px', height: 'calc(100vh - 120px)' }}>
        
        {/* Left Side: Product Catalog */}
        <div style={{ flex: '2', display: 'flex', flexDirection: 'column', background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
            <h2 style={{ margin: '0 0 16px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
              Katalog Produk <Barcode size={24} color="#64748b" />
            </h2>
            <div>
              <div style={{ position: 'relative' }}>
                <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={20} />
                <input 
                  ref={searchInputRef}
                  autoFocus
                  type="text" 
                  placeholder="Scan barcode dengan alat, atau ketik nama..." 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={handleBarcodeScan}
                  style={{ width: '100%', padding: '12px 12px 12px 40px', borderRadius: '8px', border: '2px solid #3b82f6', fontSize: '1rem', boxSizing: 'border-box', boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)' }}
                />
              </div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '8px' }}>Alat scan akan otomatis menekan 'Enter'.</div>
            </div>
          </div>
          
          <div style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>Memuat produk...</div>
            ) : filteredProducts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>Produk tidak ditemukan atau stok kosong.</div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 200px), 1fr))', gap: '16px' }}>
                {filteredProducts.map(p => (
                  <div 
                    key={p.id} 
                    onClick={() => addToCart(p)}
                    style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', cursor: 'pointer', transition: 'border-color 0.2s', ':hover': { borderColor: '#2563eb' } }}
                  >
                    <div style={{ fontSize: '0.8rem', color: '#64748b', fontFamily: 'monospace', marginBottom: '4px' }}>{p.sku}</div>
                    <h4 style={{ margin: '0 0 8px', fontSize: '1.1rem', color: '#0f172a' }}>{p.name}</h4>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontWeight: 'bold', color: '#16a34a' }}>Rp {p.selling_price.toLocaleString('id-ID')}</div>
                      <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Sisa: {p.current_stock}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Cart / Checkout */}
        <div style={{ flex: '1', display: 'flex', flexDirection: 'column', background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <ShoppingCart size={24} color="#2563eb" />
            <h2 style={{ margin: 0, color: '#1e293b' }}>Keranjang</h2>
          </div>

          <div style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
            {cart.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#94a3b8', marginTop: '60px' }}>Keranjang masih kosong</div>
            ) : (
              cart.map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '16px', marginBottom: '16px', borderBottom: '1px dashed #e2e8f0' }}>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ margin: '0 0 4px', color: '#0f172a' }}>{item.name}</h4>
                    <div style={{ color: '#64748b', fontSize: '0.9rem' }}>Rp {item.selling_price.toLocaleString('id-ID')}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #cbd5e1', borderRadius: '6px' }}>
                      <button onClick={() => updateCartQty(item.id, -1)} style={{ padding: '4px 8px', background: 'none', border: 'none', cursor: 'pointer' }}><Minus size={14} /></button>
                      <span style={{ padding: '0 8px', fontWeight: 'bold' }}>{item.qty}</span>
                      <button onClick={() => updateCartQty(item.id, 1)} style={{ padding: '4px 8px', background: 'none', border: 'none', cursor: 'pointer' }}><Plus size={14} /></button>
                    </div>
                    <div style={{ fontWeight: 'bold', width: '80px', textAlign: 'right' }}>
                      Rp {(item.selling_price * item.qty).toLocaleString('id-ID')}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div style={{ background: '#f8fafc', padding: '20px', borderTop: '1px solid #e2e8f0' }}>
            <div style={{ marginBottom: '16px', background: '#eff6ff', padding: '16px', borderRadius: '12px', border: '1px solid #bfdbfe' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#1e3a8a', fontSize: '0.95rem', fontWeight: 'bold' }}>
                <Tags size={16} /> Kode Promo
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input 
                  type="text" 
                  value={promoCodeInput} 
                  onChange={e => setPromoCodeInput(e.target.value.toUpperCase())}
                  placeholder="Masukkan kode diskon..."
                  style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #93c5fd', outline: 'none' }}
                  disabled={appliedPromo !== null}
                />
                {!appliedPromo ? (
                  <button onClick={handleApplyPromo} disabled={promoLoading} style={{ padding: '10px 16px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                    {promoLoading ? 'Cek...' : 'Pakai'}
                  </button>
                ) : (
                  <button onClick={() => setAppliedPromo(null)} style={{ padding: '10px 16px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                    Hapus
                  </button>
                )}
              </div>
              {promoError && <div style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '8px' }}>{promoError}</div>}
              {appliedPromo && (
                <div style={{ color: '#16a34a', fontSize: '0.9rem', marginTop: '8px', fontWeight: 'bold' }}>
                  ✓ Promo '{appliedPromo.promo_code}' aktif! ({appliedPromo.discount_type === 'PERCENTAGE' ? `${appliedPromo.discount_value}%` : `Rp ${appliedPromo.discount_value.toLocaleString('id-ID')}`})
                </div>
              )}
            </div>

            <div style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#475569', fontSize: '0.9rem' }}>
                <UserCheck size={16} /> Member (Opsional)
              </div>
              <select 
                value={selectedCustomer || ''} 
                onChange={e => setSelectedCustomer(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
              >
                <option value="">-- Bukan Member --</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.full_name} ({c.member_code})</option>)}
              </select>
            </div>

            <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: '16px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '1rem', color: '#64748b' }}>
                <span>Subtotal</span>
                <span>Rp {subTotal.toLocaleString('id-ID')}</span>
              </div>
              {discountAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '1rem', color: '#ef4444', fontWeight: 'bold' }}>
                  <span>Diskon Promo</span>
                  <span>- Rp {discountAmount.toLocaleString('id-ID')}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', fontSize: '1.4rem' }}>
                <span style={{ color: '#0f172a', fontWeight: 'bold' }}>Total Belanja</span>
                <span style={{ fontWeight: '900', color: '#2563eb' }}>Rp {totalAmount.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.8rem', color: '#64748b' }}>Metode</label>
                <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                  <option value="Tunai">Tunai</option>
                  <option value="Kartu Debit">Debit</option>
                  <option value="QRIS">QRIS</option>
                </select>
              </div>
              {paymentMethod === 'Tunai' && (
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.8rem', color: '#64748b' }}>Dibayar (Rp)</label>
                  <input type="number" value={amountPaid} onChange={e => setAmountPaid(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                </div>
              )}
            </div>

            {paymentMethod === 'Tunai' && amountPaid && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px', fontSize: '1rem' }}>
                <span style={{ color: '#64748b' }}>Kembalian</span>
                <span style={{ fontWeight: 'bold', color: changeAmount > 0 ? '#16a34a' : '#0f172a' }}>Rp {changeAmount.toLocaleString('id-ID')}</span>
              </div>
            )}

            <button 
              onClick={handleCheckout}
              disabled={cart.length === 0 || isProcessing}
              style={{ width: '100%', padding: '16px', background: cart.length === 0 ? '#cbd5e1' : '#2563eb', color: 'white', border: 'none', borderRadius: '12px', fontSize: '1.2rem', fontWeight: 'bold', cursor: cart.length === 0 || isProcessing ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
            >
              {isProcessing ? <Loader2 size={24} style={{ animation: 'spin 1s linear infinite' }} /> : 'Bayar Sekarang'}
            </button>
          </div>
        </div>

      </div>
    </NearRetailLayout>
  );
}
