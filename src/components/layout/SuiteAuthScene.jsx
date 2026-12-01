import React from 'react';

const scenes = {
  nearschool: '/images/blue-ai/characters/nearschool-character-v1.webp',
  nearclinic: '/images/blue-ai/characters/nearclinic-character-v1.webp',
  nearresto: '/images/blue-ai/characters/nearresto-character-v1.webp',
  nearretail: '/images/blue-ai/characters/nearretail-character-v1.webp',
};

export default function SuiteAuthScene({ suite }) {
  const source = scenes[suite];
  if (!source) return null;
  return <figure className="suite-auth-scene" aria-hidden="true">
    <img src={source} width="1536" height="1024" alt="" decoding="async" draggable="false" />
  </figure>;
}
