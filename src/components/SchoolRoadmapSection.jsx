import React from 'react';
import { Check, School, MonitorCheck, ChartNoAxesCombined, Rocket } from 'lucide-react';
import './SchoolRoadmapSection.css';

const stages = [
  {
    year: 'TAHUN 1',
    phase: 'FONDASI DIGITAL',
    tone: 'blue',
    icon: School,
    items: ['Website Sekolah', 'PPDB Online', 'Informasi Sekolah', 'Pengumuman'],
  },
  {
    year: 'TAHUN 2',
    phase: 'OPTIMALISASI OPERASIONAL',
    tone: 'green',
    icon: MonitorCheck,
    items: ['Absensi Digital', 'Perpustakaan', 'Data Guru & Siswa', 'Surat Menyurat'],
  },
  {
    year: 'TAHUN 3',
    phase: 'INTEGRASI & EFISIENSI',
    tone: 'orange',
    icon: ChartNoAxesCombined,
    items: ['Pembayaran SPP', 'Dashboard & Laporan', 'Manajemen Keuangan', 'Inventaris Sekolah'],
  },
  {
    year: 'TAHUN 4',
    phase: 'TRANSFORMASI LANJUTAN',
    tone: 'purple',
    icon: Rocket,
    items: ['LMS / E-Learning', 'Aplikasi Orang Tua', 'Kantin Digital', 'Analitik & AI Insight'],
  },
];

export default function SchoolRoadmapSection() {
  return (
    <section className="section-wrapper school-roadmap-section" id="roadmap" aria-labelledby="school-roadmap-title">
      <div className="section-container">
        <div className="section-badge-header">
          <div className="badge-title-group">
            <h2 className="badge-title" id="school-roadmap-title">ROADMAP DIGITALISASI SEKOLAH</h2>
            <span className="badge-subtitle">Mulai dari kebutuhan hari ini, kembangkan secara bertahap.</span>
          </div>
        </div>

        <div className="school-roadmap-grid">
          {stages.map(({ year, phase, tone, icon: Icon, items }) => (
            <article className={`school-roadmap-stage school-roadmap-${tone}`} key={year}>
              <div className="school-roadmap-stage-panel">
                <div className="school-roadmap-stage-heading">
                  <h3>{year}</h3>
                  <p>{phase}</p>
                </div>
                <div className="school-roadmap-card">
                  <ul>
                    {items.map((item) => (
                      <li key={item}>
                        <Check size={17} strokeWidth={3} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="school-roadmap-icon" aria-hidden="true">
                <Icon size={40} strokeWidth={1.7} />
              </div>
            </article>
          ))}
        </div>

        <blockquote className="school-roadmap-quote">
          Investasi yang bertumbuh sesuai kebutuhan sekolah,<br className="school-roadmap-quote-break" /> tanpa harus mengganti sistem.
        </blockquote>
      </div>
    </section>
  );
}
