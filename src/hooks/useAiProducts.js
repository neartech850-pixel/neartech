import { useEffect, useState } from 'react';
import { aiProductCatalog } from '../data/aiProducts';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

export default function useAiProducts() {
  const [products, setProducts] = useState(aiProductCatalog);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;

    let isCurrent = true;
    supabase
      .from('neartech_ai_products')
      .select('slug, name, tagline, card_description, description, target, example, route_path, sort_order')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .then(({ data, error }) => {
        if (!isCurrent || error || !data?.length) return;
        setProducts(data);
      })
      .catch(() => {});

    return () => { isCurrent = false; };
  }, []);

  return products;
}
