import React, { useState, useEffect } from 'react';
import { ShoppingCart, Plus, Minus, ChefHat, CheckCircle, Store, X, User, Hash, MapPin, Clock, UtensilsCrossed, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';

const DEFAULT_MENUS = [
  { id: 1, name: 'Nasi Goreng Spesial', price: 25000, category: 'Makanan', isAvailable: true },
  { id: 2, name: 'Mie Goreng Seafood', price: 30000, category: 'Makanan', isAvailable: true },
  { id: 3, name: 'Es Teh Manis', price: 5000, category: 'Minuman', isAvailable: true },
  { id: 4, name: 'Es Jeruk', price: 8000, category: 'Minuman', isAvailable: true },
];

export default function CustomerMenu() {
  const [appState, setAppState] = useState('WELCOME'); // 'WELCOME', 'MENU', 'TRACKING'
  
  // Welcome State
  const [customerName, setCustomerName] = useState('');
  const [orderType, setOrderType] = useState('Dine-in'); // 'Dine-in' or 'Takeaway'
  const [tableNumber, setTableNumber] = useState('');
  const [availableTables, setAvailableTables] = useState([]);
  
  // Tracking State
  const [currentOrder, setCurrentOrder] = useState(null);

  // Menu & Cart State
  const [menus, setMenus] = useState([]);
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [restoInfo, setRestoInfo] = useState({ restoName: 'NearResto' });

  useEffect(() => {
    fetchData();

    // Load resto info
    const savedSettings = localStorage.getItem('nr_mock_settings');
    if (savedSettings) {
      setRestoInfo(JSON.parse(savedSettings));
    }
  }, []);

  const fetchData = async () => {
    try {
      // 1. Fetch Menus
      const { data: menuData, error: menuErr } = await supabase
        .from('nr_menus')
        .select('*')
        .eq('is_available', true)
        .order('name');
      
      if (menuErr) throw menuErr;
      if (menuData && menuData.length > 0) {
        setMenus(menuData.map(m => ({...m, isAvailable: m.is_available})));
      } else {
        setMenus(DEFAULT_MENUS);
      }

      // 2. Fetch Tables
      const { data: tableData, error: tableErr } = await supabase
        .from('nr_tables')
        .select('table_number')
        .eq('status', 'Tersedia')
        .order('table_number');

      if (tableErr) throw tableErr;
      if (tableData && tableData.length > 0) {
        setAvailableTables(tableData.map(t => t.table_number));
      } else {
        setAvailableTables(["Meja 1", "Meja 2", "Meja 3", "Meja 4", "Meja 5"]);
      }
    } catch (err) {
      console.error("Gagal load Supabase data:", err);
      // Fallback local
      const savedMenus = localStorage.getItem('nr_mock_menus');
      if (savedMenus) setMenus(JSON.parse(savedMenus).filter(m => m.isAvailable));
      else setMenus(DEFAULT_MENUS);
      
      const savedTables = localStorage.getItem('nr_mock_tables');
      if (savedTables) setAvailableTables(JSON.parse(savedTables));
      else setAvailableTables(["Meja 1", "Meja 2"]);
    }
  };

  // Polling for live tracking
  useEffect(() => {
    let interval;
    if (appState === 'TRACKING' && currentOrder?.id) {
      interval = setInterval(async () => {
        try {
          const { data: orderData } = await supabase
            .from('nr_orders')
            .select('*')
            .eq('id', currentOrder.id)
            .single();
            
          const { data: itemsData } = await supabase
            .from('nr_order_items')
            .select('*')
            .eq('order_id', currentOrder.id);
            
          if (orderData) {
            setCurrentOrder({ ...orderData, items: itemsData || [], total: orderData.total_amount });
          }
        } catch (err) {
          console.error("Live tracking error", err);
        }
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [appState, currentOrder?.id]);

  const handleStartOrder = () => {
    if (!customerName.trim()) {
      alert("Mohon masukkan nama Anda.");
      return;
    }
    if (orderType === 'Dine-in' && !tableNumber.trim()) {
      alert("Mohon masukkan nomor meja Anda.");
      return;
    }
    setAppState('MENU');
  };

  const addToCart = (menu) => {
    setCart(prev => {
      const existing = prev.find(item => item.menuId === menu.id);
      if (existing) {
        return prev.map(item => item.menuId === menu.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { menuId: menu.id, name: menu.name, price: menu.price, quantity: 1, notes: '' }];
    });
  };

  const updateQuantity = (menuId, delta) => {
    setCart(prev => prev.map(item => {
      if (item.menuId === menuId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const updateNotes = (menuId, notes) => {
    setCart(prev => prev.map(item => item.menuId === menuId ? { ...item, notes } : item));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSubmitOrder = async () => {
    if (cart.length === 0) {
      alert("Keranjang pesanan masih kosong.");
      return;
    }

    try {
      let orderId = currentOrder?.id;
      let newTotal = cartTotal;

      if (currentOrder) {
        newTotal += currentOrder.total_amount || currentOrder.total || 0;
        
        const { error: updateErr } = await supabase
          .from('nr_orders')
          .update({ total_amount: newTotal })
          .eq('id', orderId);
        
        if (updateErr) throw updateErr;
      } else {
        // Generate new order
        let targetTableId = null;
        if (orderType === 'Dine-in') {
          const { data: tableData } = await supabase.from('nr_tables').select('id').eq('table_number', tableNumber).single();
          if (tableData) targetTableId = tableData.id;
        }

        const prefix = orderType === 'Takeaway' ? 'TA' : 'DI';
        const { count } = await supabase.from('nr_orders').select('*', { count: 'exact', head: true });
        const queueNumber = `${prefix}-${String((count || 0) + 1).padStart(3, '0')}`;

        const { data: orderData, error: orderErr } = await supabase.from('nr_orders').insert({
          queue_number: queueNumber,
          customer_name: customerName,
          order_type: orderType,
          table_id: targetTableId,
          table_number: orderType === 'Dine-in' ? tableNumber : 'Takeaway',
          status: 'Menunggu',
          total_amount: newTotal
        }).select().single();

        if (orderErr) throw orderErr;
        orderId = orderData.id;
        setCurrentOrder({ ...orderData, total: newTotal, items: [] });
      }

      // Insert items
      const itemsToInsert = cart.map(item => ({
        order_id: orderId,
        menu_id: typeof item.menuId === 'number' ? null : item.menuId, // handle mock id (number) vs uuid
        menu_name: item.name,
        quantity: item.quantity,
        price_at_time: item.price,
        notes: item.notes,
        status: 'Antre'
      }));

      const { error: itemsErr } = await supabase.from('nr_order_items').insert(itemsToInsert);
      if (itemsErr) throw itemsErr;

      setCart([]);
      setShowCart(false);
      setAppState('TRACKING');
    } catch (err) {
      console.error(err);
      alert("Gagal mengirim pesanan ke dapur (Supabase Error).");
    }
  };

  // --- RENDER WELCOME SCREEN ---
  if (appState === 'WELCOME') {
    return (
      <div style={{ background: '#f8fafc', minHeight: '100vh', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif' }}>
        <div style={{ background: 'white', padding: '32px 24px', borderRadius: '24px', width: '100%', maxWidth: '400px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
            <div style={{ background: '#db2777', color: 'white', padding: '16px', borderRadius: '16px' }}>
              <Store size={48} />
            </div>
          </div>
          <h1 style={{ margin: '0 0 8px', textAlign: 'center', color: '#0f172a', fontSize: '1.5rem' }}>Selamat Datang!</h1>
          <p style={{ textAlign: 'center', color: '#64748b', marginBottom: '32px', fontSize: '0.9rem' }}>
            Silakan lengkapi data pesanan Anda untuk melanjutkan ke E-Menu {restoInfo.restoName}.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Tipe Pesanan Toggle */}
            <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: '12px', padding: '4px' }}>
              <button 
                onClick={() => setOrderType('Dine-in')}
                style={{ flex: 1, padding: '12px', borderRadius: '10px', border: 'none', background: orderType === 'Dine-in' ? 'white' : 'transparent', color: orderType === 'Dine-in' ? '#db2777' : '#64748b', fontWeight: 'bold', cursor: 'pointer', boxShadow: orderType === 'Dine-in' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none', transition: 'all 0.2s' }}
              >
                Makan di Tempat
              </button>
              <button 
                onClick={() => setOrderType('Takeaway')}
                style={{ flex: 1, padding: '12px', borderRadius: '10px', border: 'none', background: orderType === 'Takeaway' ? 'white' : 'transparent', color: orderType === 'Takeaway' ? '#db2777' : '#64748b', fontWeight: 'bold', cursor: 'pointer', boxShadow: orderType === 'Takeaway' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none', transition: 'all 0.2s' }}
              >
                Dibungkus
              </button>
            </div>

            {/* Nama Pelanggan */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', color: '#1e293b', marginBottom: '8px', fontSize: '0.9rem' }}>
                <User size={16} /> Nama Pemesan
              </label>
              <input 
                type="text" 
                placeholder="Contoh: Budi" 
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '1rem', boxSizing: 'border-box' }}
              />
            </div>

            {/* Nomor Meja (Hanya Dine-in) */}
            {orderType === 'Dine-in' && (
              <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', color: '#1e293b', marginBottom: '8px', fontSize: '0.9rem' }}>
                  <MapPin size={16} /> Nomor Meja
                </label>
                <select 
                  value={tableNumber}
                  onChange={e => setTableNumber(e.target.value)}
                  style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '1rem', boxSizing: 'border-box', appearance: 'none', background: 'white' }}
                >
                  <option value="" disabled>-- Pilih Meja Anda --</option>
                  {availableTables.map((table, i) => (
                    <option key={i} value={table}>{table}</option>
                  ))}
                </select>
              </div>
            )}

            <button 
              onClick={handleStartOrder}
              style={{ marginTop: '12px', width: '100%', padding: '16px', background: '#db2777', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 'bold', fontSize: '1.1rem', cursor: 'pointer', boxShadow: '0 4px 12px rgba(219, 39, 119, 0.3)' }}
            >
              Lihat Menu & Pesan
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- RENDER LIVE TRACKING SCREEN ---
  if (appState === 'TRACKING' && currentOrder) {
    const isCompleted = currentOrder.status === 'Selesai';
    
    return (
      <div style={{ background: '#f8fafc', minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: 'sans-serif' }}>
        <header style={{ background: 'white', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ background: '#db2777', color: 'white', padding: '8px', borderRadius: '8px' }}><Store size={24} /></div>
          <div>
            <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.2rem' }}>Status Pesanan</h2>
            <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem' }}>{restoInfo.restoName}</p>
          </div>
        </header>

        <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ background: 'white', padding: '32px 24px', borderRadius: '24px', width: '100%', maxWidth: '400px', boxShadow: '0 4px 6px rgba(0,0,0,0.02)', textAlign: 'center', marginBottom: '20px' }}>
            
            {isCompleted ? (
              <CheckCircle size={64} color="#16a34a" style={{ margin: '0 auto 16px' }} />
            ) : (
              <Clock size={64} color="#db2777" style={{ margin: '0 auto 16px', animation: 'pulse 2s infinite' }} />
            )}
            
            <p style={{ margin: '0 0 8px', color: '#64748b', fontSize: '0.9rem' }}>Nomor Antrean Anda</p>
            <h1 style={{ margin: '0 0 8px', fontSize: '3rem', color: '#0f172a', letterSpacing: '2px' }}>{currentOrder.queueNumber}</h1>
            <p style={{ margin: '0 0 24px', color: '#1e293b', fontWeight: 'bold', fontSize: '1.1rem' }}>Atas Nama: {currentOrder.customerName}</p>

            <div style={{ background: '#f1f5f9', padding: '16px', borderRadius: '16px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ color: '#64748b' }}>Tipe Pesanan</span>
                <span style={{ fontWeight: 'bold', color: '#0f172a' }}>{currentOrder.orderType}</span>
              </div>
              {currentOrder.orderType === 'Dine-in' && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ color: '#64748b' }}>Nomor Meja</span>
                  <span style={{ fontWeight: 'bold', color: '#0f172a' }}>{currentOrder.table}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed #cbd5e1', paddingTop: '12px' }}>
                <span style={{ color: '#64748b' }}>Status Dapur</span>
                <span style={{ fontWeight: 'bold', color: isCompleted ? '#16a34a' : '#d97706' }}>{currentOrder.status}</span>
              </div>
            </div>

            <div style={{ fontSize: '0.9rem', color: '#64748b', lineHeight: '1.5' }}>
              {currentOrder.orderType === 'Dine-in' 
                ? "Silakan bersantai di meja Anda, pelayan kami akan mengantarkan hidangan segera setelah siap."
                : "Pesanan Anda sedang disiapkan. Mohon tunggu di area tunggu/kasir hingga nomor Anda dipanggil."}
            </div>
          </div>

          {!isCompleted && (
            <button 
              onClick={() => setAppState('MENU')}
              style={{ background: 'transparent', color: '#db2777', border: '2px solid #db2777', padding: '12px 24px', borderRadius: '12px', fontWeight: 'bold', fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Plus size={20} /> Tambah Pesanan Lain
            </button>
          )}
        </div>
        
        <style>{`
          @keyframes pulse {
            0% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.1); opacity: 0.7; }
            100% { transform: scale(1); opacity: 1; }
          }
        `}</style>
      </div>
    );
  }

  // --- RENDER MENU SCREEN ---
  return (
    <div style={{ background: '#f1f5f9', minHeight: '100vh', paddingBottom: '80px', fontFamily: 'sans-serif' }}>
      {/* Header Publik */}
      <header style={{ background: 'white', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {currentOrder && (
            <button onClick={() => setAppState('TRACKING')} style={{ background: 'none', border: 'none', color: '#db2777', cursor: 'pointer', padding: 0, display: 'flex' }}>
              <ArrowLeft size={24} />
            </button>
          )}
          <div style={{ background: '#db2777', color: 'white', padding: '8px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Store size={24} />
          </div>
          <div>
            <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.2rem' }}>{restoInfo.restoName}</h2>
            <p style={{ margin: 0, color: '#64748b', fontSize: '0.75rem' }}>
              {customerName} • {orderType} {orderType === 'Dine-in' ? `(Meja ${tableNumber})` : ''}
            </p>
          </div>
        </div>
      </header>

      {/* Menu List */}
      <div style={{ padding: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 160px), 1fr))', gap: '16px' }}>
        {menus.map(menu => {
          const cartItem = cart.find(c => c.menuId === menu.id);
          return (
            <div key={menu.id} style={{ background: 'white', borderRadius: '16px', padding: '16px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column' }}>
              <div style={{ background: menu.category === 'Makanan' ? '#fef3c7' : '#e0f2fe', width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                {menu.category === 'Makanan' ? <UtensilsCrossed size={20} color="#b45309" /> : <ChefHat size={20} color="#0369a1" />}
              </div>
              <h3 style={{ margin: '0 0 8px', fontSize: '1rem', color: '#1e293b', lineHeight: '1.3' }}>{menu.name}</h3>
              <div style={{ color: '#059669', fontWeight: 'bold', marginBottom: '16px', fontSize: '0.95rem' }}>Rp {menu.price.toLocaleString()}</div>
              
              <div style={{ marginTop: 'auto' }}>
                {!cartItem ? (
                  <button 
                    onClick={() => addToCart(menu)}
                    style={{ width: '100%', padding: '10px', background: '#fdf2f8', color: '#db2777', border: '1px solid #fbcfe8', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s' }}
                  >
                    Tambah
                  </button>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#db2777', borderRadius: '10px', padding: '4px' }}>
                    <button onClick={() => updateQuantity(menu.id, -1)} style={{ padding: '8px', background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}><Minus size={16} /></button>
                    <span style={{ fontWeight: 'bold', color: 'white' }}>{cartItem.quantity}</span>
                    <button onClick={() => updateQuantity(menu.id, 1)} style={{ padding: '8px', background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}><Plus size={16} /></button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating Cart Button */}
      {cartItemCount > 0 && (
        <div style={{ position: 'fixed', bottom: '20px', left: '20px', right: '20px', zIndex: 20 }}>
          <button 
            onClick={() => setShowCart(true)}
            style={{ width: '100%', padding: '16px', background: '#0f172a', color: 'white', border: 'none', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', boxShadow: '0 8px 16px rgba(15, 23, 42, 0.3)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', fontSize: '1.1rem' }}>
              <ShoppingCart size={24} /> {cartItemCount} Item
            </div>
            <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
              Rp {cartTotal.toLocaleString()}
            </div>
          </button>
        </div>
      )}

      {/* Cart Drawer / Modal */}
      {showCart && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', zIndex: 100, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', backdropFilter: 'blur(2px)' }}>
          <div style={{ background: 'white', width: '100%', maxHeight: '85vh', borderTopLeftRadius: '24px', borderTopRightRadius: '24px', display: 'flex', flexDirection: 'column', overflow: 'hidden', animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}>
            <div style={{ padding: '24px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#0f172a' }}>Keranjang Pesanan</h3>
              <button onClick={() => setShowCart(false)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            
            <div style={{ padding: '20px', overflowY: 'auto', flex: 1 }}>
              {cart.map(item => (
                <div key={item.menuId} style={{ marginBottom: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div>
                      <div style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '1.05rem', marginBottom: '4px' }}>{item.name}</div>
                      <div style={{ color: '#059669', fontSize: '0.95rem' }}>Rp {item.price.toLocaleString()}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: '#f8fafc', borderRadius: '10px', padding: '4px', border: '1px solid #e2e8f0' }}>
                      <button onClick={() => updateQuantity(item.menuId, -1)} style={{ padding: '6px', background: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}><Minus size={16} /></button>
                      <span style={{ fontWeight: 'bold', fontSize: '1rem', width: '20px', textAlign: 'center' }}>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.menuId, 1)} style={{ padding: '6px', background: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}><Plus size={16} /></button>
                    </div>
                  </div>
                  <input 
                    type="text" 
                    placeholder="Catatan khusus (contoh: pedas, es dipisah)" 
                    value={item.notes}
                    onChange={e => updateNotes(item.menuId, e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.9rem', boxSizing: 'border-box', background: '#f8fafc', color: '#334155' }}
                  />
                </div>
              ))}

              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '16px', marginTop: '24px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', color: '#64748b', fontSize: '1rem' }}>
                  <span>Total Item</span>
                  <span style={{ fontWeight: 'bold', color: '#1e293b' }}>{cartItemCount} Porsi</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', color: '#0f172a', fontSize: '1.25rem', paddingTop: '12px', borderTop: '1px dashed #cbd5e1' }}>
                  <span>Total Harga</span>
                  <span>Rp {cartTotal.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div style={{ padding: '20px', borderTop: '1px solid #f1f5f9', background: 'white' }}>
              <button 
                onClick={handleSubmitOrder}
                style={{ width: '100%', padding: '16px', background: '#db2777', color: 'white', border: 'none', borderRadius: '16px', fontWeight: 'bold', fontSize: '1.15rem', cursor: 'pointer', boxShadow: '0 4px 12px rgba(219, 39, 119, 0.3)' }}
              >
                Kirim Pesanan ke Dapur
              </button>
            </div>
          </div>
        </div>
      )}
      
      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
