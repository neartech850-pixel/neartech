import { isSupabaseConfigured, supabase } from './supabaseClient';

const storageKey = (userId, slug) => `neartech_ai_workspace:${userId}:${slug}`;
const workflowProducts = { ticket: 'customer-service', task: 'internal-assistant' };
const isWorkflowItem = (itemType, slug) => workflowProducts[itemType] === slug;

export function readLocalWorkspace(userId, slug) {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey(userId, slug)) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function writeLocalWorkspace(userId, slug, items) {
  localStorage.setItem(storageKey(userId, slug), JSON.stringify(items));
}

export async function loadWorkspace(userId, slug) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('neartech_ai_workspace_items')
      .select('id, owner_id, product_slug, item_type, title, payload, created_at')
      .eq('owner_id', userId)
      .eq('product_slug', slug)
      .order('created_at', { ascending: false });
    if (!error) {
      const cloudIds = new Set((data || []).map((item) => item.id));
      const localWorkflowItems = readLocalWorkspace(userId, slug)
        .filter((item) => isWorkflowItem(item.item_type, slug) && !cloudIds.has(item.id))
        .map((item) => ({ ...item, storage_mode: 'local' }));
      return {
        items: [...(data || []), ...localWorkflowItems]
          .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))),
        mode: 'cloud',
      };
    }
  }
  return { items: readLocalWorkspace(userId, slug), mode: 'local' };
}

export async function addWorkspaceItem({ userId, slug, itemType, title, payload, mode }) {
  if (mode === 'cloud') {
    const { data, error } = await supabase.from('neartech_ai_workspace_items')
      .insert({ owner_id: userId, product_slug: slug, item_type: itemType, title, payload })
      .select('id, owner_id, product_slug, item_type, title, payload, created_at')
      .single();
    const oldTypeConstraint = error?.code === '23514' && /neartech_ai_workspace_(?:items_item_type_check|item_type_matches_product)/.test(error.message || '');
    if (oldTypeConstraint && isWorkflowItem(itemType, slug)) {
      const item = {
        id: crypto.randomUUID(),
        owner_id: userId,
        product_slug: slug,
        item_type: itemType,
        title,
        payload,
        created_at: new Date().toISOString(),
        storage_mode: 'local',
      };
      writeLocalWorkspace(userId, slug, [item, ...readLocalWorkspace(userId, slug)]);
      return item;
    }
    if (error) throw error;
    return data;
  }
  const item = { id: crypto.randomUUID(), owner_id: userId, product_slug: slug, item_type: itemType, title, payload, created_at: new Date().toISOString() };
  writeLocalWorkspace(userId, slug, [item, ...readLocalWorkspace(userId, slug)]);
  return item;
}

export async function syncLocalWorkflowItems(userId, slug) {
  if (!supabase) throw new Error('Penyimpanan cloud belum tersedia.');
  const localItems = readLocalWorkspace(userId, slug).filter((item) => isWorkflowItem(item.item_type, slug));
  const synced = [];
  for (const item of localItems) {
    const { data, error } = await supabase.from('neartech_ai_workspace_items')
      .upsert({
        id: item.id,
        owner_id: userId,
        product_slug: slug,
        item_type: item.item_type,
        title: item.title,
        payload: item.payload,
        created_at: item.created_at,
      }, { onConflict: 'id' })
      .select('id, owner_id, product_slug, item_type, title, payload, created_at')
      .single();
    if (error) throw error;
    writeLocalWorkspace(userId, slug, readLocalWorkspace(userId, slug).filter((saved) => saved.id !== item.id));
    synced.push(data);
  }
  return synced;
}

export async function deleteWorkspaceItem({ userId, slug, id, mode }) {
  if (mode === 'cloud') {
    const { error } = await supabase.from('neartech_ai_workspace_items')
      .delete().eq('id', id).eq('owner_id', userId).eq('product_slug', slug);
    if (error) throw error;
    return;
  }
  writeLocalWorkspace(userId, slug, readLocalWorkspace(userId, slug).filter((item) => item.id !== id));
}

