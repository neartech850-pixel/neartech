import React, { useState, useEffect } from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, Crop, X } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';
import Cropper from 'react-easy-crop';
import { getCroppedImgBase64 } from '../../../utils/cropImage';

export default function DataMuridUpdate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [classes, setClasses] = useState([]);
  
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

  useEffect(() => {
    fetchStudent();
    fetchClasses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchClasses = async () => {
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.from('classes').select('name').order('name');
        if (!error && data) {
          setClasses(data);
        }
      }
    } catch (err) {
      console.error('Gagal memuat kelas:', err);
    }
  };

  const fetchStudent = async () => {
    if (!isSupabaseConfigured) {
      setError('Supabase belum dikonfigurasi. Silakan lengkapi file .env');
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      if (data) {
        setFormData({
          nis: data.nis || '',
          nisn: data.nisn || '',
          full_name: data.full_name || '',
          class_name: data.class_name || '',
          password: data.password || '',
          photo_url: data.photo_url || '',
          status: data.status || 'Aktif'
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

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
    try {
      setSaving(true);
      setError(null);
      const { error } = await supabase
        .from('students')
        .update(formData)
        .eq('id', id);

      if (error) throw error;
      navigate('/nearschool/data-murid');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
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
            <h2 style={{ margin: '0 0 4px', color: '#1e293b' }}>Edit Data Murid</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Perbarui data murid jika ada perubahan (ID: {id}).</p>
          </div>
        </div>

        {error && (
          <div style={{ padding: '16px', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '24px' }}>
            Error: {error}
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Loader2 size={32} color="#3b82f6" className="spin" style={{ animation: 'spin 1s linear infinite' }} />
            <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
          </div>
        ) : (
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
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', boxSizing: 'border-box' }}
              />
            </div>

            <div className="form-grid-2">
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#1e293b', fontSize: '0.9rem' }}>Kelas</label>
                <select name="class_name" value={formData.class_name} onChange={handleChange} style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', boxSizing: 'border-box', backgroundColor: 'white' }}>
                  <option value="">Pilih Kelas</option>
                  {classes.map((cls, idx) => (
                    <option key={idx} value={cls.name}>{cls.name}</option>
                  ))}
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
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ marginBottom: '32px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#1e293b', fontSize: '0.9rem' }}>Foto Profil</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#f1f5f9', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                  {formData.photo_url ? (
                    <img src={formData.photo_url} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
                      No Pic
                    </div>
                  )}
                </div>
                <div>
                  <input type="file" accept="image/*" onChange={handleFileChange} style={{ fontSize: '0.9rem' }} />
                  <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#64748b' }}>Format didukung: JPG, PNG, GIF</p>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
              <Link to="/nearschool/data-murid" style={{ textDecoration: 'none' }}>
                <button type="button" style={{ padding: '12px 24px', background: '#f8fafc', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>
                  Batal
                </button>
              </Link>
              <button type="submit" disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1 }}>
                {saving ? (
                  <>
                    <Loader2 size={18} className="spin" style={{ animation: 'spin 1s linear infinite' }} /> Menyimpan...
                  </>
                ) : (
                  <>
                    <Save size={18} /> Simpan Perubahan
                  </>
                )}
                <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
              </button>
            </div>
          </form>
        )}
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
              onCropChange={setCrop}
              onCropComplete={onCropComplete}
              onZoomChange={setZoom}
            />
          </div>
          <div style={{ marginTop: '16px', display: 'flex', gap: '16px' }}>
            <button type="button" onClick={() => setImageSrc(null)} style={{ padding: '10px 20px', background: '#475569', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <X size={18} /> Batal
            </button>
            <button type="button" onClick={handleCropImage} style={{ padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Crop size={18} /> Potong & Simpan
            </button>
          </div>
        </div>
      )}
    </SuiteLayout>
  );
}
