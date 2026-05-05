import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Students from './components/Students';
import CourseUnits from './components/CourseUnits';
import MarksEntry from './components/MarksEntry';
import Results from './components/Results';
import GradingScale from './components/GradingScale';
import Archives from './components/Archives';
import Settings from './components/Settings';
import StudentPortal from './components/StudentPortal';
import Assessment from './components/Assessment';
import Alumni from './components/Alumni';
import GraduatePortal from './components/GraduatePortal';
import { LogoCrest } from './components/GraduatePortal';
import { getStudents, getCourseUnits, getGradingScale, getSettings, saveStudent, saveCourseUnit, deleteCourseUnit, saveGradingScale, saveSettings } from './db';
export const C = {
  primary: '#1a3a6b',
  primaryDark: '#122a52',
  primaryLight: '#e8eef5',
  accent: '#2563eb',
  success: '#166534',
  successBg: '#f0fdf4',
  successBorder: '#86efac',
  danger: '#991b1b',
  dangerBg: '#fef2f2',
  dangerBorder: '#fecaca',
  warning: '#92400e',
  warningBg: '#fffbeb',
  warningBorder: '#fcd34d',
  white: '#ffffff',
  pageBg: '#f4f6f8',
  cardBg: '#ffffff',
  border: '#d0d7e3',
  borderLight: '#eef0f5',
  headerBg: '#f8f9fb',
  text: '#1a2332',
  textMid: '#374151',
  textLight: '#6b7a8d',
  shadow: '0 1px 3px rgba(0,0,0,0.06)',
  shadowMd: '0 4px 12px rgba(0,0,0,0.10)',
};

