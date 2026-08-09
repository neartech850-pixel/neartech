import React from 'react';
import SuiteLayout from '../../components/layout/SuiteLayout';
import { Settings, Wrench } from 'lucide-react';

export default function PlaceholderPage({ title, description = 'Halaman ini sedang dalam tahap pengembangan.' }) {
  return (
    <SuiteLayout role="Administrator" userName="Admin">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center' }}>
        <div style={{ width: '80px', height: '80px', background: '#f1f5f9', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 24px', position: 'relative' }}>
          <Settings size={36} color="#64748b" style={{ position: 'absolute', top: 20, left: 20 }} />
          <Wrench size={30} color="#94a3b8" style={{ position: 'absolute', bottom: 15, right: 15 }} />
        </div>
        <h2 style={{ margin: '0 0 12px', fontSize: '2rem', color: '#1e293b' }}>{title}</h2>
        <p style={{ margin: '0 0 32px', color: '#64748b', fontSize: '1.1rem', maxWidth: '400px', lineHeight: '1.6' }}>
          {description}
        </p>
        <div style={{ background: '#eff6ff', color: '#2563eb', padding: '12px 24px', borderRadius: '8px', fontWeight: '500', fontSize: '0.95rem' }}>
          Setelah Anda tambahkan data {title}, maka data akan muncul di sini.
        </div>
      </div>
    </SuiteLayout>
  );
}
