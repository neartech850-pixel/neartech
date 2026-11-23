import React from 'react';
import NearRestoLayout from '../../components/layout/NearRestoLayout';
import { Hammer } from 'lucide-react';

export default function NearRestoPlaceholder({ title }) {
  const role = localStorage.getItem('nearresto_role') || 'Admin';
  const userName = localStorage.getItem('nearresto_name') || role;

  return (
    <NearRestoLayout role={role} userName={userName}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 'calc(100vh - 120px)', color: '#64748b' }}>
        <Hammer size={64} style={{ marginBottom: '24px', opacity: 0.5, color: '#d97706' }} />
        <h2 style={{ color: '#1e293b', marginBottom: '8px' }}>Halaman {title}</h2>
        <p>Fitur ini masih dalam tahap pengembangan (Under Construction).</p>
      </div>
    </NearRestoLayout>
  );
}
