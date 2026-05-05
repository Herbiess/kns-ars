import { useState } from 'react';
import { useState, useEffect } from 'react';
import { getStudents, getSettings } from '../db';
function GraduatePortal() {
  const [studentId, setStudentId] = useState('');
  const [error, setError] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [student, setStudent] = useState(false);

  const [students, setStudents] = useState([]);
  const [settings, setSettings] = useState({});
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    async function loadAll() {
      const [s, st] = await Promise.all([getStudents(), getSettings()]);
      setStudents(s);
      setSettings(st);
      setLoadingData(false);
    }
    loadAll();
  }, []);

  const isGradListOpen = () => {
    const gradListYear = '2024/2025';
    const gl = settings.graduationLists?.[gradListYear];
    if (!gl || !gl.open) return false;
    return new Date() <= new Date(gl.closesAt);
  };

  const gradListYear = '2024/2025';
  const gl = settings.graduationLists?.[gradListYear];
  const closesAt = gl?.closesAt ? new Date(gl.closesAt).toDateString() : null;

  // All Year III active students are graduands
  const graduands = students
    .filter(s => s.status === 'active' && s.year === 'Year III')
    .sort((a, b) => `${a.surname} ${a.firstName}`.localeCompare(`${b.surname} ${b.firstName}`));

  const handleLogin = () => {
    if (!studentId.trim()) return setError('Please enter your Student ID.');
    if (!isGradListOpen()) return setError('The graduation list has not been released yet. Please check back later or contact the Dean of Studies office.');
    const found = students.find(s => s.studentId === studentId.trim() && s.status === 'active' && s.year === 'Year III');
    if (!found) return setError('Student ID not found or you are not eligible. Only active Year III students can access this portal.');
    setStudent(found);
    setLoggedIn(true);
    setError('');
  };

  const handlePrint = () => {
    const win = window.open('', '_blank');
    win.document.write(`
      <html>
        <head>
          <title>Graduation List — Class of ${gradListYear}</title>
          <style>
            body { font-family: 'Segoe UI', sans-serif; padding: 40px; color: #1a2332; font-size: 13px; }
            .header { text-align: center; margin-bottom: 32px; padding-bottom: 16px; border-bottom: 3px solid #1a3a6b; }
            .header h1 { font-size: 20px; color: #1a3a6b; margin-bottom: 4px; }
            .header p { color: #6b7a8d; margin: 0; font-size: 12px; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; }
            th { background: #f4f6f8; padding: 10px 14px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; border: 1px solid #d0d7e3; color: #6b7a8d; }
            td { padding: 10px 14px; border: 1px solid #d0d7e3; font-size: 13px; }
            .footer { margin-top: 40px; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 24px; }
            .sig-line { border-top: 1px solid #1a2332; padding-top: 8px; font-size: 11px; color: #6b7a8d; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>KATIGONDO NATIONAL SEMINARY</h1>
            <p>Official Graduation List — Class of ${gradListYear}</p>
            <p>Printed: ${new Date().toDateString()}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Full Name</th>
                <th>Student ID</th>
                <th>Date of Admission</th>
              </tr>
            </thead>
            <tbody>
              ${graduands.map((s, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td><strong>${s.surname}, ${s.firstName} ${s.middleName || ''}</strong></td>
                  <td style="font-family:monospace">${s.studentId}</td>
                  <td>${s.dateOfAdmission}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="footer">
            <div class="sig-line">Dean of Studies</div>
            <div class="sig-line">Rector</div>
            <div class="sig-line">Date</div>
          </div>
        </body>
      </html>
    `);
    win.document.close();
    win.print();
  };

  const styles = {
    page: { minHeight: '100vh', background: '#f4f6f8', fontFamily: 'Inter, Segoe UI, system-ui, sans-serif' },
    header: { background: '#1a3a6b', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64, boxShadow: '0 2px 4px rgba(0,0,0,0.15)' },
    card: { background: '#ffffff', border: '1px solid #d0d7e3', borderRadius: 4, boxShadow: '0 1px 3px rgba(0,0,0,0.06)', marginBottom: 20 },
    th: { padding: '10px 16px', textAlign: 'left', fontSize: 11, color: '#6b7a8d', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 600, background: '#f8f9fb', borderBottom: '1px solid #d0d7e3' },
    td: { padding: '12px 16px', borderBottom: '1px solid #eef0f5', fontSize: 13, color: '#374151' },
  };

  if (loggedIn && student) {
    return (
      <div style={styles.page}>
        <div style={styles.header}>
          <div>
            <div style={{ fontSize: 10, color: '#a0b8d8', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 2 }}>Katigondo National Seminary</div>
            <div style={{ fontSize: 17, fontWeight: 700, color: '#ffffff' }}>Graduation Portal — Class of {gradListYear}</div>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <button onClick={handlePrint}
              style={{ background: '#166534', border: 'none', borderRadius: 4, color: '#ffffff', padding: '8px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
              Print List
            </button>
            <button onClick={() => { setLoggedIn(false); setStudent(null); setStudentId(''); }}
              style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 4, color: '#ffffff', padding: '7px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
              Sign Out
            </button>
          </div>
        </div>

        <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 24px' }}>

          {/* Welcome Banner */}
          <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 4, padding: '20px 24px', marginBottom: 24 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#166534', marginBottom: 4 }}>
              Congratulations, {student.firstName}!
            </div>
            <div style={{ fontSize: 13, color: '#15803d', marginBottom: 4 }}>
              You are confirmed on the graduation list for Class of {gradListYear}. Please report to the Dean of Studies office to complete your graduation process.
            </div>
            {closesAt && (
              <div style={{ fontSize: 12, color: '#166534', fontWeight: 600 }}>
                This portal closes on: {closesAt}
              </div>
            )}
          </div>

          {/* Graduation List */}
          <div style={{ fontSize: 14, fontWeight: 700, color: '#1a3a6b', marginBottom: 12 }}>
            Class of {gradListYear} — {graduands.length} Graduand{graduands.length !== 1 ? 's' : ''}
          </div>

          <div style={{ ...styles.card, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['#', 'Full Name', 'Student ID', 'Date of Admission'].map(h => (
                    <th key={h} style={styles.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {graduands.map((s, i) => (
                  <tr key={s.studentId} style={{ background: s.studentId === student.studentId ? '#f0fdf4' : i % 2 === 0 ? '#ffffff' : '#fafbfd' }}>
                    <td style={{ ...styles.td, color: '#6b7a8d', width: 40 }}>{i + 1}</td>
                    <td style={styles.td}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 36, height: 36, background: '#f4f6f8', border: '1px solid #d0d7e3', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          {s.photo ? <img src={s.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 10, color: '#6b7a8d' }}>?</span>}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: s.studentId === student.studentId ? '#166534' : '#1a2332' }}>
                            {s.surname}, {s.firstName} {s.middleName || ''}
                            {s.studentId === student.studentId && <span style={{ marginLeft: 8, fontSize: 11, background: '#f0fdf4', color: '#166534', border: '1px solid #86efac', borderRadius: 4, padding: '1px 8px', fontWeight: 700 }}>YOU</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ ...styles.td, fontFamily: 'monospace', fontSize: 12 }}>{s.studentId}</td>
                    <td style={{ ...styles.td, fontSize: 12 }}>{s.dateOfAdmission}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 4, padding: '12px 16px', fontSize: 12, color: '#92400e' }}>
            This list is for official graduation purposes only. Academic results and transcripts are available from the Dean of Studies office upon request.
          </div>
        </div>
      </div>
    );
  }

  // Login Screen
  return (
    <div style={{ ...styles.page, display: 'flex', flexDirection: 'column' }}>
      <div style={{ background: '#1a3a6b', padding: '16px 32px', boxShadow: '0 2px 4px rgba(0,0,0,0.15)' }}>
        <div style={{ fontSize: 10, color: '#a0b8d8', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 2 }}>Katigondo National Seminary</div>
        <div style={{ fontSize: 17, fontWeight: 700, color: '#ffffff' }}>Graduation Portal</div>
      </div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
        <div style={{ background: '#ffffff', border: '1px solid #d0d7e3', borderRadius: 4, padding: '40px 36px', width: 420, boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
          <div style={{ textAlign: 'center', marginBottom: 32, paddingBottom: 24, borderBottom: '1px solid #eef0f5' }}>
            {/* Logo/Crest Upload Area */}
            <LogoCrest storageKey="kns_logo" />
            <div style={{ fontSize: 16, fontWeight: 700, color: '#1a2332', marginBottom: 4 }}>Graduation Portal</div>
            <div style={{ fontSize: 13, color: '#6b7a8d' }}>Class of {gradListYear} · Year III Students Only</div>
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 11, color: '#6b7a8d', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 600, marginBottom: 8 }}>Student ID</label>
            <input value={studentId} onChange={e => setStudentId(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleLogin()} placeholder="e.g. KNS/2024/001"
              style={{ display: 'block', width: '100%', boxSizing: 'border-box', background: '#ffffff', border: '1px solid #d0d7e3', borderRadius: 4, padding: '11px 14px', color: '#1a2332', fontSize: 14, outline: 'none' }} />
          </div>
          {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 4, padding: '10px 14px', color: '#991b1b', fontSize: 13, marginBottom: 16 }}>{error}</div>}
          <button onClick={handleLogin} style={{ width: '100%', background: '#1a3a6b', border: 'none', borderRadius: 4, padding: '13px', color: '#ffffff', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
            Access Graduation Portal
          </button>
          <div style={{ marginTop: 16, fontSize: 12, color: '#6b7a8d', textAlign: 'center' }}>For access issues contact the Dean of Studies office</div>
        </div>
      </div>
    </div>
  );
}

// Reusable Logo/Crest component — saves to localStorage
function LogoCrest({ storageKey }) {
  const [logo, setLogo] = useState(() => localStorage.getItem(storageKey) || null);

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      localStorage.setItem(storageKey, reader.result);
      setLogo(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div style={{ margin: '0 auto 16px', position: 'relative', width: 72, height: 72 }}>
      <div style={{ width: 72, height: 72, background: logo ? 'transparent' : '#1a3a6b', border: '2px solid #d0d7e3', borderRadius: 4, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
        {logo
          ? <img src={logo} alt="logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          : <span style={{ color: '#ffffff', fontSize: 14, fontWeight: 700, letterSpacing: 1 }}>KNS</span>
        }
      </div>
      <label style={{ position: 'absolute', bottom: -2, right: -2, width: 22, height: 22, background: '#1a3a6b', border: '2px solid #ffffff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: 12, color: '#ffffff' }}>
        +
        <input type="file" accept="image/*" onChange={handleUpload} style={{ display: 'none' }} />
      </label>
    </div>
  );
}

export { LogoCrest };
export default GraduatePortal;