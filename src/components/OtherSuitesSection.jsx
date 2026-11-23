import React from 'react';
import { Check } from 'lucide-react';
import { suites } from '../data/companyData';
import './OtherSuitesSection.css';

const details = {
  nearclinic: {
    label: 'Solusi kesehatan',
    description: 'Hubungkan pendaftaran, antrean, rekam medis elektronik, farmasi, dan kasir dalam satu alur layanan. Tim klinik dapat melihat informasi yang dibutuhkan pada setiap tahap kunjungan pasien.',
    image: '/images/nearclinic-dashboard.svg',
    imageAlt: 'Ilustrasi dashboard NearClinic dengan antrean pasien, jadwal dokter, dan ringkasan layanan',
  },
  nearresto: {
    label: 'Solusi restoran',
    description: 'Terima pesanan dari kasir dan menu QR, teruskan ke dapur, lalu pantau transaksi serta persediaan bahan dalam satu sistem. Cocok untuk operasional satu gerai maupun beberapa outlet.',
    image: '/images/nearresto-dashboard.svg',
    imageAlt: 'Ilustrasi dashboard NearResto dengan pesanan, menu, dan ringkasan penjualan',
  },
  nearretail: {
    label: 'Solusi ritel',
    description: 'Satukan kasir, katalog produk, stok gudang, dan data pelanggan agar aktivitas toko lebih mudah dipantau. Lihat produk yang paling laku dan persediaan yang perlu diisi ulang.',
    image: '/images/nearretail-dashboard.svg',
    imageAlt: 'Ilustrasi dashboard NearRetail dengan inventaris, penjualan, dan stok produk',
  },
};

export default function OtherSuitesSection({ onOpenDemo }) {
  return (
    <section className="section-wrapper suite-details-section" aria-label="Detail solusi NearTech lainnya">
      <div className="section-container suite-details-container">
        {suites.filter((suite) => details[suite.id]).map((suite) => {
          const detail = details[suite.id];
          return (
            <article className={`suite-story suite-story-${suite.id}`} id={suite.id} key={suite.id} style={{ '--suite-accent': suite.color, '--suite-tint': suite.bgLight }}>
              <div className="suite-story-copy">
                <span className="suite-story-label">{detail.label}</span>
                <h2>{suite.name}</h2>
                <p className="suite-story-subtitle">{suite.subtitle}</p>
                <p className="suite-story-description">{detail.description}</p>
                <p className="suite-story-target"><strong>Untuk:</strong> {suite.target}</p>
                <h3>Fitur utama</h3>
                <ul className="suite-story-features">
                  {suite.modules.slice(0, 4).map((module) => (
                    <li key={module}><Check size={17} strokeWidth={3} aria-hidden="true" /><span>{module}</span></li>
                  ))}
                </ul>
                <div className="suite-story-actions">
                  <button className="suite-story-secondary" type="button" onClick={() => onOpenDemo?.(suite.name)}>Jadwalkan Demo</button>
                </div>
              </div>
              <figure className="suite-story-visual">
                <img src={detail.image} alt={detail.imageAlt} loading="lazy" />
                <figcaption>Ilustrasi tampilan {suite.name}</figcaption>
              </figure>
            </article>
          );
        })}
      </div>
    </section>
  );
}
