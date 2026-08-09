import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import NearschoolLogin from './pages/nearschool/login';
import NearschoolRegister from './pages/nearschool/register';
import NearschoolVerify from './pages/nearschool/verify';
import PlaceholderPage from './pages/nearschool/PlaceholderPage';
import DashboardKepalaSekolah from './pages/nearschool/dashboard/DashboardKepalaSekolah';
import DashboardGuru from './pages/nearschool/dashboard/DashboardGuru';
import DashboardTataUsaha from './pages/nearschool/dashboard/DashboardTataUsaha';
import DashboardOrangTua from './pages/nearschool/dashboard/DashboardOrangTua';
import DataSiswaRead from './pages/nearschool/read';
import DataSiswaCreate from './pages/nearschool/create';
import DataSiswaUpdate from './pages/nearschool/update';
import DataSiswaDelete from './pages/nearschool/delete';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        
        {/* NearSchool Auth */}
        <Route path="/nearschool/login" element={<NearschoolLogin />} />
        <Route path="/nearschool/register" element={<NearschoolRegister />} />
        <Route path="/nearschool/verify" element={<NearschoolVerify />} />

        {/* NearSchool Dashboards */}
        <Route path="/nearschool/dashboard/kepala-sekolah" element={<DashboardKepalaSekolah />} />
        <Route path="/nearschool/dashboard/guru" element={<DashboardGuru />} />
        <Route path="/nearschool/dashboard/tata-usaha" element={<DashboardTataUsaha />} />
        <Route path="/nearschool/dashboard/orang-tua" element={<DashboardOrangTua />} />
        
        {/* Default dashboard redirect for testing */}
        <Route path="/nearschool/dashboard" element={<Navigate to="/nearschool/dashboard/kepala-sekolah" replace />} />

        {/* NearSchool CRUD (Data Siswa) */}
        <Route path="/nearschool/data-siswa" element={<DataSiswaRead />} />
        <Route path="/nearschool/data-siswa/create" element={<DataSiswaCreate />} />
        <Route path="/nearschool/data-siswa/update/:id" element={<DataSiswaUpdate />} />
        <Route path="/nearschool/data-siswa/delete/:id" element={<DataSiswaDelete />} />

        {/* NearSchool Placeholder Routes */}
        <Route path="/nearschool/data-sekolah" element={<PlaceholderPage title="Data Sekolah" description="Modul profil instansi dan infrastruktur sedang dibangun." />} />
        <Route path="/nearschool/data-guru" element={<PlaceholderPage title="Data Guru & Staf" description="Sistem kepegawaian untuk guru dan staf akan segera hadir." />} />
        <Route path="/nearschool/akademik" element={<PlaceholderPage title="Sistem Akademik" description="Manajemen kurikulum, jadwal pelajaran, dan nilai siswa." />} />
        <Route path="/nearschool/keuangan" element={<PlaceholderPage title="Keuangan & SPP" description="Fitur pembayaran SPP dan laporan arus kas dalam pengerjaan." />} />
        <Route path="/nearschool/ppdb" element={<PlaceholderPage title="Modul PPDB" description="Penerimaan Peserta Didik Baru (PPDB) versi digital." />} />
        <Route path="/nearschool/laporan" element={<PlaceholderPage title="Laporan & Statistik" description="Generate laporan akademik dan absensi." />} />
        <Route path="/nearschool/pengumuman" element={<PlaceholderPage title="Papan Pengumuman" description="Modul notifikasi terpusat untuk warga sekolah." />} />
        <Route path="/nearschool/pengaturan" element={<PlaceholderPage title="Pengaturan Sistem" description="Konfigurasi tahun ajaran, role, dan pengaturan aplikasi." />} />

      </Routes>
    </BrowserRouter>
  );
}
