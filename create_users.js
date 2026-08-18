import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://ranthrosluvnmgfdkdld.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_yfn0q2E780AKq4EtDGiAwA_ctwXQAJs';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const usersToCreate = [
  {
    email: 'resepsionis@nearclinic.com',
    password: 'resep123',
    profile: {
      full_name: 'Siti Resepsionis',
      role: 'Resepsionis',
      is_active: true
    }
  }
];

async function seedUsers() {
  console.log('Memulai pembuatan user di Supabase...');

  for (const u of usersToCreate) {
    console.log(`Mendaftarkan ${u.email}...`);
    
    // 1. Sign up to auth.users
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: u.email,
      password: u.password,
    });

    if (authError) {
      if (authError.message.includes('User already registered')) {
         console.log(`User ${u.email} sudah terdaftar, melewati pendaftaran auth...`);
         // Try to login to get the ID if already registered
         const { data: loginData } = await supabase.auth.signInWithPassword({
            email: u.email,
            password: u.password
         });
         
         if (loginData?.user) {
            await createProfile(loginData.user.id, u.profile);
         }
      } else {
        console.error(`Gagal mendaftar ${u.email}:`, authError.message);
      }
    } else if (authData?.user) {
      console.log(`Berhasil mendaftar ${u.email} dengan ID: ${authData.user.id}`);
      await createProfile(authData.user.id, u.profile);
    }
  }

  console.log('Proses selesai!');
}

async function createProfile(userId, profileData) {
  console.log(`Membuat profil untuk role ${profileData.role}...`);
  // Cek apakah sudah ada
  const { data: existing } = await supabase
    .from('nc_staffs')
    .select('id')
    .eq('role', profileData.role)
    .eq('full_name', profileData.full_name)
    .single();

  if (existing) {
    console.log(`Profil ${profileData.full_name} sudah ada.`);
    return;
  }

  const { error } = await supabase
    .from('nc_staffs')
    .insert([
      {
        id: userId, // Assuming nc_staffs.id is UUID that can match auth.users (if not, we omit it)
        ...profileData
      }
    ]);
  
  if (error) {
     if (error.code === '23505') { // unique constraint
        console.log(`Profil untuk ${profileData.full_name} sudah ada (duplicate key)`);
     } else {
        console.error(`Gagal membuat profil ${profileData.full_name}:`, error.message);
     }
  } else {
    console.log(`Profil ${profileData.full_name} berhasil dibuat!`);
  }
}

seedUsers();
