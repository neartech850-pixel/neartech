import React, { useState } from 'react';
import { X, Send, Sparkles, CheckCircle2, MessageCircle, Phone, Mail, Building, User } from 'lucide-react';
import confetti from 'canvas-confetti';
import { submitContactLead, isSupabaseConfigured } from '../lib/supabaseClient';
import { companyInfo } from '../data/companyData';

export default function LeadModal({ isOpen, onClose, preselectedSuite = '' }) {
  const [formData, setFormData] = useState({
    name: '',
    institution: '',
    phone: '',
    email: '',
    solution: preselectedSuite || 'NearSchool Suite',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [storeStatus, setStoreStatus] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await submitContactLead(formData);
      setLoading(false);
      setSubmitted(true);
      setStoreStatus(result.storedIn === 'supabase' ? 'Supabase Database' : 'Penyimpanan Lokal');

      // Trigger Confetti Celebration
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (err) {
        // ignore if confetti blocked
      }
    } catch (err) {
      setLoading(false);
      alert('Terjadi kesalahan. Silakan hubungi kami langsung via WhatsApp.');
    }
  };

  const handleWhatsAppRedirect = () => {
    const text = `Halo Tim NearTech, saya ${formData.name || 'Calon Klien'} dari ${formData.institution || 'Institusi'}. Saya tertarik untuk berdiskusi mengenai ${formData.solution}.`;
    const url = `https://wa.me/${companyInfo.phoneRaw}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card-dialog" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose} aria-label="Tutup Modal">
          <X size={20} />
        </button>

        {!submitted ? (
          <>
            <div className="modal-header">
              <div className="modal-icon-badge">
                <Sparkles size={24} color="#0066FF" />
              </div>
              <h3 className="modal-title">Konsultasi &amp; Permintaan Demo</h3>
              <p className="modal-subtitle">
                Diskusikan kebutuhan transformasi digital institusi atau bisnis Anda bersama tim konsultan NearTech.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group-row">
                <div className="form-field">
                  <label>Nama Lengkap *</label>
                  <div className="input-with-icon">
                    <User size={16} />
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Drs. Budi Santoso"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label>Nama Sekolah / Institusi / Usaha *</label>
                  <div className="input-with-icon">
                    <Building size={16} />
                    <input
                      type="text"
                      required
                      placeholder="Contoh: SMA Negeri 1 Yogyakarta"
                      value={formData.institution}
                      onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="form-group-row">
                <div className="form-field">
                  <label>Nomor WhatsApp / Telepon *</label>
                  <div className="input-with-icon">
                    <Phone size={16} />
                    <input
                      type="tel"
                      required
                      placeholder="0812-xxxx-xxxx"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label>Alamat Email</label>
                  <div className="input-with-icon">
                    <Mail size={16} />
                    <input
                      type="email"
                      placeholder="nama@institusi.sch.id"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="form-field">
                <label>Solusi yang Diminati</label>
                <select
                  value={formData.solution}
                  onChange={(e) => setFormData({ ...formData, solution: e.target.value })}
                  className="modal-select"
                >
                  <option value="NearSchool Suite">NearSchool Suite (Sekolah &amp; Kampus)</option>
                  <option value="NearClinic Suite">NearClinic Suite (Klinik &amp; RS)</option>
                  <option value="NearResto Suite">NearResto Suite (Restoran &amp; F&B)</option>
                  <option value="NearRetail Suite">NearRetail Suite (Toko &amp; Retail)</option>
                  <option value="Custom Software / Web Development">Custom Software / Web Development</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div className="form-field">
                <label>Catatan atau Kebutuhan Khusus</label>
                <textarea
                  rows="3"
                  placeholder="Ceritakan rencana, jumlah pengguna, atau modul yang paling dibutuhkan..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                />
              </div>

              <div className="modal-actions-row">
                <button 
                  type="submit" 
                  className="submit-btn" 
                  disabled={loading}
                >
                  {loading ? 'Mengirim Data...' : (
                    <>
                      <span>Kirim Permintaan Konsultasi</span>
                      <Send size={16} />
                    </>
                  )}
                </button>
                <button 
                  type="button" 
                  className="whatsapp-fast-btn"
                  onClick={handleWhatsAppRedirect}
                >
                  <MessageCircle size={16} />
                  <span>Chat Langsung WhatsApp</span>
                </button>
              </div>

              <div className="modal-privacy-note">
                🔒 Data Anda aman dan hanya digunakan untuk keperluan konsultasi resmi oleh tim NearTech.
                {isSupabaseConfigured && <span className="db-badge">⚡ Terhubung ke Supabase</span>}
              </div>
            </form>
          </>
        ) : (
          <div className="modal-success-view">
            <div className="success-icon-badge">
              <CheckCircle2 size={48} color="#10B981" />
            </div>
            <h3 className="success-title">Terima Kasih, {formData.name}!</h3>
            <p className="success-message">
              Permintaan konsultasi untuk <strong>{formData.institution}</strong> telah berhasil kami terima.
              Tim konsultan NearTech akan segera menghubungi Anda melalui WhatsApp di <strong>{formData.phone}</strong>.
            </p>
            <div className="success-actions">
              <button className="primary-btn" onClick={handleWhatsAppRedirect}>
                <MessageCircle size={18} />
                <span>Buka WhatsApp Sekarang</span>
              </button>
              <button className="secondary-btn" onClick={onClose}>
                Tutup Jendela
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
