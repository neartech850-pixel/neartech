import React, { useState, useEffect } from 'react';
import NearRestoLayout from '../../components/layout/NearRestoLayout';
import { Wallet, QrCode, CheckCircle, Search, Info } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export default function NearRestoKeuangan() {
  const [role, setRole] = useState('Kasir');
  const [userName, setUserName] = useState('');
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showQrisModal, setShowQrisModal] = useState(false);
  const [showCashModal, setShowCashModal] = useState(false);
  const [cashReceived, setCashReceived] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [settings, setSettings] = useState({ taxRate: 11, serviceCharge: 5, restoName: 'NearResto' });
  const [realQrisUrl, setRealQrisUrl] = useState(null);
  const [isGeneratingQris, setIsGeneratingQris] = useState(false);
  const [orderToPrint, setOrderToPrint] = useState(null);

  useEffect(() => {
    const r = localStorage.getItem('nearresto_role') || 'Kasir';
    const n = localStorage.getItem('nearresto_name') || r;
    setRole(r);
    setUserName(n);
    
    fetchOrders();

    // Load mock settings for taxes
    const savedSettings = localStorage.getItem('nr_mock_settings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('nr_orders')
        .select(`
          *,
          nr_order_items (*)
        `)
        .neq('status', 'Lunas')
        .order('order_time', { ascending: false });

      if (error) throw error;
      
      if (data) {
        const mapped = data.map(o => ({
          id: o.id,
          queueNumber: o.queue_number,
          table: o.table_number,
          status: o.status,
          totalAmount: o.total_amount,
          total: o.total_amount, // compatibility
          items: o.nr_order_items ? o.nr_order_items.map(i => ({
            id: i.menu_id,
            name: i.menu_name,
            qty: i.quantity,
            price: i.price_at_time
          })) : []
        }));
        setOrders(mapped);
      }
    } catch (err) {
      console.error("Gagal ambil data tagihan Supabase:", err);
      const saved = localStorage.getItem('nr_mock_orders');
      if (saved) setOrders(JSON.parse(saved));
    }
  };

  const handlePayQris = async () => {
    if (!selectedOrder) return;
    
    setPaymentSuccess(false);
    setShowQrisModal(true);
    setIsGeneratingQris(true);
    setRealQrisUrl(null);
    
    try {
      const totals = calculateTotals(selectedOrder.total || selectedOrder.totalAmount);
      // 1. Panggil Supabase Edge Function Anda
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      if (!supabaseUrl) throw new Error('Konfigurasi Supabase belum tersedia.');
      const response = await fetch(`${supabaseUrl.replace(/\/$/, '')}/functions/v1/midtrans-qris`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: selectedOrder.id,
          amount: totals.grandTotal
        })
      });

      const result = await response.json();
      
      if (result.actions && result.actions.length > 0) {
        // Ambil URL gambar QRIS dari Midtrans
        const qrAction = result.actions.find(a => a.name === 'generate-qr-code');
        if (qrAction) {
          setRealQrisUrl(qrAction.url);
        }
      } else {
        console.error("Midtrans Error:", result);
        alert("Gagal membuat QRIS (Lihat Console)");
      }
    } catch (err) {
      console.error(err);
      alert("Koneksi ke Edge Function gagal.");
    } finally {
      setIsGeneratingQris(false);
    }
    
    // Simulasi webhook / pembayaran sukses dalam 10 detik (Untuk Uji Coba)
    setTimeout(() => {
      setPaymentSuccess(true);
    }, 10000);
  };

  const handlePayCash = () => {
    if (!selectedOrder) return;
    setCashReceived('');
    setPaymentSuccess(false);
    setShowCashModal(true);
  };

  const handleProcessCashPayment = async () => {
    const totals = calculateTotals(selectedOrder.total || selectedOrder.totalAmount);
    const received = parseInt(cashReceived) || 0;
    if (received < totals.grandTotal) {
      alert("Uang yang diterima kurang dari total tagihan!");
      return;
    }
    
    try {
      // Update Order Status Lunas
      const { error: orderErr } = await supabase
        .from('nr_orders')
        .update({ 
          status: 'Lunas',
          paid_amount: totals.grandTotal 
        })
        .eq('id', selectedOrder.id);
      
      if (orderErr) throw orderErr;

      // Insert nr_payments
      const { error: payErr } = await supabase
        .from('nr_payments')
        .insert({
          order_id: selectedOrder.id,
          payment_method: 'Tunai',
          amount_paid: totals.grandTotal,
          status: 'Lunas'
        });

      if (payErr) throw payErr;

      setOrderToPrint(selectedOrder);
      setPaymentSuccess(true);
      fetchOrders(); // Refresh billable list
    } catch (err) {
      console.error(err);
      alert("Gagal memproses pembayaran ke Supabase.");
    }
  };

  const confirmCashSuccess = () => {
    setShowCashModal(false);
    setSelectedOrder(null);
    setTimeout(() => {
      window.print();
    }, 500);
  };

  const confirmPaymentSuccess = async () => {
    if (!selectedOrder) return;
    const totals = calculateTotals(selectedOrder.total || selectedOrder.totalAmount);
    
    try {
      // Update order status to Lunas
      const { error: orderErr } = await supabase
        .from('nr_orders')
        .update({ 
          status: 'Lunas',
          paid_amount: totals.grandTotal 
        })
        .eq('id', selectedOrder.id);
        
      if (orderErr) throw orderErr;

      // Insert nr_payments
      const { error: payErr } = await supabase
        .from('nr_payments')
        .insert({
          order_id: selectedOrder.id,
          payment_method: 'QRIS',
          amount_paid: totals.grandTotal,
          status: 'Lunas'
        });
        
      if (payErr) throw payErr;
      
      setShowQrisModal(false);
      setOrderToPrint(selectedOrder);
      fetchOrders(); // Refresh

      setTimeout(() => {
        window.print();
        setSelectedOrder(null);
        setOrderToPrint(null);
      }, 100);
    } catch (err) {
      console.error(err);
      alert("Gagal memproses Lunas QRIS ke Supabase.");
    }
  };

  const calculateTotals = (subtotal) => {
    const taxAmount = (subtotal * settings.taxRate) / 100;
    const serviceAmount = (subtotal * settings.serviceCharge) / 100;
    const grandTotal = subtotal + taxAmount + serviceAmount;
    return { subtotal, taxAmount, serviceAmount, grandTotal };
  };

  // ---------------- RENDERERS ----------------
  const renderKasirView = () => {
    const billableOrders = orders.filter(o => o.status !== 'Lunas');
    
    return (
      <div style={{ display: 'flex', gap: '24px', height: 'calc(100vh - 120px)' }}>
        {/* Kiri: Daftar Tagihan */}
        <div style={{ flex: 1, background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
            <h3 style={{ margin: 0, color: '#1e293b' }}>Daftar Tagihan Aktif</h3>
          </div>
          <div style={{ padding: '16px', overflowY: 'auto' }}>
            {billableOrders.length === 0 ? (
              <p style={{ color: '#94a3b8', textAlign: 'center', marginTop: '40px' }}>Tidak ada meja yang belum dibayar.</p>
            ) : (
              billableOrders.map(order => (
                <div 
                  key={order.id} 
                  onClick={() => setSelectedOrder(order)}
                  style={{ 
                    padding: '16px', 
                    border: `2px solid ${selectedOrder?.id === order.id ? '#0ea5e9' : '#e2e8f0'}`, 
                    borderRadius: '8px', 
                    marginBottom: '12px', 
                    cursor: 'pointer',
                    background: selectedOrder?.id === order.id ? '#f0f9ff' : 'white',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <h4 style={{ margin: '0 0 4px', fontSize: '1.2rem', color: '#0f172a' }}>Meja {order.table}</h4>
                    <span style={{ fontSize: '0.85rem', color: '#64748b' }}>{order.id} • Status: {order.status}</span>
                  </div>
                  <div style={{ fontWeight: 'bold', color: '#059669', fontSize: '1.1rem' }}>
                    Rp {calculateTotals(order.total || order.totalAmount).grandTotal.toLocaleString('id-ID', { maximumFractionDigits: 0 })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Kanan: Rincian & Pembayaran */}
        <div style={{ flex: 1, background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {selectedOrder ? (
            <>
              <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, color: '#1e293b' }}>Rincian Pembayaran</h3>
                <span style={{ background: '#e0e7ff', color: '#4f46e5', padding: '4px 12px', borderRadius: '999px', fontSize: '0.85rem', fontWeight: 'bold' }}>Meja {selectedOrder.table}</span>
              </div>
              <div style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
                <div style={{ borderBottom: '1px dashed #cbd5e1', paddingBottom: '16px', marginBottom: '16px' }}>
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#334155' }}>
                      <span>{item.qty}x {item.name}</span>
                      <span>Rp {(item.price * item.qty).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                
                {selectedOrder && (() => {
                  const subtotal = selectedOrder.total || selectedOrder.totalAmount;
                  const totals = calculateTotals(subtotal);
                  return (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', marginBottom: '8px' }}>
                        <span>Subtotal:</span>
                        <span>Rp {totals.subtotal.toLocaleString('id-ID', { maximumFractionDigits: 0 })}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', marginBottom: '8px' }}>
                        <span>PB1 ({settings.taxRate}%):</span>
                        <span>Rp {totals.taxAmount.toLocaleString('id-ID', { maximumFractionDigits: 0 })}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', marginBottom: '16px', borderBottom: '1px solid #cbd5e1', paddingBottom: '16px' }}>
                        <span>Service Charge ({settings.serviceCharge}%):</span>
                        <span>Rp {totals.serviceAmount.toLocaleString('id-ID', { maximumFractionDigits: 0 })}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.4rem', color: '#0f172a' }}>
                        <span>Total Tagihan:</span>
                        <span>Rp {totals.grandTotal.toLocaleString('id-ID', { maximumFractionDigits: 0 })}</span>
                      </div>
                    </>
                  );
                })()}
              </div>
              <div style={{ padding: '24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '16px' }}>
                <button 
                  onClick={handlePayCash}
                  style={{ flex: 1, padding: '16px', background: '#e2e8f0', color: '#334155', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
                >
                  <Wallet size={20} /> Tunai
                </button>
                <button 
                  onClick={handlePayQris}
                  style={{ flex: 2, padding: '16px', background: '#0284c7', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
                >
                  <QrCode size={20} /> Bayar via QRIS Dinamis
                </button>
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: '#94a3b8' }}>
              <Search size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
              <h3>Pilih tagihan di sebelah kiri</h3>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <NearRestoLayout role={role} userName={userName}>
      {role !== 'Kasir' && role !== 'Admin' && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '16px', borderRadius: '8px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Info size={24} />
          <div>
            <h4 style={{ margin: '0 0 4px' }}>Akses Terbatas</h4>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>Hanya Kasir dan Admin yang seharusnya mengelola pembayaran.</p>
          </div>
        </div>
      )}

      {renderKasirView()}

      {/* Modal Pembayaran Tunai */}
      {showCashModal && selectedOrder && (() => {
        const totals = calculateTotals(selectedOrder.total || selectedOrder.totalAmount);
        const received = parseInt(cashReceived) || 0;
        const change = received - totals.grandTotal;
        const isEnough = received >= totals.grandTotal;

        return (
          <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="suite-modal-panel" style={{ background: 'white', width: '400px', borderRadius: '16px', padding: '32px', textAlign: 'center', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}>
              <h3 style={{ margin: '0 0 8px', color: '#0f172a' }}>Pembayaran Tunai</h3>
              <p style={{ color: '#64748b', margin: '0 0 24px' }}>Meja {selectedOrder.table}</p>
              
              <div style={{ background: '#f8fafc', border: '2px dashed #cbd5e1', borderRadius: '12px', padding: '24px', marginBottom: '24px', position: 'relative' }}>
                {paymentSuccess ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <CheckCircle size={64} color="#10b981" style={{ marginBottom: '16px' }} />
                    <h3 style={{ margin: 0, color: '#059669' }}>Lunas!</h3>
                    <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: '0.9rem' }}>Kembalian: Rp {change.toLocaleString('id-ID')}</p>
                  </div>
                ) : (
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ display: 'block', fontSize: '0.9rem', color: '#475569', marginBottom: '8px' }}>Total Tagihan</label>
                      <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#0f172a' }}>
                        Rp {totals.grandTotal.toLocaleString('id-ID')}
                      </div>
                    </div>
                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ display: 'block', fontSize: '0.9rem', color: '#475569', marginBottom: '8px' }}>Uang Diterima (Rp)</label>
                      <input 
                        type="number"
                        value={cashReceived}
                        onChange={(e) => setCashReceived(e.target.value)}
                        placeholder="0"
                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1.2rem', fontWeight: 'bold', boxSizing: 'border-box' }}
                        autoFocus
                      />
                    </div>
                    {cashReceived !== '' && (
                      <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px dashed #cbd5e1', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.9rem', color: '#475569' }}>Kembalian:</span>
                        <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: isEnough ? '#10b981' : '#ef4444' }}>
                          Rp {change.toLocaleString('id-ID')}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {paymentSuccess ? (
                <button 
                  onClick={confirmCashSuccess}
                  style={{ width: '100%', padding: '14px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '1.1rem' }}
                >
                  Selesai & Cetak Struk
                </button>
              ) : (
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button 
                    onClick={() => setShowCashModal(false)}
                    style={{ flex: 1, padding: '14px', background: '#e2e8f0', color: '#334155', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    Batal
                  </button>
                  <button 
                    onClick={handleProcessCashPayment}
                    disabled={!isEnough}
                    style={{ flex: 2, padding: '14px', background: isEnough ? '#0284c7' : '#94a3b8', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: isEnough ? 'pointer' : 'not-allowed' }}
                  >
                    Proses
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Modal QRIS */}
      {showQrisModal && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="suite-modal-panel" style={{ background: 'white', width: '400px', borderRadius: '16px', padding: '32px', textAlign: 'center', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}>
            <h3 style={{ margin: '0 0 8px', color: '#0f172a' }}>Scan QRIS untuk Membayar</h3>
            <p style={{ color: '#64748b', margin: '0 0 24px' }}>NMID: ID1234567890 ({settings.restoName})</p>
            
            <div style={{ background: '#f8fafc', border: '2px dashed #cbd5e1', borderRadius: '12px', padding: '24px', marginBottom: '24px', position: 'relative' }}>
              {isGeneratingQris ? (
                <div style={{ width: '250px', height: '250px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                  Meminta QRIS dari Midtrans...
                </div>
              ) : realQrisUrl ? (
                <img 
                  src={realQrisUrl} 
                  alt="QRIS Asli Midtrans" 
                  style={{ width: '250px', height: '250px' }} 
                />
              ) : (
                <div style={{ width: '250px', height: '250px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
                  Gagal Memuat QR
                </div>
              )}
              
              {paymentSuccess && (
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(255,255,255,0.9)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: '12px' }}>
                  <CheckCircle size={64} color="#10b981" style={{ marginBottom: '16px' }} />
                  <h3 style={{ margin: 0, color: '#059669' }}>Pembayaran Berhasil!</h3>
                  <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: '0.9rem' }}>Notifikasi webhook diterima.</p>
                </div>
              )}
            </div>

            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#0f172a', marginBottom: '24px' }}>
              Rp {selectedOrder ? calculateTotals(selectedOrder.total || selectedOrder.totalAmount).grandTotal.toLocaleString('id-ID', { maximumFractionDigits: 0 }) : 0}
            </div>

            {paymentSuccess ? (
              <button 
                onClick={confirmPaymentSuccess}
                style={{ width: '100%', padding: '14px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '1.1rem' }}
              >
                Selesai & Cetak Struk
              </button>
            ) : (
              <button 
                onClick={() => setShowQrisModal(false)}
                style={{ width: '100%', padding: '14px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
              >
                Batalkan
              </button>
            )}
            
            {!paymentSuccess && (
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '16px' }}>
                *Menyimulasikan webhook sukses dalam 10 detik...
              </p>
            )}
          </div>
        </div>
      )}

      {/* Komponen Struk (Hanya Muncul Saat Dicetak) */}
      {orderToPrint && (() => {
        const subtotal = orderToPrint.total || orderToPrint.totalAmount;
        const totals = calculateTotals(subtotal);
        return (
          <div id="printable-receipt" style={{ fontFamily: 'monospace', color: 'black' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '8px' }}>{settings.restoName}</h2>
            <p style={{ textAlign: 'center', margin: '0 0 16px', fontSize: '0.9rem' }}>Struk Pembayaran / Receipt</p>
            
            <div style={{ borderTop: '1px dashed black', borderBottom: '1px dashed black', padding: '8px 0', marginBottom: '16px' }}>
              <div>Order ID : {orderToPrint.id}</div>
              <div>Meja     : {orderToPrint.table}</div>
              <div>Tanggal  : {new Date().toLocaleString('id-ID')}</div>
            </div>

            <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
            <table style={{ width: '100%', marginBottom: '16px' }}>
              <tbody>
                {orderToPrint.items.map((item, idx) => (
                  <tr key={idx}>
                    <td style={{ padding: '4px 0' }}>{item.qty}x {item.name}</td>
                    <td style={{ textAlign: 'right', padding: '4px 0' }}>Rp {(item.price * item.qty).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>

            <div style={{ borderTop: '1px dashed black', paddingTop: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal</span>
                <span>Rp {totals.subtotal.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>PB1 ({settings.taxRate}%)</span>
                <span>Rp {totals.taxAmount.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Service ({settings.serviceCharge}%)</span>
                <span>Rp {totals.serviceAmount.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.2rem', borderTop: '1px solid black', paddingTop: '8px' }}>
                <span>TOTAL</span>
                <span>Rp {totals.grandTotal.toLocaleString()}</span>
              </div>
            </div>
            
            <p style={{ textAlign: 'center', marginTop: '32px', fontSize: '0.9rem' }}>Terima kasih atas kunjungan Anda!</p>
          </div>
        );
      })()}

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-receipt, #printable-receipt * {
            visibility: visible;
          }
          #printable-receipt {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20px;
          }
        }
      `}</style>
    </NearRestoLayout>
  );
}
