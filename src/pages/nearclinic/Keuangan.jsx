import React, { useEffect, useState } from 'react';
import NearClinicLayout from '../../components/layout/NearClinicLayout';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { Search, Plus, Loader2, AlertCircle, Edit, Trash2, X, Wallet, CheckCircle } from 'lucide-react';

export default function Keuangan() {
  const [invoices, setInvoices] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentInvoice, setCurrentInvoice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    invoice_number: '',
    appointment_id: '',
    subtotal: 0,
    discount: 0,
    tax: 0,
    payment_method: 'Tunai',
    status: 'Belum Lunas'
  });

  // Calculate total dynamically
  const totalAmount = Math.max(0, formData.subtotal - formData.discount + formData.tax);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    if (!isSupabaseConfigured) {
      setError("Supabase belum dikonfigurasi.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // Fetch open appointments to link to invoices
      const { data: apptData } = await supabase
        .from('nc_appointments')
        .select('id, queue_number, nc_patients(full_name)')
        .order('appointment_date', { ascending: false })
        .limit(50);
        
      if (apptData) setAppointments(apptData);

      // Fetch invoices
      const { data, error } = await supabase
        .from('nc_invoices')
        .select(`
          *,
          nc_patients ( full_name, medical_record_number )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setInvoices(data || []);
    } catch (err) {
      setError(err.message || "Gagal mengambil data tagihan.");
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setCurrentInvoice(null);
    setFormData({
      invoice_number: `INV-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      appointment_id: '',
      subtotal: 0,
      discount: 0,
      tax: 0,
      payment_method: 'Tunai',
      status: 'Belum Lunas'
    });
    setIsModalOpen(true);
  };

  const openEditModal = (inv) => {
    setCurrentInvoice(inv);
    setFormData({
      invoice_number: inv.invoice_number,
      appointment_id: inv.appointment_id || '',
      subtotal: inv.subtotal || 0,
      discount: inv.discount || 0,
      tax: inv.tax || 0,
      payment_method: inv.payment_method || 'Tunai',
      status: inv.status || 'Belum Lunas'
    });
    setIsModalOpen(true);
  };

  const openDeleteModal = (inv) => {
    setCurrentInvoice(inv);
    setIsDeleteModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      
      // Fetch patient_id from the selected appointment if any
      let patient_id = null;
      if (formData.appointment_id) {
        const { data: appt } = await supabase
          .from('nc_appointments')
          .select('patient_id')
          .eq('id', formData.appointment_id)
          .single();
        if (appt) patient_id = appt.patient_id;
      }

      const payload = {
        invoice_number: formData.invoice_number,
        appointment_id: formData.appointment_id || null,
        patient_id: patient_id,
        subtotal: formData.subtotal,
        discount: formData.discount,
        tax: formData.tax,
        total_amount: totalAmount,
        payment_method: formData.payment_method,
        status: formData.status,
        paid_at: formData.status === 'Lunas' ? new Date().toISOString() : null
      };

      if (currentInvoice) {
        const { error } = await supabase
          .from('nc_invoices')
          .update(payload)
          .eq('id', currentInvoice.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('nc_invoices')
          .insert([payload]);
        if (error) throw error;
      }

      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('nc_invoices')
        .delete()
        .eq('id', currentInvoice.id);
      
      if (error) throw error;
      
      setIsDeleteModalOpen(false);
      fetchData();
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMarkAsPaid = async (inv) => {
    if (!window.confirm(`Tandai tagihan ${inv.invoice_number} sebagai LUNAS?`)) return;
    
    try {
      setLoading(true);
      const { error } = await supabase
        .from('nc_invoices')
        .update({ status: 'Lunas', paid_at: new Date().toISOString() })
        .eq('id', inv.id);
      if (error) throw error;
      fetchData();
    } catch (err) {
      alert(err.message);
      setLoading(false);
    }
  };

  const filteredInvoices = invoices.filter(i => 
    i.invoice_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.nc_patients?.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <NearClinicLayout role="Admin" userName="Manajer Klinik">
      <div style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ margin: '0 0 8px', fontSize: '1.5rem', color: '#1e293b' }}>Keuangan & Kasir</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Kelola pembayaran, tagihan pasien (Invoice), dan pemasukan</p>
          </div>
          <button onClick={openAddModal} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}>
            <Plus size={18} /> Buat Tagihan Baru
          </button>
        </div>

        <div className="dashboard-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
            <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input 
                type="text" 
                placeholder="Cari nomor invoice atau nama pasien..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '100%', padding: '10px 10px 10px 40px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px', color: '#64748b' }}>
              <Loader2 size={32} className="spin" style={{ animation: 'spin 1s linear infinite', marginBottom: '16px', color: '#10b981' }} />
              <p>Memuat data keuangan...</p>
            </div>
          ) : error ? (
            <div style={{ display: 'flex', gap: '12px', padding: '16px', background: '#fef2f2', color: '#ef4444', borderRadius: '8px', alignItems: 'center' }}>
              <AlertCircle size={20} />
              <p style={{ margin: 0 }}>{error}</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
              <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>No. Invoice</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Nama Pasien</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Metode Bayar</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Total (Rp)</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Status</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.length > 0 ? (
                    filteredInvoices.map(inv => (
                      <tr key={inv.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '12px 16px', color: '#0f172a', fontWeight: '600', fontFamily: 'monospace' }}>{inv.invoice_number}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ fontWeight: '500', color: '#0f172a' }}>{inv.nc_patients?.full_name || 'Pasien Umum'}</div>
                        </td>
                        <td style={{ padding: '12px 16px', color: '#64748b' }}>{inv.payment_method}</td>
                        <td style={{ padding: '12px 16px', color: '#0f172a', fontWeight: '600', fontSize: '1.05rem' }}>
                          {inv.total_amount.toLocaleString('id-ID')}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ 
                            padding: '4px 10px', 
                            borderRadius: '20px', 
                            fontSize: '0.8rem', 
                            fontWeight: '600', 
                            backgroundColor: inv.status === 'Lunas' ? '#dcfce7' : '#fee2e2', 
                            color: inv.status === 'Lunas' ? '#16a34a' : '#ef4444' 
                          }}>
                            {inv.status}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            {inv.status !== 'Lunas' && (
                              <button onClick={() => handleMarkAsPaid(inv)} style={{ padding: '6px', background: '#dcfce7', color: '#16a34a', border: 'none', borderRadius: '6px', cursor: 'pointer' }} title="Tandai Lunas">
                                <CheckCircle size={16} />
                              </button>
                            )}
                            <button onClick={() => openEditModal(inv)} style={{ padding: '6px', background: '#f1f5f9', color: '#3b82f6', border: 'none', borderRadius: '6px', cursor: 'pointer' }} title="Edit Tagihan">
                              <Edit size={16} />
                            </button>
                            <button onClick={() => openDeleteModal(inv)} style={{ padding: '6px', background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '6px', cursor: 'pointer' }} title="Hapus Tagihan">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                        Tidak ada tagihan (invoice) ditemukan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div className="suite-modal-panel" style={{ background: 'white', padding: '24px', borderRadius: '12px', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Wallet size={20} color="#10b981"/> {currentInvoice ? 'Edit Tagihan' : 'Buat Tagihan Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', background: '#f8fafc', padding: '16px', borderRadius: '8px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Nomor Invoice</label>
                  <input required type="text" value={formData.invoice_number} readOnly style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#e2e8f0', color: '#64748b', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Hubungkan ke Antrean</label>
                  <select value={formData.appointment_id} onChange={(e) => setFormData({...formData, appointment_id: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}>
                    <option value="">-- Pilih Antrean (Opsional) --</option>
                    {appointments.map(a => (
                      <option key={a.id} value={a.id}>#{a.queue_number} - {a.nc_patients?.full_name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Subtotal (Biaya Layanan & Obat)</label>
                  <input required type="number" min="0" value={formData.subtotal} onChange={(e) => setFormData({...formData, subtotal: parseInt(e.target.value) || 0})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem', color: '#ef4444' }}>Diskon (-)</label>
                  <input required type="number" min="0" value={formData.discount} onChange={(e) => setFormData({...formData, discount: parseInt(e.target.value) || 0})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                </div>
              </div>

              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem', color: '#eab308' }}>Pajak / PPN (+)</label>
                  <input required type="number" min="0" value={formData.tax} onChange={(e) => setFormData({...formData, tax: parseInt(e.target.value) || 0})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '1rem', color: '#10b981' }}>TOTAL TAGIHAN</label>
                  <div style={{ padding: '10px', borderRadius: '6px', background: '#dcfce7', color: '#16a34a', fontWeight: 'bold', fontSize: '1.2rem', textAlign: 'right' }}>
                    Rp {totalAmount.toLocaleString('id-ID')}
                  </div>
                </div>
              </div>

              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '8px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Metode Pembayaran</label>
                  <select required value={formData.payment_method} onChange={(e) => setFormData({...formData, payment_method: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}>
                    <option value="Tunai">Tunai</option>
                    <option value="Debit">Debit</option>
                    <option value="Kartu Kredit">Kartu Kredit</option>
                    <option value="QRIS">QRIS</option>
                    <option value="Asuransi">Asuransi / BPJS</option>
                    <option value="Transfer Bank">Transfer Bank</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Status Tagihan</label>
                  <select required value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}>
                    <option value="Belum Lunas">Belum Lunas</option>
                    <option value="Lunas">Lunas</option>
                    <option value="Batal">Batal</option>
                    <option value="Refund">Refund</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '10px 16px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}>Batal</button>
                <button type="submit" disabled={isSubmitting} style={{ padding: '10px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', opacity: isSubmitting ? 0.7 : 1 }}>
                  {isSubmitting ? <Loader2 size={16} className="spin" /> : null} Simpan Tagihan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {isDeleteModalOpen && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div className="suite-modal-panel" style={{ background: 'white', padding: '24px', borderRadius: '12px', width: '100%', maxWidth: '400px' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1.25rem' }}>Hapus Tagihan</h3>
            <p style={{ margin: '0 0 24px', color: '#64748b' }}>Apakah Anda yakin ingin menghapus tagihan <strong>{currentInvoice?.invoice_number}</strong>? Tindakan ini tidak dapat dibatalkan.</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button onClick={() => setIsDeleteModalOpen(false)} style={{ padding: '10px 16px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}>Batal</button>
              <button onClick={handleDelete} disabled={isSubmitting} style={{ padding: '10px 16px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                {isSubmitting ? <Loader2 size={16} className="spin" /> : null} Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </NearClinicLayout>
  );
}
