import React, { useEffect, useState } from 'react';
import NearClinicLayout from '../../components/layout/NearClinicLayout';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { Search, Plus, Loader2, AlertCircle, Edit, Trash2, X, Activity, Pill, CheckCircle2 } from 'lucide-react';

export default function NearClinicFarmasi() {
  const [activeTab, setActiveTab] = useState('resep'); // 'resep' or 'inventaris'

  // ==========================================
  // STATE: INVENTARIS
  // ==========================================
  const [items, setItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [errorItems, setErrorItems] = useState(null);
  const [searchTermItems, setSearchTermItems] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    item_code: '',
    name: '',
    category: 'Obat Bebas',
    unit: 'Strip',
    base_price: '',
    selling_price: '',
    current_stock: '',
    min_stock_alert: 10,
    batch_number: '',
    expiry_date: ''
  });

  // ==========================================
  // STATE: RESEP (ANTREAN APOTEK)
  // ==========================================
  const [prescriptions, setPrescriptions] = useState([]);
  const [loadingPresc, setLoadingPresc] = useState(true);
  const [errorPresc, setErrorPresc] = useState(null);
  const [searchTermPresc, setSearchTermPresc] = useState('');
  
  const [selectedPrescription, setSelectedPrescription] = useState(null); // Untuk modal detail resep

  useEffect(() => {
    fetchInventory();
    fetchPrescriptions();
  }, []);

  // --- FETCH INVENTORY ---
  const fetchInventory = async () => {
    if (!isSupabaseConfigured) {
      setErrorItems("Supabase belum dikonfigurasi.");
      setLoadingItems(false);
      return;
    }
    try {
      setLoadingItems(true);
      const { data, error } = await supabase
        .from('nc_pharmacy_items')
        .select('*')
        .order('name', { ascending: true });
      if (error) throw error;
      setItems(data || []);
    } catch (err) {
      setErrorItems(err.message || "Gagal mengambil data inventaris.");
    } finally {
      setLoadingItems(false);
    }
  };

  // --- FETCH PRESCRIPTIONS ---
  const fetchPrescriptions = async () => {
    if (!isSupabaseConfigured) {
      setErrorPresc("Supabase belum dikonfigurasi.");
      setLoadingPresc(false);
      return;
    }
    try {
      setLoadingPresc(true);
      const today = new Date().toISOString().split('T')[0];

      // Ambil resep yang belum selesai (Menunggu / Diproses)
      // Dalam implementasi nyata, mungkin tidak difilter berdasarkan 'hari ini' saja, tapi untuk demo kita filter
      const { data, error } = await supabase
        .from('nc_prescriptions')
        .select(`
          id, status, notes, created_at,
          medical_record_id,
          nc_patients ( id, full_name, medical_record_number, allergies, date_of_birth ),
          nc_staffs ( full_name ),
          nc_medical_records ( appointment_id ),
          nc_prescription_items (
            id, quantity, dosage_instruction,
            nc_pharmacy_items ( id, name, unit, current_stock )
          )
        `)
        .in('status', ['Menunggu', 'Diproses'])
        .order('created_at', { ascending: true });

      if (error) throw error;
      
      setPrescriptions(data || []);
    } catch (err) {
      setErrorPresc(err.message || "Gagal mengambil antrean resep.");
    } finally {
      setLoadingPresc(false);
    }
  };


  // ==========================================
  // HANDLERS: INVENTARIS
  // ==========================================
  const openAddModal = () => {
    setCurrentItem(null);
    setFormData({
      item_code: `ITM-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      name: '',
      category: 'Obat Bebas',
      unit: 'Strip',
      base_price: '',
      selling_price: '',
      current_stock: '',
      min_stock_alert: 10,
      batch_number: '',
      expiry_date: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (itm) => {
    setCurrentItem(itm);
    setFormData({
      item_code: itm.item_code || '',
      name: itm.name || '',
      category: itm.category || 'Obat Bebas',
      unit: itm.unit || 'Strip',
      base_price: itm.base_price ?? '',
      selling_price: itm.selling_price ?? '',
      current_stock: itm.current_stock ?? '',
      min_stock_alert: itm.min_stock_alert ?? 10,
      batch_number: itm.batch_number || '',
      expiry_date: itm.expiry_date || ''
    });
    setIsModalOpen(true);
  };

  const openDeleteModal = (itm) => {
    setCurrentItem(itm);
    setIsDeleteModalOpen(true);
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        base_price: formData.base_price || 0,
        selling_price: formData.selling_price || 0,
        current_stock: formData.current_stock || 0,
        min_stock_alert: formData.min_stock_alert || 0,
        expiry_date: formData.expiry_date || null
      };

      if (currentItem) {
        const { error } = await supabase.from('nc_pharmacy_items').update(payload).eq('id', currentItem.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('nc_pharmacy_items').insert([payload]);
        if (error) throw error;
      }

      setIsModalOpen(false);
      fetchInventory();
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteItem = async () => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('nc_pharmacy_items').delete().eq('id', currentItem.id);
      if (error) throw error;
      
      setIsDeleteModalOpen(false);
      fetchInventory();
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ==========================================
  // HANDLERS: RESEP (APOTEKER)
  // ==========================================
  const handleProcessPrescription = async (presc) => {
    // Ubah status jadi 'Diproses' jika masih 'Menunggu'
    if (presc.status === 'Menunggu') {
      try {
        await supabase.from('nc_prescriptions').update({ status: 'Diproses' }).eq('id', presc.id);
        const updatedPresc = { ...presc, status: 'Diproses' };
        setSelectedPrescription(updatedPresc);
        fetchPrescriptions(); // Refresh list background
      } catch (err) {
        console.error("Gagal update status resep", err);
      }
    } else {
      setSelectedPrescription(presc);
    }
  };

  const handleCompletePrescription = async () => {
    if (!selectedPrescription) return;
    setIsSubmitting(true);
    try {
      // 1. Kurangi stok obat
      for (const pItem of selectedPrescription.nc_prescription_items) {
        const pharmacyItem = pItem.nc_pharmacy_items;
        if (pharmacyItem) {
          const newStock = pharmacyItem.current_stock - pItem.quantity;
          await supabase
            .from('nc_pharmacy_items')
            .update({ current_stock: newStock >= 0 ? newStock : 0 })
            .eq('id', pharmacyItem.id);
        }
      }

      // 2. Ubah status resep jadi 'Selesai'
      await supabase
        .from('nc_prescriptions')
        .update({ status: 'Selesai' })
        .eq('id', selectedPrescription.id);

      // 3. Ubah status antrean (appointment) jadi 'Selesai'
      if (selectedPrescription.nc_medical_records?.appointment_id) {
        await supabase
          .from('nc_appointments')
          .update({ status: 'Selesai' })
          .eq('id', selectedPrescription.nc_medical_records.appointment_id);
      }

      setSelectedPrescription(null);
      fetchPrescriptions();
      fetchInventory(); // Refresh stok di tab inventaris
      
    } catch (err) {
      console.error(err);
      alert("Gagal menyelesaikan resep: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helpers
  const isLowStock = (item) => item.current_stock <= item.min_stock_alert;
  const filteredItems = items.filter(i => 
    i.name?.toLowerCase().includes(searchTermItems.toLowerCase()) ||
    i.item_code?.toLowerCase().includes(searchTermItems.toLowerCase()) ||
    i.category?.toLowerCase().includes(searchTermItems.toLowerCase())
  );
  const filteredPrescriptions = prescriptions.filter(p => 
    p.nc_patients?.full_name?.toLowerCase().includes(searchTermPresc.toLowerCase()) ||
    p.nc_patients?.medical_record_number?.toLowerCase().includes(searchTermPresc.toLowerCase())
  );

  return (
    <NearClinicLayout role="Apoteker" userName="Staf Farmasi">
      <div style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ margin: '0 0 8px', fontSize: '1.5rem', color: '#1e293b' }}>Farmasi & E-Resep</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Kelola antrean resep obat dan inventaris alat kesehatan</p>
          </div>
          {activeTab === 'inventaris' && (
            <button onClick={openAddModal} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}>
              <Plus size={18} /> Tambah Obat/Alkes
            </button>
          )}
        </div>

        <div className="dashboard-card" style={{ overflow: 'hidden' }}>
          {/* Tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
            <button 
              onClick={() => setActiveTab('resep')}
              style={{ flex: 1, padding: '16px', border: 'none', background: activeTab === 'resep' ? 'white' : 'transparent', color: activeTab === 'resep' ? '#10b981' : '#64748b', fontWeight: '600', fontSize: '1rem', cursor: 'pointer', borderBottom: activeTab === 'resep' ? '3px solid #10b981' : '3px solid transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <Pill size={18} /> Antrean Resep
              {prescriptions.length > 0 && (
                <span style={{ background: '#ef4444', color: 'white', padding: '2px 8px', borderRadius: '12px', fontSize: '0.8rem', marginLeft: '8px' }}>{prescriptions.length}</span>
              )}
            </button>
            <button 
              onClick={() => setActiveTab('inventaris')}
              style={{ flex: 1, padding: '16px', border: 'none', background: activeTab === 'inventaris' ? 'white' : 'transparent', color: activeTab === 'inventaris' ? '#10b981' : '#64748b', fontWeight: '600', fontSize: '1rem', cursor: 'pointer', borderBottom: activeTab === 'inventaris' ? '3px solid #10b981' : '3px solid transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <Activity size={18} /> Inventaris Farmasi
            </button>
          </div>

          <div style={{ padding: '20px' }}>
            {/* ==================================================== */}
            {/* TAB: ANTREAN RESEP */}
            {/* ==================================================== */}
            {activeTab === 'resep' && (
              <div>
                <div style={{ position: 'relative', maxWidth: '400px', marginBottom: '20px' }}>
                  <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input 
                    type="text" 
                    placeholder="Cari nama pasien atau No. RM..." 
                    value={searchTermPresc}
                    onChange={(e) => setSearchTermPresc(e.target.value)}
                    style={{ width: '100%', padding: '10px 10px 10px 40px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                {loadingPresc ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px', color: '#64748b' }}>
                    <Loader2 size={32} className="spin" style={{ animation: 'spin 1s linear infinite', marginBottom: '16px', color: '#10b981' }} />
                    <p>Memuat antrean resep...</p>
                  </div>
                ) : errorPresc ? (
                  <div style={{ display: 'flex', gap: '12px', padding: '16px', background: '#fef2f2', color: '#ef4444', borderRadius: '8px', alignItems: 'center' }}>
                    <AlertCircle size={20} /> <p style={{ margin: 0 }}>{errorPresc}</p>
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
                    <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                          <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Waktu Masuk</th>
                          <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Pasien</th>
                          <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Dokter (Peresep)</th>
                          <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Jumlah Item</th>
                          <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Status</th>
                          <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600', textAlign: 'right' }}>Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredPrescriptions.length > 0 ? (
                          filteredPrescriptions.map(presc => (
                            <tr key={presc.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                              <td style={{ padding: '12px 16px', color: '#64748b' }}>
                                {new Date(presc.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                              </td>
                              <td style={{ padding: '12px 16px' }}>
                                <div style={{ fontWeight: '500', color: '#0f172a' }}>{presc.nc_patients?.full_name}</div>
                                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>RM: {presc.nc_patients?.medical_record_number}</div>
                              </td>
                              <td style={{ padding: '12px 16px', color: '#0f172a' }}>{presc.nc_staffs?.full_name}</td>
                              <td style={{ padding: '12px 16px', color: '#475569' }}>
                                {presc.nc_prescription_items?.length || 0} Obat
                              </td>
                              <td style={{ padding: '12px 16px' }}>
                                <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600', backgroundColor: presc.status === 'Menunggu' ? '#fee2e2' : '#fef3c7', color: presc.status === 'Menunggu' ? '#ef4444' : '#d97706' }}>
                                  {presc.status}
                                </span>
                              </td>
                              <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                                <button onClick={() => handleProcessPrescription(presc)} style={{ padding: '8px 16px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '0.9rem' }}>
                                  Lihat & Proses
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                                <CheckCircle2 size={40} style={{ opacity: 0.3, color: '#10b981' }} />
                                <p style={{ margin: 0 }}>Bagus! Tidak ada antrean resep saat ini.</p>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ==================================================== */}
            {/* TAB: INVENTARIS OBAT */}
            {/* ==================================================== */}
            {activeTab === 'inventaris' && (
              <div>
                <div style={{ position: 'relative', maxWidth: '400px', marginBottom: '20px' }}>
                  <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input 
                    type="text" 
                    placeholder="Cari nama obat, kode, atau kategori..." 
                    value={searchTermItems}
                    onChange={(e) => setSearchTermItems(e.target.value)}
                    style={{ width: '100%', padding: '10px 10px 10px 40px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                {loadingItems ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px', color: '#64748b' }}>
                    <Loader2 size={32} className="spin" style={{ animation: 'spin 1s linear infinite', marginBottom: '16px', color: '#10b981' }} />
                    <p>Memuat inventaris farmasi...</p>
                  </div>
                ) : errorItems ? (
                  <div style={{ display: 'flex', gap: '12px', padding: '16px', background: '#fef2f2', color: '#ef4444', borderRadius: '8px', alignItems: 'center' }}>
                    <AlertCircle size={20} /> <p style={{ margin: 0 }}>{errorItems}</p>
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
                    <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                          <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Kode Item</th>
                          <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Nama Item & Kategori</th>
                          <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Harga Jual</th>
                          <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Stok</th>
                          <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Expired Date</th>
                          <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredItems.length > 0 ? (
                          filteredItems.map(itm => (
                            <tr key={itm.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                              <td style={{ padding: '12px 16px', color: '#0f172a', fontWeight: '500', fontFamily: 'monospace' }}>{itm.item_code}</td>
                              <td style={{ padding: '12px 16px' }}>
                                <div style={{ fontWeight: '500', color: '#0f172a' }}>{itm.name}</div>
                                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{itm.category}</div>
                              </td>
                              <td style={{ padding: '12px 16px', color: '#0f172a', fontWeight: '500' }}>
                                Rp {itm.selling_price.toLocaleString('id-ID')} <span style={{color: '#94a3b8', fontWeight: 'normal', fontSize: '0.85rem'}}>/{itm.unit}</span>
                              </td>
                              <td style={{ padding: '12px 16px' }}>
                                <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600', backgroundColor: isLowStock(itm) ? '#fee2e2' : '#f1f5f9', color: isLowStock(itm) ? '#ef4444' : '#475569' }}>
                                  {itm.current_stock}
                                </span>
                              </td>
                              <td style={{ padding: '12px 16px', color: '#64748b' }}>{itm.expiry_date ? new Date(itm.expiry_date).toLocaleDateString('id-ID') : '-'}</td>
                              <td style={{ padding: '12px 16px' }}>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                  <button onClick={() => openEditModal(itm)} style={{ padding: '6px', background: '#f1f5f9', color: '#3b82f6', border: 'none', borderRadius: '6px', cursor: 'pointer' }}><Edit size={16} /></button>
                                  <button onClick={() => openDeleteModal(itm)} style={{ padding: '6px', background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '6px', cursor: 'pointer' }}><Trash2 size={16} /></button>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>Tidak ada inventaris.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ==================================================== */}
      {/* MODAL: DETAIL & PROSES RESEP */}
      {/* ==================================================== */}
      {selectedPrescription && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="suite-modal-panel" style={{ background: 'white', borderRadius: '16px', width: '100%', maxWidth: '700px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Pill size={20} color="#10b981" /> Rincian E-Resep Obat
              </h3>
              <button onClick={() => setSelectedPrescription(null)} style={{ background: '#f1f5f9', border: 'none', cursor: 'pointer', color: '#64748b', padding: '8px', borderRadius: '50%', display: 'flex' }}>
                <X size={20} />
              </button>
            </div>
            
            <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
              {/* Info Pasien */}
              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '24px' }}>
                <div>
                  <p style={{ margin: '0 0 4px', fontSize: '0.85rem', color: '#64748b' }}>Pasien</p>
                  <p style={{ margin: 0, fontWeight: '600', color: '#0f172a', fontSize: '1.05rem' }}>{selectedPrescription.nc_patients?.full_name}</p>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: '#475569' }}>RM: {selectedPrescription.nc_patients?.medical_record_number}</p>
                </div>
                <div>
                  <p style={{ margin: '0 0 4px', fontSize: '0.85rem', color: '#64748b' }}>Dokter (Peresep)</p>
                  <p style={{ margin: 0, fontWeight: '500', color: '#0f172a' }}>{selectedPrescription.nc_staffs?.full_name}</p>
                  <p style={{ margin: '8px 0 0', fontSize: '0.85rem', color: '#64748b' }}>Waktu Resep: {new Date(selectedPrescription.created_at).toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})} WIB</p>
                </div>
                
                {selectedPrescription.nc_patients?.allergies && (
                  <div style={{ gridColumn: '1 / -1', marginTop: '8px', padding: '12px', background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '8px' }}>
                    <p style={{ margin: '0 0 4px', fontSize: '0.85rem', color: '#b91c1c', fontWeight: '600' }}>⚠️ PERHATIAN: Riwayat Alergi Pasien</p>
                    <p style={{ margin: 0, color: '#991b1b', fontStyle: 'italic' }}>"{selectedPrescription.nc_patients.allergies}"</p>
                  </div>
                )}
              </div>

              {/* Daftar Obat */}
              <h4 style={{ margin: '0 0 12px', fontSize: '1.05rem', color: '#334155' }}>Daftar Obat yang Harus Disiapkan</h4>
              <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem' }}>
                <thead>
                  <tr style={{ background: '#f1f5f9' }}>
                    <th style={{ padding: '10px 12px', textAlign: 'left', borderBottom: '1px solid #cbd5e1', color: '#475569' }}>Nama Obat</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', borderBottom: '1px solid #cbd5e1', color: '#475569' }}>Jumlah</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', borderBottom: '1px solid #cbd5e1', color: '#475569' }}>Aturan Pakai</th>
                    <th style={{ padding: '10px 12px', textAlign: 'right', borderBottom: '1px solid #cbd5e1', color: '#475569' }}>Sisa Stok (Apotek)</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedPrescription.nc_prescription_items?.map((item) => {
                    const stock = item.nc_pharmacy_items?.current_stock || 0;
                    const stockWarning = stock < item.quantity;
                    return (
                      <tr key={item.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '12px', fontWeight: '500', color: '#0f172a' }}>{item.nc_pharmacy_items?.name || 'Obat Dihapus'}</td>
                        <td style={{ padding: '12px', color: '#0f172a', fontWeight: '600' }}>{item.quantity} {item.nc_pharmacy_items?.unit}</td>
                        <td style={{ padding: '12px', color: '#475569' }}>{item.dosage_instruction}</td>
                        <td style={{ padding: '12px', textAlign: 'right' }}>
                          <span style={{ color: stockWarning ? '#ef4444' : '#10b981', fontWeight: stockWarning ? 'bold' : 'normal' }}>
                            {stock} {item.nc_pharmacy_items?.unit}
                          </span>
                          {stockWarning && <div style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '4px' }}>Stok Kurang!</div>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              </div>

            </div>

            <div style={{ padding: '20px 24px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'flex-end', gap: '12px', borderBottomLeftRadius: '16px', borderBottomRightRadius: '16px' }}>
              <button onClick={() => setSelectedPrescription(null)} style={{ padding: '12px 20px', background: 'white', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', color: '#475569' }}>
                Tutup Sementara
              </button>
              <button 
                onClick={handleCompletePrescription} 
                disabled={isSubmitting} 
                style={{ padding: '12px 24px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: isSubmitting ? 'not-allowed' : 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px', opacity: isSubmitting ? 0.7 : 1 }}
              >
                {isSubmitting ? <Loader2 size={18} className="spin" /> : <CheckCircle2 size={18} />}
                Selesai & Serahkan Obat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* MODAL: ADD / EDIT INVENTARIS */}
      {/* ==================================================== */}
      {isModalOpen && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="suite-modal-panel" style={{ background: 'white', padding: '24px', borderRadius: '12px', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Activity size={20} color="#10b981"/> {currentItem ? 'Edit Item Farmasi' : 'Tambah Item Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSaveItem} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Kode Item</label>
                  <input required type="text" value={formData.item_code} onChange={(e) => setFormData({...formData, item_code: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Nama Item Lengkap</label>
                  <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                </div>
              </div>

              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Kategori</label>
                  <select required value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}>
                    <option value="Obat Bebas">Obat Bebas</option>
                    <option value="Obat Keras">Obat Keras</option>
                    <option value="Alat Kesehatan">Alat Kesehatan</option>
                    <option value="Bahan Habis Pakai">Bahan Habis Pakai</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Satuan (Unit)</label>
                  <select required value={formData.unit} onChange={(e) => setFormData({...formData, unit: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}>
                    <option value="Strip">Strip</option>
                    <option value="Botol">Botol</option>
                    <option value="Pcs">Pcs</option>
                    <option value="Box">Box</option>
                    <option value="Ampul">Ampul</option>
                    <option value="Tube">Tube</option>
                  </select>
                </div>
              </div>

              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', background: '#f8fafc', padding: '16px', borderRadius: '8px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Harga Beli / Modal (Rp)</label>
                  <input required type="number" min="0" value={formData.base_price} onChange={(e) => setFormData({...formData, base_price: e.target.value === '' ? '' : parseInt(e.target.value)})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem', color: '#10b981' }}>Harga Jual Pasien (Rp)</label>
                  <input required type="number" min="0" value={formData.selling_price} onChange={(e) => setFormData({...formData, selling_price: e.target.value === '' ? '' : parseInt(e.target.value)})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #10b981', boxSizing: 'border-box' }} />
                </div>
              </div>

              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Stok Saat Ini</label>
                  <input required type="number" min="0" value={formData.current_stock} onChange={(e) => setFormData({...formData, current_stock: e.target.value === '' ? '' : parseInt(e.target.value)})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Batas Stok Minimum</label>
                  <input required type="number" min="0" value={formData.min_stock_alert} onChange={(e) => setFormData({...formData, min_stock_alert: e.target.value === '' ? '' : parseInt(e.target.value)})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                </div>
              </div>

              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Nomor Batch</label>
                  <input type="text" value={formData.batch_number} onChange={(e) => setFormData({...formData, batch_number: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem', color: '#ef4444' }}>Expired Date</label>
                  <input type="date" value={formData.expiry_date} onChange={(e) => setFormData({...formData, expiry_date: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ef4444', boxSizing: 'border-box' }} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '10px 16px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}>Batal</button>
                <button type="submit" disabled={isSubmitting} style={{ padding: '10px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', opacity: isSubmitting ? 0.7 : 1 }}>
                  {isSubmitting ? <Loader2 size={16} className="spin" /> : null} Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* MODAL: DELETE INVENTARIS */}
      {/* ==================================================== */}
      {isDeleteModalOpen && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="suite-modal-panel" style={{ background: 'white', padding: '24px', borderRadius: '12px', width: '100%', maxWidth: '400px' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1.25rem' }}>Hapus Item Farmasi</h3>
            <p style={{ margin: '0 0 24px', color: '#64748b' }}>Apakah Anda yakin ingin menghapus <strong>{currentItem?.name}</strong>? Tindakan ini tidak dapat dibatalkan.</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button onClick={() => setIsDeleteModalOpen(false)} style={{ padding: '10px 16px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}>Batal</button>
              <button onClick={handleDeleteItem} disabled={isSubmitting} style={{ padding: '10px 16px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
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