export const S = {
  input: {
    display: 'block', width: '100%', boxSizing: 'border-box',
    background: '#ffffff', border: '1px solid #d0d7e3', borderRadius: 4,
    padding: '10px 14px', color: '#1a2332', fontSize: 14, outline: 'none', marginTop: 6,
  },
  label: { fontSize: 11, color: '#6b7a8d', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 600 },
  card: { background: '#ffffff', border: '1px solid #d0d7e3', borderRadius: 4, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
  th: { padding: '10px 16px', textAlign: 'left', fontSize: 11, color: '#6b7a8d', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 600, background: '#f8f9fb', borderBottom: '1px solid #d0d7e3' },
  td: { padding: '11px 16px', borderBottom: '1px solid #eef0f5', fontSize: 13, color: '#374151' },
  btnPrimary: { background: '#1a3a6b', border: 'none', borderRadius: 4, padding: '10px 22px', color: '#ffffff', fontSize: 14, fontWeight: 600, cursor: 'pointer', letterSpacing: 0.2 },
  btnSecondary: { background: '#ffffff', border: '1px solid #d0d7e3', borderRadius: 4, padding: '10px 22px', color: '#374151', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  btnDanger: { background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 4, padding: '6px 14px', color: '#991b1b', fontSize: 12, fontWeight: 600, cursor: 'pointer' },
  btnSuccess: { background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 4, padding: '6px 14px', color: '#166534', fontSize: 12, fontWeight: 600, cursor: 'pointer' },
  tabActive: { padding: '8px 20px', borderRadius: 4, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, background: '#1a3a6b', color: '#ffffff' },
  tabInactive: { padding: '8px 20px', borderRadius: 4, border: '1px solid #d0d7e3', cursor: 'pointer', fontSize: 13, fontWeight: 600, background: '#ffffff', color: '#6b7a8d' },
};

function AdminApp() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [currentScreen, setCurrentScreen] = useState('dashboard');

  const [students, setStudents] = useState([]);
  const [courseUnits, setCourseUnits] = useState({});
  const [gradingScale, setGradingScale] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);

  // Load all data from Supabase on startup
  useEffect(() => {
    async function loadAll() {
      setLoading(true);
      const [s, cu, gs, st] = await Promise.all([
        getStudents(),
        getCourseUnits(),
        getGradingScale(),
        getSettings(),
      ]);
      setStudents(s);
      setCourseUnits(cu);
      setGradingScale(gs);
      setSettings(st);
      setLoading(false);
    }
    loadAll();
  }, []);
  const ADMIN_PASSWORD = 'KNS2024admin';
  const handleLogin = () => {
    if (password === ADMIN_PASSWORD) { setLoggedIn(true); setError(''); }
    else setError('Incorrect password. Please try again.');
  };

  const active = students.filter(s => s.status === 'active');

  const navItems = [
    { key: 'students', label: 'Students' },
    { key: 'courseunits', label: 'Course Units' },
    { key: 'assessment', label: 'Assessment' },
    { key: 'marks', label: 'Enter Marks' },
    { key: 'results', label: 'Results & Rankings' },
    { key: 'grading', label: 'Grading Scale' },
    { key: 'alumni', label: 'Alumni' },
    { key: 'settings', label: 'Settings' },
  ];
if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: C.pageBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter, Segoe UI, system-ui, sans-serif' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 48, height: 48, border: `4px solid ${C.border}`, borderTop: `4px solid ${C.primary}`, borderRadius: '50%', margin: '0 auto 16px', animation: 'spin 1s linear infinite' }} />
          <div style={{ fontSize: 14, color: C.textLight }}>Loading KNS Academic Records System...</div>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }
  if (loggedIn) {
    return (
      <div style={{ minHeight: '100vh', background: C.pageBg, fontFamily: 'Segoe UI, system-ui, sans-serif' }}>

        {/* Top Bar */}
        <div style={{ background: C.primary, boxShadow: '0 2px 4px rgba(0,0,0,0.2)', position: 'sticky', top: 0, zIndex: 100 }}>
          <div style={{ padding: '0 24px', display: 'flex', alignItems: 'center' }}>
            <div style={{ cursor: 'pointer', padding: '14px 20px 14px 0', marginRight: 16, borderRight: '1px solid rgba(255,255,255,0.15)' }} onClick={() => setCurrentScreen('dashboard')}>
              <div style={{ fontSize: 10, color: '#a0b8d8', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 2 }}>Katigondo National Seminary</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#ffffff' }}>Academic Records System</div>
            </div>
            <div style={{ display: 'flex', flex: 1 }}>
              {navItems.map(item => (
                <button key={item.key} onClick={() => setCurrentScreen(item.key)}
                  style={{ background: 'transparent', border: 'none', borderBottom: currentScreen === item.key ? '3px solid #93c5fd' : '3px solid transparent', color: currentScreen === item.key ? '#ffffff' : '#a0b8d8', padding: '20px 14px 17px', cursor: 'pointer', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', transition: 'color 0.15s' }}>
                  {item.label}
                </button>
              ))}
            </div>
            <button onClick={() => { setLoggedIn(false); setCurrentScreen('dashboard'); }}
              style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 4, color: '#ffffff', padding: '8px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
              Logout
            </button>
          </div>
        </div>

        {/* Page Content */}
        <div style={{ padding: '28px 32px' }}>

          {currentScreen === 'dashboard' && (
            <div>
              <div style={{ marginBottom: 28 }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: C.text }}>Dashboard</div>
                <div style={{ fontSize: 13, color: C.textLight, marginTop: 4 }}>Academic Year Overview — Katigondo National Seminary</div>
              </div>

              {/* Stats Row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px,1fr))', gap: 16, marginBottom: 32 }}>
               {[
                  { label: 'Total Active Students', value: active.length, color: C.primary },
                  { label: 'Year I', value: active.filter(s => s.year === 'Year I').length, color: C.primary },
                  { label: 'Year II', value: active.filter(s => s.year === 'Year II').length, color: C.primary },
                  { label: 'Year III', value: active.filter(s => s.year === 'Year III').length, color: C.primary },
                  { label: 'Graduates', value: students.filter(s => s.status === 'graduated').length, color: C.success },
                ].map(stat => (
                  <div key={stat.label} style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 4, padding: '18px 20px', boxShadow: C.shadow }}>
                    <div style={{ fontSize: 11, color: C.textLight, letterSpacing: 1, textTransform: 'uppercase', fontWeight: 600, marginBottom: 8 }}>{stat.label}</div>
                    <div style={{ fontSize: 30, fontWeight: 700, color: stat.color }}>{stat.value}</div>
                  </div>
                ))}
              </div>

              {/* Module Cards */}
              <div style={{ fontSize: 11, color: C.textLight, letterSpacing: 1, textTransform: 'uppercase', fontWeight: 600, marginBottom: 14 }}>System Modules</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px,1fr))', gap: 14 }}>
                {[
                  { key: 'students', title: 'Students', desc: 'Register, edit, promote, dismiss or graduate students' },
                  { key: 'courseunits', title: 'Course Units', desc: 'Manage course units per year and semester' },
                  { key: 'assessment', title: 'Assessment Sheets', desc: 'Mid-semester (30%) and end of semester (70%) marks' },
                  { key: 'marks', title: 'Enter Marks', desc: 'Enter, edit and manage final student marks and retakes' },
                  { key: 'results', title: 'Results & Rankings', desc: 'View GPA rankings and degree classifications' },
                  { key: 'grading', title: 'Grading Scale', desc: 'Set mark ranges, grades and GPA points' },
                  { key: 'alumni', title: 'Students Who Have Left', desc: 'All graduates and dismissed students by year of admission' },
                  { key: 'settings', title: 'Settings', desc: 'Retake limits, result releases and graduation lists' },
                ].map(item => (
                  <div key={item.key} onClick={() => setCurrentScreen(item.key)}
                    style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 4, padding: '20px', cursor: 'pointer', borderLeft: `4px solid ${C.primary}`, boxShadow: C.shadow, transition: 'box-shadow 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.boxShadow = C.shadowMd}
                    onMouseLeave={e => e.currentTarget.style.boxShadow = C.shadow}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: C.primary, marginBottom: 6 }}>{item.title}</div>
                    <div style={{ fontSize: 12, color: C.textLight, lineHeight: 1.5 }}>{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentScreen === 'students' && <Students students={students} setStudents={setStudents} />}
          {currentScreen === 'courseunits' && <CourseUnits courseUnits={courseUnits} setCourseUnits={setCourseUnits} />}
          {currentScreen === 'marks' && <MarksEntry students={students} courseUnits={courseUnits} gradingScale={gradingScale} setStudents={setStudents} />}
          {currentScreen === 'results' && <Results students={students} courseUnits={courseUnits} gradingScale={gradingScale} />}
          {currentScreen === 'grading' && <GradingScale gradingScale={gradingScale} setGradingScale={setGradingScale} />}
          {currentScreen === 'archives' && <Archives students={students} gradingScale={gradingScale} />}
          {currentScreen === 'settings' && <Settings settings={settings} setSettings={setSettings} />}
          {currentScreen === 'assessment' && <Assessment students={students} courseUnits={courseUnits} setStudents={setStudents} />}
          {currentScreen === 'alumni' && <Alumni students={students} courseUnits={courseUnits} gradingScale={gradingScale} />}
        </div>
      </div>
    );
  }

  // Admin Login
  return (
    <div style={{ minHeight: '100vh', background: C.pageBg, fontFamily: 'Segoe UI, system-ui, sans-serif', display: 'flex', flexDirection: 'column' }}>
      <div style={{ background: C.primary, padding: '16px 32px' }}>
        <div style={{ fontSize: 10, color: '#a0b8d8', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 2 }}>Katigondo National Seminary</div>
        <div style={{ fontSize: 17, fontWeight: 700, color: '#ffffff' }}>Academic Records System</div>
      </div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
        <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 4, padding: '40px 36px', width: 420, boxShadow: C.shadowMd }}>
          <div style={{ textAlign: 'center', marginBottom: 32, paddingBottom: 24, borderBottom: `1px solid ${C.borderLight}` }}>
           <LogoCrest storageKey="kns_logo" />
            <div style={{ fontSize: 18, fontWeight: 700, color: C.text, marginBottom: 4 }}>Administrator Login</div>
            <div style={{ fontSize: 13, color: C.textLight }}>Academic Records Management System</div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ ...S.label, display: 'block', marginBottom: 8 }}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              placeholder="Enter administrator password"
              style={S.input} />
          </div>
          {error && <div style={{ background: C.dangerBg, border: `1px solid ${C.dangerBorder}`, borderRadius: 4, padding: '10px 14px', color: C.danger, fontSize: 13, marginBottom: 16, fontWeight: 500 }}>{error}</div>}
          <button onClick={handleLogin} style={{ ...S.btnPrimary, width: '100%', padding: '13px', fontSize: 15, borderRadius: 4 }}>
            Login
          </button>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AdminApp />} />
        <Route path="/student" element={<StudentPortal />} />
        <Route path="/graduate" element={<GraduatePortal />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;