export async function updateWorkspaceItem({ userId, slug, id, title, payload, mode }) {
  if (mode === 'cloud') {
    const { data, error } = await supabase.from('neartech_ai_workspace_items')
      .update({ title, payload, updated_at: new Date().toISOString() })
      .eq('id', id).eq('owner_id', userId).eq('product_slug', slug)
      .select('id, owner_id, product_slug, item_type, title, payload, created_at, updated_at')
      .single();
    if (error) throw error;
    return data;
  }
  const items = readLocalWorkspace(userId, slug);
  const index = items.findIndex((item) => item.id === id);
  if (index < 0) throw new Error('Data tidak ditemukan.');
  const updated = { ...items[index], title, payload, updated_at: new Date().toISOString() };
  items[index] = updated;
  writeLocalWorkspace(userId, slug, items);
  return updated;
}

export function scoreLead(lead) {
  const data = lead.payload || {};
  let score = 10;
  const reasons = [];
  if (data.need?.trim()) { score += 25; reasons.push('kebutuhan jelas'); }
  if (Number(data.budget) > 0) { score += 20; reasons.push('anggaran tercatat'); }
  if (data.email || data.phone) { score += 15; reasons.push('kontak tersedia'); }
  if (/demo|proposal|siap|segera|meeting|tertarik/i.test(data.notes || '')) { score += 20; reasons.push('minat tinggi'); }
  if (data.stage === 'negotiation') { score += 10; reasons.push('dalam negosiasi'); }
  return { score: Math.min(score, 100), level: score >= 70 ? 'Prioritas tinggi' : score >= 40 ? 'Perlu tindak lanjut' : 'Perlu kualifikasi', reasons };
}

export function summarizeMetrics(items) {
  const metrics = items.filter((item) => item.item_type === 'metric');
  const byDate = {};
  const byCategory = {};
  let revenue = 0;
  let orders = 0;
  metrics.forEach((item) => {
    const value = Number(item.payload.revenue) || 0;
    const count = Number(item.payload.orders) || 0;
    const date = item.payload.date || '';
    const category = item.payload.category || 'Lainnya';
    revenue += value;
    orders += count;
    byDate[date] = (byDate[date] || 0) + value;
    byCategory[category] = (byCategory[category] || 0) + value;
  });
  const daily = Object.entries(byDate).sort(([a], [b]) => a.localeCompare(b)).map(([date, value]) => ({ date, revenue: value }));
  const categories = Object.entries(byCategory).sort((a, b) => b[1] - a[1]).map(([name, value]) => ({ name, value }));
  const average = daily.length ? revenue / daily.length : 0;
  const anomalies = daily.filter((day) => daily.length >= 3 && average > 0 && (day.revenue > average * 1.8 || day.revenue < average * .4));
  return { metrics, revenue, orders, daily, categories, anomalies, average };
}

const words = (value) => String(value || '').toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter((word) => word.length > 2 && !['yang', 'dan', 'untuk', 'dengan', 'dari', 'atau', 'saya', 'kami', 'anda', 'bagaimana', 'apakah'].includes(word)) || [];
const matchScore = (query, source) => {
  const sourceWords = new Set(words(source));
  return words(query).reduce((score, word) => score + (sourceWords.has(word) ? 1 : 0), 0);
};

