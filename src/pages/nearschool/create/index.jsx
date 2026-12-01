import React, { useState } from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, Crop, X } from 'lucide-react';
import Cropper from 'react-easy-crop';
import { getCroppedImgBase64 } from '../../../utils/cropImage';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';

export default function DataMuridCreate() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Crop states
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [formData, setFormData] = useState({
    nis: '',
    nisn: '',
    full_name: '',
    class_name: '',
    password: '',
    photo_url: '',
    status: 'Aktif'
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageSrc(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onCropComplete = (croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  const handleCropImage = async () => {
    try {
      const croppedImage = await getCroppedImgBase64(imageSrc, croppedAreaPixels);
      setFormData({ ...formData, photo_url: croppedImage });
      setImageSrc(null); // close modal
    } catch (e) {
      console.error(e);
      alert('Gagal memotong gambar');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      setError('Supabase belum dikonfigurasi. Silakan lengkapi file .env');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase
        .from('students')
        .insert([formData]);

      if (error) throw error;
      navigate('/nearschool/data-murid');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SuiteLayout role="Tata Usaha" userName="Pak Rudi">
      <div className="dashboard-card" style={{ padding: '32px', maxWidth: '800px', margin: '0 auto' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
          <Link to="/nearschool/data-murid" style={{ color: '#64748b', display: 'flex', alignItems: 'center' }}>
            <ArrowLeft size={24} />
          </Link>
          <div>
            <h2 style={{ margin: '0 0 4px', color: '#1e293b' }}>Tambah Murid Baru</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Masukkan data lengkap murid untuk disimpan ke Supabase.</p>
          </div>
        </div>

        {error && (
          <div style={{ padding: '16px', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '24px' }}>
            Error: {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-grid-2">
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#1e293b', fontSize: '0.9rem' }}>Nomor Induk Murid (NIS)</label>
              <input 
                type="text" 
                name="nis"
                required
                value={formData.nis}
                onChange={handleChange}
                placeholder="Cth: 12345678"
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#1e293b', fontSize: '0.9rem' }}>NISN</label>
              <input 
                type="text" 
                name="nisn"
                value={formData.nisn}
                onChange={handleChange}
                placeholder="Nomor Induk Murid Nasional"
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#1e293b', fontSize: '0.9rem' }}>Nama Lengkap</label>
            <input 
              type="text" 
              name="full_name"
              required
              value={formData.full_name}
              onChange={handleChange}
              placeholder="Sesuai Akta Kelahiran"
              style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', boxSizing: 'border-box' }}
            />
          </div>

          <div className="form-grid-2">
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#1e293b', fontSize: '0.9rem' }}>Kelas</label>
              <select name="class_name" value={formData.class_name} onChange={handleChange} style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', boxSizing: 'border-box', backgroundColor: 'white' }}>
                <option value="">Pilih Kelas</option>
                <option value="X IPA 1">X IPA 1</option>
                <option value="X IPA 2">X IPA 2</option>
                <option value="XI IPS 1">XI IPS 1</option>
                <option value="XI IPS 2">XI IPS 2</option>
                <option value="XII IPA 1">XII IPA 1</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#1e293b', fontSize: '0.9rem' }}>Status Aktif</label>
              <select name="status" value={formData.status} onChange={handleChange} style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', boxSizing: 'border-box', backgroundColor: 'white' }}>
                <option value="Aktif">Aktif</option>
                <option value="Non-Aktif">Non-Aktif</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#1e293b', fontSize: '0.9rem' }}>Kata Sandi (Untuk Login)</label>
            <input 
              type="password"
              autoComplete="new-password"
              name="password"
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="Buat kata sandi untuk murid ini"
              style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#1e293b', fontSize: '0.9rem' }}>Foto Murid (Opsional)</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {formData.photo_url && (
                <img 
                  src={formData.photo_url} 
                  alt="Preview" 
                  style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #cbd5e1' }}
                />
              )}
              <input 
                type="file" 
                accept="image/*"
                onChange={handleFileChange}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px dashed #cbd5e1', outline: 'none', fontSize: '0.9rem', boxSizing: 'border-box', background: '#f8fafc', cursor: 'pointer' }}
              />
            </div>
            <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#64748b' }}>Pilih foto dari perangkat Anda. Kosongkan jika tidak ada.</p>
          </div>

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', borderTop: '1px solid #f1f5f9', paddingTop: '24px' }}>
            <Link to="/nearschool/data-murid" style={{ textDecoration: 'none' }}>
              <button type="button" style={{ padding: '12px 24px', background: '#f8fafc', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>
                Batal
              </button>
            </Link>
            <button type="submit" disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}>
              {loading ? (
                <>
                  <Loader2 size={18} className="spin" style={{ animation: 'spin 1s linear infinite' }} /> Menyimpan...
                </>
              ) : (
                <>
                  <Save size={18} /> Simpan Data Murid
                </>
              )}
              <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
            </button>
          </div>
        </form>
      </div>

      {/* Crop Modal */}
      {imageSrc && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', zIndex: 1000, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div className="suite-modal-panel" style={{ position: 'relative', width: '90%', height: '70%', background: '#333', borderRadius: '8px', overflow: 'hidden' }}>
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={1}
              minZoom={0.001}
              restrictPosition={false}
              onCropChange={setCrop}
              onCropComplete={onCropComplete}
              onZoomChange={setZoom}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '16px', background: 'white', padding: '12px 24px', borderRadius: '8px', width: '90%', maxWidth: '400px', boxSizing: 'border-box' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: '500', color: '#1e293b' }}>Zoom:</span>
            <input
              type="range"
              value={zoom}
              min={0.001}
              max={3}
              step={0.001}
              aria-labelledby="Zoom"
              onChange={(e) => {
                setZoom(Number(e.target.value))
              }}
              style={{ flex: 1, cursor: 'pointer' }}
            />
          </div>
          <div style={{ display: 'flex', gap: '16px', marginTop: '16px', background: 'white', padding: '16px 24px', borderRadius: '8px' }}>
            <button onClick={() => setImageSrc(null)} style={{ padding: '10px 20px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' }}>
              <X size={18} /> Batal
            </button>
            <button onClick={handleCropImage} style={{ padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
              <Crop size={18} /> Potong & Simpan
            </button>
          </div>
        </div>
      )}
    </SuiteLayout>
  );
}
