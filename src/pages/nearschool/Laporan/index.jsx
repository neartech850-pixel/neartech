import React, { useState, useEffect } from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { FileDown, FileText, Database, Receipt, Loader2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';
import * as XLSX from 'xlsx';

export default function Laporan() {
  const [activeYear, setActiveYear] = useState('Memuat...');
  const [totalStudents, setTotalStudents] = useState('...');
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(null); // Track which report is downloading

  useEffect(() => {
    async function fetchLaporanMetadata() {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        // Fetch active academic year
        const { data: yearData } = await supabase
          .from('academic_years')
          .select('name')
          .eq('is_active', true)
          .single();
        
        if (yearData) {
          setActiveYear(yearData.name);
        } else {
          setActiveYear('T.A 2024/2025');
        }

        // Fetch total students for the database report
        const { count } = await supabase
          .from('students')
          .select('*', { count: 'exact', head: true });
        
        if (count !== null) {
          setTotalStudents(count);
        }
      } catch (error) {
        console.error('Error fetching metadata:', error);
        setActiveYear('T.A Saat Ini');
      } finally {
        setLoading(false);
      }
    }

    fetchLaporanMetadata();
  }, []);

  const downloadExcel = (data, filename) => {
    if (!data || data.length === 0) {
      alert('Data kosong atau tidak ditemukan di database.');
      return;
    }
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data");
    XLSX.writeFile(workbook, `${filename}.xlsx`);
  };

  const handleDownload = async (reportType) => {
    if (!isSupabaseConfigured) {
      alert('Supabase belum dikonfigurasi. Tidak dapat mengunduh data.');
      return;
    }
    setDownloading(reportType);
    
    try {
      if (reportType === 'absensi') {
        const { data, error } = await supabase
          .from('attendance_records')
          .select(`
            id,
            status,
            note,
            created_at,
            students ( full_name, nis ),
            attendance_sessions ( date, attendance_type )
          `);
        
        if (error) throw error;
        
        // Flatten nested data for Excel
        const flatData = data.map(row => ({
          'Tanggal': row.attendance_sessions?.date || '-',
          'Tipe Sesi': row.attendance_sessions?.attendance_type || '-',
          'Nama Murid': row.students?.full_name || '-',
          'NIS': row.students?.nis || '-',
          'Status Kehadiran': row.status,
          'Catatan': row.note || '-',
          'Tercatat Pada': new Date(row.created_at).toLocaleString('id-ID')
        }));
        downloadExcel(flatData, `Laporan_Absensi_${activeYear.replace('/', '-')}`);
      
      } else if (reportType === 'murid') {
        const { data, error } = await supabase
          .from('students')
          .select('nis, nisn, full_name, class_name, status, created_at');
        
        if (error) throw error;
        
        // Format dates
        const formattedData = data.map(row => ({
          'NIS': row.nis || '-',
          'NISN': row.nisn || '-',
          'Nama Lengkap': row.full_name || '-',
          'Kelas': row.class_name || '-',
          'Status': row.status || '-',
          'Tanggal Daftar': new Date(row.created_at).toLocaleDateString('id-ID')
        }));
        downloadExcel(formattedData, `Data_Induk_Murid_${activeYear.replace('/', '-')}`);
      
      } else if (reportType === 'nilai') {
        const { data, error } = await supabase
          .from('report_cards')
          .select(`
            id,
            final_score,
            notes,
            created_at,
            students ( full_name, nis ),
            semesters ( name )
          `);
        
        if (error) throw error;
        
        // Flatten nested data for Excel
        const flatData = data.map(row => ({
          'Nama Murid': row.students?.full_name || '-',
          'NIS': row.students?.nis || '-',
          'Semester': row.semesters?.name || '-',
          'Nilai Akhir': row.final_score,
          'Catatan': row.notes || '-',
          'Tanggal Rapor': new Date(row.created_at).toLocaleDateString('id-ID')
        }));
        downloadExcel(flatData, `Laporan_Nilai_Rapor_${activeYear.replace('/', '-')}`);
      }
    } catch (error) {
      console.error(`Error downloading ${reportType}:`, error);
      alert(`Gagal mengunduh laporan: ${error.message}`);
    } finally {
      setDownloading(null);
    }
  };

  const reports = [
    { 
      type: 'absensi',
      title: 'Laporan Absensi Murid', 
      desc: 'Rekap kehadiran bulanan seluruh kelas berdasarkan data sesi absensi.', 
      icon: <FileText size={32} color="#3b82f6" />, 
      date: 'Bulan Ini' 
    },
    { 
      type: 'murid',
      title: 'Data Induk Murid', 
      desc: `Eksport seluruh data murid (${totalStudents} terdaftar) ke format Excel/CSV.`, 
      icon: <Database size={32} color="#8b5cf6" />, 
      date: activeYear 
    },
    { 
      type: 'nilai',
      title: 'Laporan Nilai & Rapor', 
      desc: 'Unduh rekapitulasi nilai akhir dan rapor murid dari database LMS.', 
      icon: <Receipt size={32} color="#10b981" />, 
      date: activeYear 
    },
  ];

  return (
    <SuiteLayout role="Kepala Sekolah" userName="Bpk. Budi Santoso">
      <div className="dashboard-card" style={{ padding: '32px' }}>
        <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Pusat Laporan</h2>
        <p style={{ margin: '0 0 32px', color: '#64748b' }}>Unduh rekapitulasi data sekolah dalam berbagai format (Terhubung ke Supabase).</p>

        {loading ? (
           <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
             <Loader2 size={32} color="#3b82f6" style={{ animation: 'spin 1s linear infinite' }} />
             <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
           </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: '24px' }}>
            {reports.map((report, i) => (
              <div key={i} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div style={{ background: '#f1f5f9', padding: '12px', borderRadius: '12px' }}>{report.icon}</div>
                  <span style={{ fontSize: '0.8rem', color: '#64748b', background: '#e2e8f0', padding: '4px 8px', borderRadius: '4px' }}>{report.date}</span>
                </div>
                <h3 style={{ margin: '0 0 8px', color: '#1e293b', fontSize: '1.1rem' }}>{report.title}</h3>
                <p style={{ margin: '0 0 24px', color: '#64748b', fontSize: '0.9rem', flex: 1 }}>{report.desc}</p>
                
                <button 
                  onClick={() => handleDownload(report.type)}
                  disabled={downloading !== null}
                  style={{ 
                    width: '100%', 
                    padding: '12px', 
                    background: downloading === report.type ? '#94a3b8' : '#3b82f6', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '8px', 
                    fontWeight: '500', 
                    cursor: downloading !== null ? 'not-allowed' : 'pointer', 
                    display: 'flex', 
                    justifyContent: 'center', 
                    alignItems: 'center', 
                    gap: '8px',
                    transition: 'background 0.2s'
                  }}
                >
                  {downloading === report.type ? (
                    <>
                      <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> 
                      Mengunduh...
                    </>
                  ) : (
                    <>
                      <FileDown size={18} /> Download (Excel)
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </SuiteLayout>
  );
}