export function localWorkspaceAnswer(slug, question, items) {
  if (slug === 'customer-service') {
    const ranked = items.map((item) => ({ item, score: matchScore(question, `${item.title} ${item.payload.answer || ''}`) })).sort((a, b) => b.score - a.score);
    if (!ranked[0]?.score) return 'Belum ada jawaban yang cocok di FAQ Anda. Tambahkan pertanyaan dan jawaban yang relevan, atau teruskan pertanyaan ini kepada staf.';
    return `${ranked[0].item.payload.answer}\n\nSumber: ${ranked[0].item.title}`;
  }
  if (slug === 'sales-assistant') {
    const lead = items.find((item) => question.includes(item.id)) || items[0];
    if (!lead) return 'Tambahkan lead terlebih dahulu agar asisten dapat membuat ringkasan dan draf tindak lanjut.';
    const budget = Number(lead.payload.budget || 0);
    const priority = scoreLead(lead);
    return `Prioritas: ${priority.level} (${priority.score}/100). Dasar penilaian: ${priority.reasons.join(', ') || 'data prospek masih terbatas'}.\nKebutuhan: ${lead.payload.need || 'Belum dijelaskan'}\nAnggaran: ${budget ? `Rp${budget.toLocaleString('id-ID')}` : 'Belum diketahui'}\n\nDraf follow-up:\nHalo ${lead.title}, terima kasih sudah menghubungi NearTech. Kami ingin menindaklanjuti kebutuhan ${lead.payload.need || 'bisnis Anda'}. Apakah ada waktu yang cocok untuk berdiskusi lebih lanjut?\n\nTinjau draf ini sebelum dikirim.`;
  }
  if (slug === 'internal-assistant') {
    const ranked = items.map((item) => ({ item, score: matchScore(question, `${item.title} ${item.payload.content || ''}`) })).sort((a, b) => b.score - a.score);
    if (!ranked[0]?.score) return 'Saya belum menemukan informasi yang cocok pada dokumen internal yang tersedia. Periksa dokumen sumber atau tanyakan kepada penanggung jawab.';
    return `Bagian dokumen yang paling relevan:\n${String(ranked[0].item.payload.content || '').slice(0, 700)}\n\nSumber: ${ranked[0].item.title}. Pastikan prosedur akhir sesuai dokumen asli.`;
  }
  const metrics = items.filter((item) => item.item_type === 'metric');
  if (!metrics.length) return 'Tambahkan data penjualan terlebih dahulu agar analisis dapat dibuat.';
  const revenue = metrics.reduce((total, item) => total + Number(item.payload.revenue || 0), 0);
  const orders = metrics.reduce((total, item) => total + Number(item.payload.orders || 0), 0);
  const byCategory = Object.entries(metrics.reduce((acc, item) => {
    const category = item.payload.category || 'Lainnya';
    acc[category] = (acc[category] || 0) + Number(item.payload.revenue || 0);
    return acc;
  }, {})).sort((a, b) => b[1] - a[1]);
  const monthly = metrics.reduce((acc, item) => {
    const month = String(item.payload.date || '').slice(0, 7);
    if (month) acc[month] = (acc[month] || 0) + Number(item.payload.revenue || 0);
    return acc;
  }, {});
  const months = Object.keys(monthly).sort();
  const latest = months.at(-1);
  const previous = months.at(-2);
  const change = previous && monthly[previous] > 0 ? ((monthly[latest] - monthly[previous]) / monthly[previous]) * 100 : null;
  const comparison = change === null ? 'Tambahkan data dari periode lain untuk melihat perubahan bulanan.' : `Penjualan ${latest} ${change < 0 ? 'turun' : 'naik'} ${Math.abs(change).toFixed(1)}% dibanding ${previous}.`;
  return `Dari ${metrics.length} catatan yang tersimpan, total penjualan Rp${revenue.toLocaleString('id-ID')} dari ${orders.toLocaleString('id-ID')} pesanan. Kategori dengan penjualan tertinggi: ${byCategory[0]?.[0] || 'Belum ada'} (Rp${Number(byCategory[0]?.[1] || 0).toLocaleString('id-ID')}).\n\n${comparison}\n\nIni ringkasan dasar data yang tersedia. Bandingkan periode dengan cakupan yang setara dan periksa konteks operasional sebelum mengambil keputusan.`;
}
