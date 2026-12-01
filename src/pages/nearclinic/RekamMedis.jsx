import React, { useEffect, useState } from 'react';
import NearClinicLayout from '../../components/layout/NearClinicLayout';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { Search, Plus, Loader2, AlertCircle, Edit, Trash2, X, FileText, Pill, PlusCircle, MinusCircle } from 'lucide-react';

export default function NearClinicRekamMedis() {
  const [records, setRecords] = useState([]);
  
  // Dropdown data
  const [appointments, setAppointments] = useState([]); // Antrean hari ini
  const [doctors, setDoctors] = useState([]);
  const [pharmacyItems, setPharmacyItems] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentRecord, setCurrentRecord] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states (SOAP + Vitals + Alergi)
  const [formData, setFormData] = useState({
    appointment_id: '',
    patient_id: '',
    doctor_id: '',
    systolic_bp: '',
    diastolic_bp: '',
    heart_rate: '',
    temperature: '',
    weight: '',
    subjective: '',
    objective: '',
    assessment: '',
    plan: '',
    icd_10_code: '',
    allergies: ''
  });

  // E-Resep states
  const [prescriptionItems, setPrescriptionItems] = useState([]); // [{ item_id, quantity, dosage_instruction, item_name, unit, stock }]
  const [selectedDrug, setSelectedDrug] = useState('');
  const [selectedQty, setSelectedQty] = useState(1);
  const [selectedDosage, setSelectedDosage] = useState('');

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
      
      const today = new Date().toISOString().split('T')[0];

      // Fetch active appointments (Diperiksa / Menunggu)
      const apptRes = await supabase
        .from('nc_appointments')
        .select(`
          id, queue_number, patient_id, doctor_id, status, chief_complaint,
          nc_patients ( full_name, medical_record_number, allergies )
        `)
        .eq('appointment_date', today)
        .in('status', ['Menunggu', 'Diperiksa']);

      const [doctorsRes, pharmacyRes, recordsRes] = await Promise.all([
        supabase.from('nc_staffs').select('id, full_name').eq('role', 'Dokter'),
        supabase.from('nc_pharmacy_items').select('id, name, unit, current_stock').gt('current_stock', 0),
        supabase
          .from('nc_medical_records')
          .select(`
            *,
            nc_patients ( full_name, medical_record_number ),
            nc_staffs ( full_name )
          `)
          .order('created_at', { ascending: false })
      ]);

      if (!apptRes.error) setAppointments(apptRes.data || []);
      if (!doctorsRes.error) setDoctors(doctorsRes.data || []);
      if (!pharmacyRes.error) setPharmacyItems(pharmacyRes.data || []);

      if (recordsRes.error) throw recordsRes.error;
      setRecords(recordsRes.data || []);
    } catch (err) {
      setError(err.message || "Gagal mengambil data rekam medis.");
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setCurrentRecord(null);
    setFormData({
      appointment_id: '',
      patient_id: '',
      doctor_id: '',
      systolic_bp: '',
      diastolic_bp: '',
      heart_rate: '',
      temperature: '',
      weight: '',
      subjective: '',
      objective: '',
      assessment: '',
      plan: '',
      icd_10_code: '',
      allergies: ''
    });
    setPrescriptionItems([]);
    setIsModalOpen(true);
  };

  const openDeleteModal = (rec) => {
    setCurrentRecord(rec);
    setIsDeleteModalOpen(true);
  };

  const handleAppointmentChange = async (e) => {
    const apptId = e.target.value;
    const selectedAppt = appointments.find(a => a.id === apptId);
    
    if (selectedAppt) {
      // Cek apakah Perawat sudah mengisi Vitals
      const { data: vitalsData } = await supabase
        .from('nc_medical_records')
        .select('*')
        .eq('appointment_id', apptId)
        .maybeSingle();

      setFormData({
        ...formData,
        appointment_id: apptId,
        patient_id: selectedAppt.patient_id,
        doctor_id: selectedAppt.doctor_id,
        subjective: selectedAppt.chief_complaint || '',
        allergies: selectedAppt.nc_patients?.allergies || '',
        // Isi otomatis jika vitals sudah ada
        systolic_bp: vitalsData?.systolic_bp || '',
        diastolic_bp: vitalsData?.diastolic_bp || '',
        heart_rate: vitalsData?.heart_rate || '',
        temperature: vitalsData?.temperature || '',
        weight: vitalsData?.weight || '',
      });
      
      // Update status menjadi Diperiksa
      if (selectedAppt.status === 'Menunggu') {
        await supabase
          .from('nc_appointments')
          .update({ status: 'Diperiksa' })
          .eq('id', apptId);
        
        // Refresh local state to reflect 'Diperiksa' (Optional, or just refetch later)
      }
    } else {
      setFormData({ ...formData, appointment_id: '', patient_id: '', doctor_id: '', allergies: '' });
    }
  };

  const handleAddDrug = () => {
    if (!selectedDrug || !selectedQty || !selectedDosage) {
      alert("Pilih obat, jumlah, dan aturan pakai!");
      return;
    }
    
    const item = pharmacyItems.find(i => i.id === selectedDrug);
    if (item) {
      setPrescriptionItems([...prescriptionItems, {
        item_id: item.id,
        item_name: item.name,
        unit: item.unit,
        quantity: parseInt(selectedQty),
        dosage_instruction: selectedDosage,
        stock: item.current_stock
      }]);
      // Reset
      setSelectedDrug('');
      setSelectedQty(1);
      setSelectedDosage('');
    }
  };

  const handleRemoveDrug = (index) => {
    const newItems = [...prescriptionItems];
    newItems.splice(index, 1);
    setPrescriptionItems(newItems);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.patient_id || !formData.doctor_id) {
      alert("Harap pilih pasien dan dokter (Antrean).");
      return;
    }
    if (!formData.assessment) {
      alert("Diagnosis (Assessment) wajib diisi!");
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Upsert Alergi ke nc_patients
      if (formData.allergies !== undefined) {
        await supabase
          .from('nc_patients')
          .update({ allergies: formData.allergies })
          .eq('id', formData.patient_id);
      }

      // 2. Simpan Rekam Medis (SOAP)
      const recordPayload = {
        appointment_id: formData.appointment_id || null,
        patient_id: formData.patient_id,
        doctor_id: formData.doctor_id,
        systolic_bp: parseInt(formData.systolic_bp) || null,
        diastolic_bp: parseInt(formData.diastolic_bp) || null,
        heart_rate: parseInt(formData.heart_rate) || null,
        temperature: parseFloat(formData.temperature) || null,
        weight: parseFloat(formData.weight) || null,
        subjective: formData.subjective,
        objective: formData.objective,
        assessment: formData.assessment,
        plan: formData.plan,
        icd_10_code: formData.icd_10_code
      };

      // Cek apakah rekam medis untuk antrean ini sudah dibuat (oleh perawat sebelumnya)
      const { data: existingRecord } = await supabase
        .from('nc_medical_records')
        .select('id')
        .eq('appointment_id', formData.appointment_id)
        .maybeSingle();

      let medicalRecordId;

      if (existingRecord) {
        // Update
        const { data, error } = await supabase
          .from('nc_medical_records')
          .update(recordPayload)
          .eq('id', existingRecord.id)
          .select()
          .single();
        if (error) throw error;
        medicalRecordId = data.id;
      } else {
        // Insert
        const { data, error } = await supabase
          .from('nc_medical_records')
          .insert([recordPayload])
          .select()
          .single();
        if (error) throw error;
        medicalRecordId = data.id;
      }

      // 3. Simpan E-Resep jika ada obat
      if (prescriptionItems.length > 0) {
        // Buat header resep
        const { data: prescription, error: prescError } = await supabase
          .from('nc_prescriptions')
          .insert([{
            medical_record_id: medicalRecordId,
            patient_id: formData.patient_id,
            doctor_id: formData.doctor_id,
            status: 'Menunggu'
          }])
          .select()
          .single();
        if (prescError) throw prescError;

        // Buat item resep
        const prescItemsPayload = prescriptionItems.map(item => ({
          prescription_id: prescription.id,
          item_id: item.item_id,
          quantity: item.quantity,
          dosage_instruction: item.dosage_instruction
        }));

        const { error: prescItemsError } = await supabase
          .from('nc_prescription_items')
          .insert(prescItemsPayload);
        if (prescItemsError) throw prescItemsError;
      }

      // 4. Update status antrean
      if (formData.appointment_id) {
        const nextStatus = prescriptionItems.length > 0 ? 'Menunggu Obat' : 'Selesai';
        await supabase
          .from('nc_appointments')
          .update({ status: nextStatus })
          .eq('id', formData.appointment_id);
      }

      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Error: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('nc_medical_records')
        .delete()
        .eq('id', currentRecord.id);
      
      if (error) throw error;
      
      setIsDeleteModalOpen(false);
      fetchData();
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredRecords = records.filter(r => 
    r.nc_patients?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.nc_patients?.medical_record_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.assessment?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <NearClinicLayout role="Dokter" userName="Dokter Jaga">
      <div style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ margin: '0 0 8px', fontSize: '1.5rem', color: '#1e293b' }}>Pemeriksaan & E-Resep</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Kelola rekam medis pasien (SOAP) dan kirim resep elektronik</p>
          </div>
          <button onClick={openAddModal} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}>
            <Plus size={18} /> Periksa Pasien Baru
          </button>
        </div>

        <div className="dashboard-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
            <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input 
                type="text" 
                placeholder="Cari riwayat pemeriksaan pasien..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '100%', padding: '10px 10px 10px 40px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px', color: '#64748b' }}>
              <Loader2 size={32} className="spin" style={{ animation: 'spin 1s linear infinite', marginBottom: '16px', color: '#10b981' }} />
              <p>Memuat rekam medis...</p>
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
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Tgl Periksa</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Pasien (RM)</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Dokter</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Diagnosis (Assessment)</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.length > 0 ? (
                    filteredRecords.map(rec => (
                      <tr key={rec.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '12px 16px', color: '#64748b' }}>{new Date(rec.created_at).toLocaleDateString('id-ID')}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ fontWeight: '500', color: '#0f172a' }}>{rec.nc_patients?.full_name || '-'}</div>
                          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{rec.nc_patients?.medical_record_number || '-'}</div>
                        </td>
                        <td style={{ padding: '12px 16px', color: '#64748b' }}>{rec.nc_staffs?.full_name || '-'}</td>
                        <td style={{ padding: '12px 16px', color: '#0f172a', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {rec.assessment || <span style={{color: '#94a3b8', fontStyle: 'italic'}}>Belum ada diagnosis</span>}
                          {rec.icd_10_code && <span style={{ marginLeft: '8px', padding: '2px 6px', background: '#f1f5f9', fontSize: '0.75rem', borderRadius: '4px', color: '#475569' }}>{rec.icd_10_code}</span>}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button onClick={() => openDeleteModal(rec)} style={{ padding: '6px', background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '6px', cursor: 'pointer' }} title="Hapus Data">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                        Tidak ada riwayat rekam medis.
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

      {/* ADD MODAL */}
      {isModalOpen && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="suite-modal-panel" style={{ background: 'white', borderRadius: '12px', width: '100%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
            <div style={{ position: 'sticky', top: 0, background: 'white', padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10 }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText size={20} color="#10b981"/> Pemeriksaan & E-Resep
              </h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: '#f1f5f9', border: 'none', cursor: 'pointer', padding: '8px', borderRadius: '50%' }}><X size={18} /></button>
            </div>
            
            <form onSubmit={handleSave} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Info Pasien (Dari Antrean) */}
              <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.95rem' }}>Pilih Pasien Dari Antrean Hari Ini</label>
                <select required value={formData.appointment_id} onChange={handleAppointmentChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', background: 'white', fontSize: '1rem' }}>
                  <option value="">-- Pilih Pasien Menunggu --</option>
                  {appointments.map(a => (
                    <option key={a.id} value={a.id}>
                      Antrean #{a.queue_number} - {a.nc_patients?.full_name} ({a.nc_patients?.medical_record_number})
                    </option>
                  ))}
                </select>

                {formData.appointment_id && (
                  <div style={{ marginTop: '16px', display: 'flex', gap: '16px' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: '#64748b' }}>Riwayat Alergi</label>
                      <input type="text" placeholder="Cth: Amoxicillin, Seafood..." value={formData.allergies} onChange={(e) => setFormData({...formData, allergies: e.target.value})} style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #fca5a5', background: '#fef2f2', color: '#b91c1c' }} />
                    </div>
                  </div>
                )}
              </div>

              {/* Vitals (Diisi Perawat sebelumnya) */}
              {formData.appointment_id && (
                <div>
                  <h4 style={{ margin: '0 0 12px', fontSize: '1rem', color: '#334155' }}>Tanda-tanda Vital</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 120px), 1fr))', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.85rem' }}>Tensi Sistolik</label>
                      <input type="number" placeholder="mmHg" value={formData.systolic_bp} onChange={(e) => setFormData({...formData, systolic_bp: e.target.value})} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.85rem' }}>Tensi Diastolik</label>
                      <input type="number" placeholder="mmHg" value={formData.diastolic_bp} onChange={(e) => setFormData({...formData, diastolic_bp: e.target.value})} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.85rem' }}>Suhu (°C)</label>
                      <input type="number" step="0.1" placeholder="°C" value={formData.temperature} onChange={(e) => setFormData({...formData, temperature: e.target.value})} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.85rem' }}>Berat (Kg)</label>
                      <input type="number" step="0.1" placeholder="Kg" value={formData.weight} onChange={(e) => setFormData({...formData, weight: e.target.value})} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                    </div>
                  </div>
                </div>
              )}

              {/* SOAP section */}
              {formData.appointment_id && (
                <div>
                  <h4 style={{ margin: '0 0 12px', fontSize: '1rem', color: '#0ea5e9' }}>SOAP - Rekam Medis Khusus</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500', fontSize: '0.9rem' }}>S - Subjective (Keluhan)</label>
                      <textarea rows="2" placeholder="Anamnesis..." value={formData.subjective} onChange={(e) => setFormData({...formData, subjective: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', resize: 'vertical' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500', fontSize: '0.9rem' }}>O - Objective (Pemeriksaan)</label>
                      <textarea rows="2" placeholder="Hasil pemeriksaan fisik..." value={formData.objective} onChange={(e) => setFormData({...formData, objective: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', resize: 'vertical' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500', fontSize: '0.9rem' }}>A - Assessment (Diagnosis)*</label>
                      <textarea rows="2" required placeholder="Diagnosis kerja..." value={formData.assessment} onChange={(e) => setFormData({...formData, assessment: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', resize: 'vertical' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500', fontSize: '0.9rem' }}>P - Plan (Tindakan/Rencana)</label>
                      <textarea rows="2" placeholder="Rencana pengobatan..." value={formData.plan} onChange={(e) => setFormData({...formData, plan: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', resize: 'vertical' }} />
                    </div>
                  </div>
                </div>
              )}

              {/* E-Resep Section */}
              {formData.appointment_id && (
                <div style={{ borderTop: '2px dashed #e2e8f0', paddingTop: '24px' }}>
                  <h4 style={{ margin: '0 0 16px', fontSize: '1rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Pill size={18} /> E-Resep Obat
                  </h4>
                  
                  {/* Form Tambah Obat */}
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', background: '#ecfdf5', padding: '16px', borderRadius: '8px', border: '1px solid #a7f3d0', marginBottom: '16px' }}>
                    <div style={{ flex: 2 }}>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.85rem', fontWeight: '500' }}>Pilih Obat</label>
                      <select value={selectedDrug} onChange={(e) => setSelectedDrug(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1', background: 'white' }}>
                        <option value="">-- Pilih --</option>
                        {pharmacyItems.map(item => (
                          <option key={item.id} value={item.id}>{item.name} (Stok: {item.current_stock} {item.unit})</option>
                        ))}
                      </select>
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.85rem', fontWeight: '500' }}>Jumlah</label>
                      <input type="number" min="1" value={selectedQty} onChange={(e) => setSelectedQty(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                    </div>
                    <div style={{ flex: 2 }}>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.85rem', fontWeight: '500' }}>Aturan Pakai</label>
                      <input type="text" placeholder="Cth: 3 x 1 sesudah makan" value={selectedDosage} onChange={(e) => setSelectedDosage(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                    </div>
                    <button type="button" onClick={handleAddDrug} style={{ padding: '8px 12px', background: '#10b981', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <PlusCircle size={16} /> Tambah
                    </button>
                  </div>

                  {/* Daftar Obat yang diresepkan */}
                  {prescriptionItems.length > 0 && (
                    <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                      <thead>
                        <tr style={{ background: '#f1f5f9' }}>
                          <th style={{ padding: '8px', textAlign: 'left', borderBottom: '1px solid #cbd5e1' }}>Nama Obat</th>
                          <th style={{ padding: '8px', textAlign: 'left', borderBottom: '1px solid #cbd5e1' }}>Jumlah</th>
                          <th style={{ padding: '8px', textAlign: 'left', borderBottom: '1px solid #cbd5e1' }}>Aturan Pakai</th>
                          <th style={{ padding: '8px', textAlign: 'center', borderBottom: '1px solid #cbd5e1' }}>Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {prescriptionItems.map((item, idx) => (
                          <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                            <td style={{ padding: '8px' }}>{item.item_name}</td>
                            <td style={{ padding: '8px' }}>{item.quantity} {item.unit}</td>
                            <td style={{ padding: '8px' }}>{item.dosage_instruction}</td>
                            <td style={{ padding: '8px', textAlign: 'center' }}>
                              <button type="button" onClick={() => handleRemoveDrug(idx)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><MinusCircle size={18} /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    </div>
                  )}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '20px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '12px 20px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}>Batal</button>
                <button type="submit" disabled={isSubmitting || !formData.appointment_id} style={{ padding: '12px 24px', background: '#0ea5e9', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: (isSubmitting || !formData.appointment_id) ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px', opacity: (isSubmitting || !formData.appointment_id) ? 0.7 : 1 }}>
                  {isSubmitting ? <Loader2 size={18} className="spin" /> : null} Simpan Pemeriksaan & Resep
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
            <h3 style={{ margin: '0 0 16px', fontSize: '1.25rem' }}>Hapus Rekam Medis</h3>
            <p style={{ margin: '0 0 24px', color: '#64748b' }}>Apakah Anda yakin ingin menghapus catatan rekam medis ini? Tindakan ini tidak dapat dibatalkan.</p>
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
