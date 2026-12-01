import React, { useState, useEffect } from 'react';
import NearRestoLayout from '../../components/layout/NearRestoLayout';
import { Plus, Check, Clock, ChefHat, Info } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

const MOCK_MENUS = [
  { id: 1, name: 'Nasi Goreng Spesial', price: 25000, category: 'Makanan' },
  { id: 2, name: 'Mie Goreng Seafood', price: 30000, category: 'Makanan' },
  { id: 3, name: 'Es Teh Manis', price: 5000, category: 'Minuman' },
  { id: 4, name: 'Es Jeruk', price: 8000, category: 'Minuman' },
];

export default function NearRestoPesanan() {
  const [role, setRole] = useState('Pelayan');
  const [userName, setUserName] = useState('');
  const [orders, setOrders] = useState([]);
  const [availableMenus, setAvailableMenus] = useState([]);
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [newOrderItems, setNewOrderItems] = useState([]);

  useEffect(() => {
    const r = localStorage.getItem('nearresto_role') || 'Pelayan';
    const n = localStorage.getItem('nearresto_name') || r;
    setRole(r);
    setUserName(n);
    
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Load Menus
      const { data: menuData } = await supabase.from('nr_menus').select('*').eq('is_available', true);
      if (menuData) setAvailableMenus(menuData.map(m => ({ ...m, isAvailable: m.is_available })));
      else setAvailableMenus(MOCK_MENUS);

      // Load Tables
      const { data: tableData } = await supabase.from('nr_tables').select('table_number, id').order('table_number');
      if (tableData) setTables(tableData.map(t => t.table_number));
      else setTables(["Meja 1", "Meja 2", "Meja 3"]);

      // Load Orders (active)
      const { data: ordersData } = await supabase
        .from('nr_orders')
        .select(`
          *,
          nr_order_items (*)
        `)
        .neq('status', 'Lunas')
        .order('order_time', { ascending: false });

      if (ordersData) {
        const mappedOrders = ordersData.map(o => ({
          id: o.id,
          queueNumber: o.queue_number,
          table: o.table_number,
          status: o.status,
          totalAmount: o.total_amount,
          items: o.nr_order_items ? o.nr_order_items.map(i => ({
            id: i.menu_id,
            name: i.menu_name,
            qty: i.quantity,
            price: i.price_at_time,
            notes: i.notes
          })) : []
        }));
        setOrders(mappedOrders);
      }
    } catch (err) {
      console.error("Gagal load Supabase data di Pesanan:", err);
      // Fallback
      const savedOrders = localStorage.getItem('nr_mock_orders');
      if (savedOrders) setOrders(JSON.parse(savedOrders));
    }
  };

  // ---------------- PELAYAN ACTIONS ----------------
  const handleOpenTable = (tableNum) => {
    // Cek jika meja sudah punya pesanan aktif (belum lunas)
    const existingOrder = orders.find(o => o.table === tableNum && o.status !== 'Lunas');
    if (existingOrder) {
      alert(`Meja ${tableNum} sudah memiliki pesanan aktif dengan status: ${existingOrder.status}`);
      return;
    }
    setSelectedTable(tableNum);
    setNewOrderItems([]);
    setShowOrderModal(true);
  };

  const addItemToOrder = (menu) => {
    setNewOrderItems(prev => {
      const exists = prev.find(i => i.id === menu.id);
      if (exists) {
        return prev.map(i => i.id === menu.id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { ...menu, qty: 1, notes: '' }];
    });
  };

  const submitOrder = async () => {
    if (newOrderItems.length === 0) return;
    const totalAmount = newOrderItems.reduce((sum, item) => sum + (item.price * item.qty), 0);
    
    try {
      // Cek table_id
      let tableId = null;
      const { data: tblData } = await supabase.from('nr_tables').select('id').eq('table_number', selectedTable).single();
      if (tblData) tableId = tblData.id;

      // Buat queue_number 
      const prefix = 'DI'; // Pelayan selalu Dine-in
      const { count } = await supabase.from('nr_orders').select('*', { count: 'exact', head: true });
      const queueNumber = `${prefix}-${String((count || 0) + 1).padStart(3, '0')}`;

      // Insert Order
      const { data: orderData, error: orderErr } = await supabase.from('nr_orders').insert({
        queue_number: queueNumber,
        customer_name: 'Guest',
        order_type: 'Dine-in',
        table_id: tableId,
        table_number: selectedTable,
        status: 'Menunggu',
        total_amount: totalAmount
      }).select().single();

      if (orderErr) throw orderErr;

      // Insert Items
      const itemsToInsert = newOrderItems.map(item => ({
        order_id: orderData.id,
        menu_id: typeof item.id === 'number' ? null : item.id,
        menu_name: item.name,
        quantity: item.qty,
        price_at_time: item.price,
        notes: item.notes,
        status: 'Antre'
      }));

      const { error: itemsErr } = await supabase.from('nr_order_items').insert(itemsToInsert);
      if (itemsErr) throw itemsErr;

      setShowOrderModal(false);
      fetchData(); // Refresh data
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan pesanan ke Supabase.");
    }
  };

  // ---------------- KOKI ACTIONS ----------------
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const { error } = await supabase.from('nr_orders').update({ status: newStatus }).eq('id', orderId);
      if (error) throw error;
      
      const updated = orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
      setOrders(updated);
    } catch (err) {
      console.error(err);
      alert("Gagal update status pesanan.");
    }
  };


  // ---------------- RENDERERS ----------------
  const renderPelayanView = () => {
    return (
      <div>
        <h2 style={{ marginBottom: '20px', color: '#1e293b' }}>Peta Meja (Input Pesanan)</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 150px), 1fr))', gap: '16px' }}>
          {tables.map(t => {
            const activeOrder = orders.find(o => o.table === t && o.status !== 'Lunas');
            const isAvailable = !activeOrder;
            
            return (
              <div 
                key={t}
                onClick={() => handleOpenTable(t)}
                style={{ 
                  background: isAvailable ? '#f8fafc' : (activeOrder.status === 'Siap' ? '#dcfce7' : '#fef3c7'),
                  border: `2px solid ${isAvailable ? '#cbd5e1' : (activeOrder.status === 'Siap' ? '#22c55e' : '#f59e0b')}`,
                  borderRadius: '12px',
                  padding: '24px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <h3 style={{ margin: '0 0 8px', fontSize: '1.5rem', color: '#0f172a' }}>{t}</h3>
                <span style={{ 
                  fontSize: '0.85rem', 
                  fontWeight: '600',
                  color: isAvailable ? '#64748b' : (activeOrder.status === 'Siap' ? '#15803d' : '#b45309')
                }}>
                  {isAvailable ? 'Kosong' : activeOrder.status}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderKokiView = () => {
    const activeOrders = orders.filter(o => o.status === 'Menunggu' || o.status === 'Diproses Dapur');
    
    if (activeOrders.length === 0) {
      return (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
          <ChefHat size={48} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
          <h3>Dapur Sedang Kosong</h3>
          <p>Belum ada pesanan baru yang masuk dari pelayan.</p>
        </div>
      );
    }

    return (
      <div>
        <h2 style={{ marginBottom: '20px', color: '#1e293b' }}>Kitchen Display System (KDS)</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: '20px' }}>
          {activeOrders.map(order => (
            <div key={order.id} style={{ 
              background: 'white', 
              borderRadius: '12px', 
              border: `2px solid ${order.status === 'Menunggu' ? '#ef4444' : '#f59e0b'}`,
              overflow: 'hidden',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
            }}>
              <div style={{ 
                background: order.status === 'Menunggu' ? '#fee2e2' : '#fef3c7',
                padding: '12px 16px',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <h3 style={{ margin: 0, color: order.status === 'Menunggu' ? '#b91c1c' : '#b45309' }}>
                  Meja {order.table}
                </h3>
                <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#475569' }}>
                  {new Date(order.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <div style={{ padding: '16px' }}>
                <ul style={{ margin: '0 0 20px', paddingLeft: '20px', color: '#1e293b' }}>
                  {order.items.map((item, idx) => (
                    <li key={idx} style={{ marginBottom: '8px', fontSize: '1.1rem' }}>
                      <b>{item.qty}x</b> {item.name}
                      {item.notes && <div style={{ fontSize: '0.9rem', color: '#dc2626', marginTop: '2px' }}>* Catatan: {item.notes}</div>}
                    </li>
                  ))}
                </ul>
                
                <div style={{ display: 'flex', gap: '12px' }}>
                  {order.status === 'Menunggu' && (
                    <button 
                      onClick={() => updateOrderStatus(order.id, 'Diproses Dapur')}
                      style={{ flex: 1, padding: '12px', background: '#f59e0b', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                      <Clock size={18} /> Mulai Masak
                    </button>
                  )}
                  {order.status === 'Diproses Dapur' && (
                    <button 
                      onClick={() => updateOrderStatus(order.id, 'Siap')}
                      style={{ flex: 1, padding: '12px', background: '#22c55e', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                      <Check size={18} /> Siap Disajikan
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <NearRestoLayout role={role} userName={userName}>
      {/* Jika Kasir atau Admin, tampilkan pemberitahuan */}
      {role !== 'Pelayan' && role !== 'Koki' && (
        <div style={{ background: '#e0f2fe', color: '#0369a1', padding: '16px', borderRadius: '8px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Info size={24} />
          <div>
            <h4 style={{ margin: '0 0 4px' }}>Mode Pemantauan</h4>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>Anda login sebagai <b>{role}</b>. Halaman pesanan utama biasanya digunakan oleh Pelayan dan Koki.</p>
          </div>
        </div>
      )}

      {role === 'Koki' ? renderKokiView() : renderPelayanView()}

      {/* Modal Pesanan Baru untuk Pelayan */}
      {showOrderModal && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="suite-modal-panel" style={{ background: 'white', width: '90%', maxWidth: '800px', borderRadius: '16px', display: 'flex', overflow: 'hidden', height: '80vh' }}>
            
            {/* Kiri: Daftar Menu */}
            <div style={{ flex: 2, borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0' }}>
                <h3 style={{ margin: 0 }}>Pilih Menu</h3>
              </div>
              <div style={{ padding: '20px', overflowY: 'auto', flex: 1 }}>
                <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  {availableMenus.length === 0 ? (
                    <div style={{ gridColumn: 'span 2', color: '#64748b' }}>Belum ada menu yang tersedia.</div>
                  ) : (
                    availableMenus.map(m => (
                      <div 
                        key={m.id} 
                        onClick={() => addItemToOrder(m)}
                        style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px', cursor: 'pointer', background: '#f8fafc' }}
                      >
                        <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{m.name}</div>
                        <div style={{ color: '#059669', fontSize: '0.9rem' }}>Rp {m.price.toLocaleString()}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Kanan: Ringkasan Pesanan */}
            <div style={{ flex: 1, background: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0', background: 'white' }}>
                <h3 style={{ margin: 0, color: '#d97706' }}>Meja {selectedTable}</h3>
              </div>
              <div style={{ padding: '20px', flex: 1, overflowY: 'auto' }}>
                {newOrderItems.length === 0 ? (
                  <p style={{ color: '#94a3b8', textAlign: 'center', marginTop: '40px' }}>Belum ada menu yang dipilih.</p>
                ) : (
                  newOrderItems.map(item => (
                    <div key={item.id} style={{ marginBottom: '16px', background: 'white', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ fontWeight: 'bold' }}>{item.qty}x {item.name}</span>
                        <span>Rp {(item.price * item.qty).toLocaleString()}</span>
                      </div>
                      <input 
                        type="text" 
                        placeholder="Catatan (opsional)..."
                        value={item.notes}
                        onChange={(e) => {
                          setNewOrderItems(prev => prev.map(i => i.id === item.id ? { ...i, notes: e.target.value } : i))
                        }}
                        style={{ width: '100%', padding: '6px', fontSize: '0.85rem', borderRadius: '4px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                      />
                    </div>
                  ))
                )}
              </div>
              <div style={{ padding: '20px', background: 'white', borderTop: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.2rem', marginBottom: '16px' }}>
                  <span>Total:</span>
                  <span>Rp {newOrderItems.reduce((s, i) => s + (i.price * i.qty), 0).toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button onClick={() => setShowOrderModal(false)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                    Batal
                  </button>
                  <button 
                    onClick={submitOrder} 
                    disabled={newOrderItems.length === 0}
                    style={{ flex: 2, padding: '12px', background: '#d97706', color: 'white', border: 'none', borderRadius: '8px', cursor: newOrderItems.length === 0 ? 'not-allowed' : 'pointer', fontWeight: 'bold', opacity: newOrderItems.length === 0 ? 0.5 : 1 }}
                  >
                    Kirim ke Dapur
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </NearRestoLayout>
  );
}
