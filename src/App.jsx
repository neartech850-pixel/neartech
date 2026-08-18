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

// NearRetail
import NearRetailLogin from './pages/nearretail/login';
import NearRetailDashboard from './pages/nearretail/dashboard';

import DataSekolah from './pages/nearschool/DataSekolah';
import DataGuru from './pages/nearschool/DataGuru';
import Akademik from './pages/nearschool/Akademik';
import Keuangan from './pages/nearschool/Keuangan';
import PPDB from './pages/nearschool/PPDB';
import Laporan from './pages/nearschool/Laporan';
import Pengumuman from './pages/nearschool/Pengumuman';
import Pengaturan from './pages/nearschool/Pengaturan';

// CBT Modules
import BankSoal from './pages/nearschool/cbt/BankSoal';
import EditSoal from './pages/nearschool/cbt/EditSoal';
import JadwalUjian from './pages/nearschool/cbt/JadwalUjian';
import MonitorUjian from './pages/nearschool/cbt/MonitorUjian';
import UjianSiswa from './pages/nearschool/cbt/UjianSiswa';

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

        {/* NearSchool Principal Modules */}
        <Route path="/nearschool/data-sekolah" element={<DataSekolah />} />
        <Route path="/nearschool/data-guru" element={<DataGuru />} />
        <Route path="/nearschool/akademik" element={<Akademik />} />
        <Route path="/nearschool/keuangan" element={<Keuangan />} />
        <Route path="/nearschool/ppdb" element={<PPDB />} />
        <Route path="/nearschool/laporan" element={<Laporan />} />
        <Route path="/nearschool/pengumuman" element={<Pengumuman />} />
        {/* CBT Routing */}
        <Route path="/nearschool/cbt/bank-soal" element={<BankSoal />} />
        <Route path="/nearschool/cbt/bank-soal/edit/:id" element={<EditSoal />} />
        <Route path="/nearschool/cbt/jadwal" element={<JadwalUjian />} />
        <Route path="/nearschool/cbt/hasil" element={<MonitorUjian />} />
        <Route path="/nearschool/cbt/ujian" element={<UjianSiswa />} />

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

        {/* NearResto Suites */}
        <Route path="/nearresto/login" element={<NearRestoLogin />} />
        <Route path="/nearresto/dashboard" element={<NearRestoDashboard />} />

        {/* NearRetail Suites */}
        <Route path="/nearretail/login" element={<NearRetailLogin />} />
        <Route path="/nearretail/dashboard" element={<NearRetailDashboard />} />

      </Routes>
    </BrowserRouter>
  );
}
