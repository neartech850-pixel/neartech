import React from 'react';

const products = {
  nearschool: { name: 'NearSchool', description: 'Manajemen sekolah' },
  nearclinic: { name: 'NearClinic', description: 'Operasional klinik' },
  nearresto: { name: 'NearResto', description: 'Restoran dan F&B' },
  nearretail: { name: 'NearRetail', description: 'Toko dan retail' },
};

export default function SuiteBrand({ suite }) {
  const product = products[suite];
  if (!product) return null;

  return <div className="suite-brand">
    <span className="suite-brand-mark" aria-hidden="true"><img src="/images/brand/neartech-n-icon-v3.svg" width="136" height="136" alt="" /></span>
    <div className="suite-brand-copy"><h2>{product.name}</h2><span>{product.description}</span></div>
  </div>;
}
