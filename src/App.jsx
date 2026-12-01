import React, { useLayoutEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { maskSuitePathInAddressBar } from './lib/suitePathMask';
import LandingLogo from './components/LandingLogo';
import Landing from './pages/Landing';
import NearschoolLogin from './pages/nearschool/login';
import MuridLogin from './pages/nearschool/login/MuridLogin';
import NearschoolRegister from './pages/nearschool/register';
import NearschoolVerify from './pages/nearschool/verify';
import PlaceholderPage from './pages/nearschool/PlaceholderPage';
import DashboardKepalaSekolah from './pages/nearschool/dashboard/DashboardKepalaSekolah';
import DashboardGuru from './pages/nearschool/dashboard/DashboardGuru';
import DashboardTataUsaha from './pages/nearschool/dashboard/DashboardTataUsaha';
import DashboardOrangTua from './pages/nearschool/dashboard/DashboardOrangTua';
import DashboardMurid from './pages/nearschool/dashboard/DashboardMurid'; // will rename file or just change display text
import DataMuridRead from './pages/nearschool/read';
import DataMuridCreate from './pages/nearschool/create';
import DataMuridUpdate from './pages/nearschool/update';
import DataMuridDelete from './pages/nearschool/delete';

// NearClinic
import NearClinicLogin from './pages/nearclinic/login';
import NearClinicDashboard from './pages/nearclinic/dashboard';
import NearClinicDataPasien from './pages/nearclinic/DataPasien';
import NearClinicJadwalTemu from './pages/nearclinic/JadwalTemu';
import NearClinicTriage from './pages/nearclinic/Triage';
import NearClinicRekamMedis from './pages/nearclinic/RekamMedis';
import NearClinicDataDokter from './pages/nearclinic/DataDokter';
import NearClinicFarmasi from './pages/nearclinic/Farmasi';
import NearClinicKeuangan from './pages/nearclinic/Keuangan';
import NearClinicNotifikasi from './pages/nearclinic/Notifikasi';
import NearClinicPengaturan from './pages/nearclinic/Pengaturan';
import LoginPasien from './pages/nearclinic/portal-pasien/LoginPasien';
import DashboardPasien from './pages/nearclinic/portal-pasien/DashboardPasien';

// NearResto
import NearRestoLogin from './pages/nearresto/login';
import NearRestoDashboard from './pages/nearresto/dashboard';
import NearRestoPesanan from './pages/nearresto/Pesanan';
import NearRestoKeuangan from './pages/nearresto/Keuangan';
import NearRestoMenu from './pages/nearresto/Menu';
import NearRestoStok from './pages/nearresto/Stok';
import NearRestoPegawai from './pages/nearresto/Pegawai';
import NearRestoPelanggan from './pages/nearresto/Pelanggan';
import NearRestoNotifikasi from './pages/nearresto/Notifikasi';
import NearRestoPengaturan from './pages/nearresto/Pengaturan';
import CustomerMenu from './pages/nearresto/CustomerMenu';

// NearRetail
import NearRetailLogin from './pages/nearretail/login';
import NearRetailResetPassword from './pages/nearretail/ResetPassword';
import NearRetailDashboard from './pages/nearretail/dashboard';
import NearRetailCustomerPortal from './pages/nearretail/CustomerPortal';
import NearRetailPegawai from './pages/nearretail/Pegawai';
import NearRetailPelanggan from './pages/nearretail/Pelanggan';
import NearRetailBarang from './pages/nearretail/Barang';
import NearRetailTransaksi from './pages/nearretail/Transaksi';
import NearRetailPromo from './pages/nearretail/Promo';
import AIProductPage from './pages/AIProductPage';
import AISuitePage from './pages/ai/AISuitePage';
import AIAuthPage from './pages/ai/AIAuthPage';
import AIWorkspacePage from './pages/ai/AIWorkspacePage';

import DataSekolah from './pages/nearschool/DataSekolah';
import DataGuru from './pages/nearschool/DataGuru';
import Akademik from './pages/nearschool/Akademik';
import Absensi from './pages/nearschool/Absensi';
import Keuangan from './pages/nearschool/Keuangan';
import Laporan from './pages/nearschool/Laporan';
import Pengumuman from './pages/nearschool/Pengumuman';
import Pengaturan from './pages/nearschool/Pengaturan';

// CBT Modules
import BankSoal from './pages/nearschool/cbt/BankSoal';
import EditSoal from './pages/nearschool/cbt/EditSoal';
import JadwalUjian from './pages/nearschool/cbt/JadwalUjian';
import MonitorUjian from './pages/nearschool/cbt/MonitorUjian';
import UjianMurid from './pages/nearschool/cbt/UjianMurid'; // will rename file or just change display text
import SuiteDesign from './components/layout/SuiteDesign';
import { NearChatAdminRoot, NearChatAdminLogin, RequireChatAdmin } from './pages/admin/chat/NearChatAdminAuth';
import NearChatAdminPage from './pages/admin/chat/NearChatAdminPage';

function SuitePathMask() {
  const location = useLocation();

  useLayoutEffect(() => {
    maskSuitePathInAddressBar(location.pathname, location.search, location.hash);
  }, [location.pathname, location.search, location.hash]);

  return null;
}

function SuiteEntryHeader() {
  const { pathname } = useLocation();
  const suitePrefixes = ['/nearschool', '/nearclinic', '/nearresto', '/nearretail'];
  const isSuitePage = suitePrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  const isEntryPage = pathname.includes('/login') || pathname.endsWith('/register') || pathname.endsWith('/verify') || pathname.endsWith('/reset-password');

  if (!isSuitePage || !isEntryPage) return null;

  return (
    <header className="suite-entry-header">
      <Link className="suite-entry-back" to="/" aria-label="Kembali ke halaman awal" title="Kembali ke halaman awal">
        <ArrowLeft size={20} aria-hidden="true" />
      </Link>
      <LandingLogo variant="dark" />
    </header>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <SuitePathMask />
      <SuiteDesign>
      <SuiteEntryHeader />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/admin/chat" element={<NearChatAdminRoot />}>
          <Route path="login" element={<NearChatAdminLogin />} />
          <Route index element={<RequireChatAdmin><NearChatAdminPage /></RequireChatAdmin>} />
          <Route path="history" element={<RequireChatAdmin><NearChatAdminPage history /></RequireChatAdmin>} />
          <Route path="conversations/:id" element={<RequireChatAdmin><NearChatAdminPage /></RequireChatAdmin>} />
        </Route>
        <Route path="/ai" element={<AISuitePage />} />
        <Route path="/ai/:slug/login" element={<AIAuthPage mode="login" />} />
        <Route path="/ai/:slug/register" element={<AIAuthPage mode="register" />} />
        <Route path="/ai/:slug/app" element={<AIWorkspacePage />} />
        <Route path="/ai/:slug" element={<AIProductPage />} />
        
        {/* NearSchool Auth */}
        <Route path="/nearschool/login" element={<NearschoolLogin />} />
        <Route path="/nearschool/login/murid" element={<MuridLogin />} />
        <Route path="/nearschool/register" element={<NearschoolRegister />} />
        <Route path="/nearschool/verify" element={<NearschoolVerify />} />

        {/* NearSchool Dashboards */}
        <Route path="/nearschool/dashboard/kepala-sekolah" element={<DashboardKepalaSekolah />} />
        <Route path="/nearschool/dashboard/guru" element={<DashboardGuru />} />
        <Route path="/nearschool/dashboard/tata-usaha" element={<DashboardTataUsaha />} />
        <Route path="/nearschool/dashboard/orang-tua" element={<DashboardOrangTua />} />
        <Route path="/nearschool/dashboard/murid" element={<DashboardMurid />} />
        
        {/* Default dashboard redirect for testing */}
        <Route path="/nearschool/dashboard" element={<Navigate to="/nearschool/dashboard/kepala-sekolah" replace />} />

        {/* NearSchool CRUD (Data Murid) */}
        <Route path="/nearschool/data-murid" element={<DataMuridRead />} />
        <Route path="/nearschool/data-murid/create" element={<DataMuridCreate />} />
        <Route path="/nearschool/data-murid/update/:id" element={<DataMuridUpdate />} />
        <Route path="/nearschool/data-murid/delete/:id" element={<DataMuridDelete />} />

        {/* NearSchool Principal Modules */}
        <Route path="/nearschool/data-sekolah" element={<DataSekolah />} />
        <Route path="/nearschool/data-guru" element={<DataGuru />} />
        <Route path="/nearschool/akademik" element={<Akademik />} />
        <Route path="/nearschool/absensi" element={<Absensi />} />
        <Route path="/nearschool/keuangan" element={<Keuangan />} />
        <Route path="/nearschool/laporan" element={<Laporan />} />
        <Route path="/nearschool/pengumuman" element={<Pengumuman />} />
        {/* CBT Routing */}
        <Route path="/nearschool/cbt/bank-soal" element={<BankSoal />} />
        <Route path="/nearschool/cbt/bank-soal/edit/:id" element={<EditSoal />} />
        <Route path="/nearschool/cbt/jadwal" element={<JadwalUjian />} />
        <Route path="/nearschool/cbt/hasil" element={<MonitorUjian />} />
        <Route path="/nearschool/cbt/ujian" element={<UjianMurid />} />

        {/* NearClinic Suites */}
        <Route path="/nearclinic/login" element={<NearClinicLogin />} />
        <Route path="/nearclinic/dashboard" element={<NearClinicDashboard />} />
        <Route path="/nearclinic/data-pasien" element={<NearClinicDataPasien />} />
        <Route path="/nearclinic/jadwal" element={<NearClinicJadwalTemu />} />
        <Route path="/nearclinic/triage" element={<NearClinicTriage />} />
        <Route path="/nearclinic/rekam-medis" element={<NearClinicRekamMedis />} />
        <Route path="/nearclinic/data-dokter" element={<NearClinicDataDokter />} />
        <Route path="/nearclinic/farmasi" element={<NearClinicFarmasi />} />
        <Route path="/nearclinic/keuangan" element={<NearClinicKeuangan />} />
        <Route path="/nearclinic/notifikasi" element={<NearClinicNotifikasi />} />
        <Route path="/nearclinic/pengaturan" element={<NearClinicPengaturan />} />
        
        {/* NearClinic Portal Pasien */}
        <Route path="/nearclinic/portal-pasien/login" element={<LoginPasien />} />
        <Route path="/nearclinic/portal-pasien/dashboard" element={<DashboardPasien />} />

        {/* NearResto Public Route (E-Menu) */}
        <Route path="/nearresto/order" element={<CustomerMenu />} />

        {/* NearResto Suites */}
        <Route path="/nearresto/login" element={<NearRestoLogin />} />
        <Route path="/nearresto/dashboard" element={<NearRestoDashboard />} />
        <Route path="/nearresto/pesanan" element={<NearRestoPesanan />} />
        <Route path="/nearresto/keuangan" element={<NearRestoKeuangan />} />
        <Route path="/nearresto/menu" element={<NearRestoMenu />} />
        <Route path="/nearresto/stok" element={<NearRestoStok />} />
        <Route path="/nearresto/pegawai" element={<NearRestoPegawai />} />
        <Route path="/nearresto/pelanggan" element={<NearRestoPelanggan />} />
        <Route path="/nearresto/notifikasi" element={<NearRestoNotifikasi />} />
        <Route path="/nearresto/pengaturan" element={<NearRestoPengaturan />} />

        {/* NearRetail Suites */}
        <Route path="/nearretail/member" element={<NearRetailCustomerPortal />} />
        <Route path="/nearretail/login" element={<NearRetailLogin />} />
        <Route path="/nearretail/reset-password" element={<NearRetailResetPassword />} />
        <Route path="/nearretail/dashboard" element={<NearRetailDashboard />} />
        <Route path="/nearretail/pegawai" element={<NearRetailPegawai />} />
        <Route path="/nearretail/pelanggan" element={<NearRetailPelanggan />} />
        <Route path="/nearretail/barang" element={<NearRetailBarang />} />
        <Route path="/nearretail/transaksi" element={<NearRetailTransaksi />} />
        <Route path="/nearretail/promo" element={<NearRetailPromo />} />

      </Routes>
      </SuiteDesign>
    </BrowserRouter>
  );
}
