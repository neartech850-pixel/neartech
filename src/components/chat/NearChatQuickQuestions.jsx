import React from 'react';

export const neartechQuestions = [
  { label: 'Layanan Neartech', question: 'Apa saja layanan yang ditawarkan Neartech?' },
  { label: 'Pilih aplikasi', question: 'Apa perbedaan NearSchool, NearClinic, NearResto, dan NearRetail? Bantu saya memilih aplikasi yang cocok.' },
  { label: 'Produk AI', question: 'Apa itu NEAR AI Suite dan produk AI apa saja yang tersedia?' },
  { label: 'Konsultasi & biaya', question: 'Bagaimana cara konsultasi dan mengetahui biaya layanan Neartech?' },
];

export const neartechServiceRecommendations = [
  { label: 'Solusi AI', question: 'Bagaimana layanan AI Solutions Neartech membantu layanan pelanggan dan produktivitas tim?' },
  { label: 'Otomatisasi bisnis', question: 'Apa yang bisa dibantu oleh layanan Business Automation Neartech untuk mengurangi pekerjaan manual?' },
  { label: 'Website & aplikasi', question: 'Saya ingin tahu layanan pembuatan website dan aplikasi dari Neartech. Bagaimana proses konsultasinya?' },
  { label: 'Data & analitik', question: 'Apa yang ditawarkan layanan Data & Intelligence Neartech untuk membantu membaca data bisnis?' },
  { label: 'Aplikasi bisnis', question: 'Bantu saya memilih antara NearSchool, NearClinic, NearResto, dan NearRetail sesuai kebutuhan saya.' },
  { label: 'Konsultasi layanan', question: 'Bagaimana cara berkonsultasi dengan Neartech untuk memilih layanan dan mengetahui biayanya?' },
];

export default function NearChatQuickQuestions({ onSelect, disabled = false, recommendations = false }) {
  const options = recommendations ? neartechServiceRecommendations : neartechQuestions;
  return <section id="nearchat-questions" className={`nc-quick-questions${recommendations ? ' nc-service-recommendations' : ''}`} aria-label={recommendations ? 'Rekomendasi layanan Neartech' : 'Pertanyaan seputar website Neartech'}>
    <p>{recommendations ? 'Rekomendasi layanan Neartech' : 'Pilih pertanyaan seputar Neartech'}</p>
    {recommendations && <span className="nc-recommendation-note">Pilih layanan yang ingin Anda ketahui.</span>}
    <div>{options.map(({ label, question }) => <button key={label} type="button" disabled={disabled} onClick={() => onSelect(question)}>{label}</button>)}</div>
  </section>;
}
