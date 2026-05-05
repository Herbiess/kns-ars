import { useState } from 'react';
import { LogoCrest } from './GraduatePortal';
import { useState, useEffect } from 'react';
import { getStudents, getCourseUnits, getGradingScale, getSettings } from '../db';
function getGradeInfo(marks, scale) {
  if (!scale || scale.length === 0) return { grade: '—', points: 0, label: '—' };
  if (marks === '' || marks === null || marks === undefined) return { grade: '—', points: 0, label: '—' };
  const match = scale.find(s => Number(marks) >= s.min && Number(marks) <= s.max);
  return match ? { grade: match.grade, points: match.points, label: match.label } : { grade: 'F', points: 0, label: 'Bad Fail' };
}

function getDegreeClass(gpa) {
  if (gpa === null) return { label: 'No results', color: '#1a3a6b' };
  if (gpa >= 4.40) return { label: 'First Class', color: '#166534' };
  if (gpa >= 3.60) return { label: 'Second Class — Upper Division', color: '#1e40af' };
  if (gpa >= 2.80) return { label: 'Second Class — Lower Division', color: '#92400e' };
  if (gpa >= 2.00) return { label: 'Pass', color: '#c2410c' };
  return { label: 'Fail', color: '#991b1b' };
}

function StudentPortal() {
  const [studentId, setStudentId] = useState('');
  const [error, setError] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [student, setStudent] = useState(null);

  const [students, setStudents] = useState([]);
  const [courseUnits, setCourseUnits] = useState({});
  const [gradingScale, setGradingScale] = useState([]);
  const [settings, setSettings] = useState({});
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    async function loadAll() {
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
      setLoadingData(false);
    }
    loadAll();
  }, []);
  const isReleaseOpen = (releaseKey) => {
    const release = settings.releases?.[releaseKey];
    if (!release || !release.open) return false;
    return new Date() <= new Date(release.closesAt);
  };

  const isGradListOpen = (year) => {
    const gl = settings.graduationLists?.[year];
    if (!gl || !gl.open) return false;
    return new Date() <= new Date(gl.closesAt);
  };

  const getSemesterGPA = (s, year, semester) => {
    const key = `${year}-${semester}`;
    const marks = s.marks?.[key];
    if (!marks) return null;
    const values = Object.values(marks).filter(v => v !== '' && v !== null);
    if (values.length === 0) return null;
    return values.reduce((sum, m) => sum + getGradeInfo(m, gradingScale).points, 0) / values.length;
  };

  const getYearGPA = (s, year) => {
    const s1 = getSemesterGPA(s, year, 'Semester I');
    const s2 = getSemesterGPA(s, year, 'Semester II');
    const valid = [s1, s2].filter(v => v !== null);
    if (valid.length === 0) return null;
    return valid.reduce((a, b) => a + b, 0) / valid.length;
  };

  const getOverallGPA = (s) => {
    const gpas = ['Year I', 'Year II', 'Year III'].map(y => getYearGPA(s, y)).filter(v => v !== null);
    if (gpas.length === 0) return null;
    return gpas.reduce((a, b) => a + b, 0) / gpas.length;
  };

  const handleLogin = () => {
    if (!studentId.trim()) return setError('Please enter your Student ID.');
    const found = students.find(s => s.studentId === studentId.trim());
    if (!found) return setError('Student ID not found.');
    if (found.status === 'dismissed') return setError('Your account has been deactivated. Contact the administration.');
    if (found.status === 'graduated') return setError('Your account is closed. Contact the administration for your records.');
    if (found.status !== 'active') return setError('Account inactive. Contact the administration.');
    setStudent(found);
    setLoggedIn(true);
    setError('');
  };

  const styles = {
    page: { minHeight: '100vh', background: '#f4f6f8', fontFamily: 'Segoe UI, system-ui, sans-serif' },
    header: { background: '#1a3a6b', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64, boxShadow: '0 2px 4px rgba(0,0,0,0.15)' },
    headerTitle: { color: '#ffffff', fontSize: 18, fontWeight: 700, letterSpacing: 0.3 },
    headerSub: { color: '#a0b8d8', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 2 },
    logoutBtn: { background: 'transparent', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 4, color: '#ffffff', padding: '7px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 600 },
    content: { maxWidth: 900, margin: '0 auto', padding: '32px 24px' },
    card: { background: '#ffffff', border: '1px solid #d0d7e3', borderRadius: 4, boxShadow: '0 1px 3px rgba(0,0,0,0.06)', marginBottom: 20 },
    cardHeader: { padding: '14px 20px', borderBottom: '1px solid #e8ecf2', background: '#f8f9fb' },
    cardBody: { padding: '20px' },
    label: { fontSize: 11, color: '#6b7a8d', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 600 },
    th: { padding: '10px 16px', textAlign: 'left', fontSize: 11, color: '#6b7a8d', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 600, background: '#f8f9fb', borderBottom: '1px solid #d0d7e3' },
    td: { padding: '11px 16px', borderBottom: '1px solid #eef0f5', fontSize: 13, color: '#2d3748' },
  };

  if (loggedIn && student) {
    const overallGPA = getOverallGPA(student);
    const overallCls = getDegreeClass(overallGPA);
    const gradListYear = '2024/2025';
    const gradListAvailable = student.year === 'Year III' && isGradListOpen(gradListYear);

    const hasAnyResults = ['Year I', 'Year II', 'Year III'].some(year =>
      ['Semester I', 'Semester II'].some(semester => {
        const key = `${year}-${semester}`;
        return isReleaseOpen(`release_${key}`) || isReleaseOpen(`final_${key}`);
      })
    );

    return (
      <div style={styles.page}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <div style={styles.headerSub}>Katigondo National Seminary</div>
            <div style={styles.headerTitle}>Student Academic Portal</div>
          </div>
          <button style={styles.logoutBtn} onClick={() => { setLoggedIn(false); setStudent(null); setStudentId(''); }}>
            Sign Out
          </button>
        </div>

        <div style={styles.content}>

          {/* Student Info Card */}
          <div style={styles.card}>
            <div style={{ ...styles.cardHeader, background: '#1a3a6b', borderBottom: 'none' }}>
              <div style={{ fontSize: 11, color: '#a0b8d8', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 4 }}>Student Profile</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#ffffff' }}>{student.firstName} {student.middleName} {student.surname}</div>
            </div>
            <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
              <div style={{ width: 64, height: 64, borderRadius: 4, background: '#e8ecf2', border: '1px solid #d0d7e3', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {student.photo
                  ? <img src={student.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span style={{ fontSize: 11, color: '#6b7a8d' }}>No Photo</span>}
              </div>
              <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px,1fr))', gap: 16 }}>
                {[
                  { label: 'Student ID', value: student.studentId },
                  { label: 'Year of Study', value: student.year },
                  { label: 'Date of Admission', value: student.dateOfAdmission },
                  { label: 'Status', value: 'Active' },
                ].map(item => (
                  <div key={item.label}>
                    <div style={styles.label}>{item.label}</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#2d3748', marginTop: 4 }}>{item.value}</div>
                  </div>
                ))}
              </div>
             {overallGPA !== null && hasAnyResults && (
              <div style={{ background: '#f8f9fb', border: '1px solid #d0d7e3', borderRadius: 4, padding: '16px 24px', textAlign: 'center', minWidth: 140 }}>
                <div style={styles.label}>Cumulative GPA</div>
                <div style={{ fontSize: 32, fontWeight: 700, color: overallCls.color, marginTop: 6, fontFamily: 'monospace' }}>{overallGPA.toFixed(2)}</div>
                <div style={{ fontSize: 12, color: overallCls.color, fontWeight: 600, marginTop: 4 }}>{overallCls.label}</div>
              </div>
            )}
            </div>
          </div>

          {/* Graduation Notice */}
          {gradListAvailable && (
            <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 4, padding: '16px 20px', marginBottom: 20 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#166534', marginBottom: 4 }}>Graduation List Available</div>
              <div style={{ fontSize: 13, color: '#15803d' }}>
                You are on the graduation list for Class of {gradListYear}. Please report to the Dean of Studies office to confirm your details before {new Date(settings.graduationLists?.[gradListYear]?.closesAt).toDateString()}.
              </div>
            </div>
          )}

          {/* Year GPA Summary */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))', gap: 16, marginBottom: 20 }}>
            {['Year I', 'Year II', 'Year III'].map(year => {
              const gpa = getYearGPA(student, year);
              if (gpa === null) return null;
              const hasOpen = ['Semester I', 'Semester II'].some(s => {
                const k = `${year}-${s}`;
                return isReleaseOpen(`release_${k}`) || isReleaseOpen(`final_${k}`);
              });
              if (!hasOpen) return null;
              const cls = getDegreeClass(gpa);
              return (
                <div key={year} style={{ background: '#ffffff', border: '1px solid #d0d7e3', borderRadius: 4, padding: '16px 20px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                  <div style={styles.label}>{year} GPA</div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: cls.color, marginTop: 6, fontFamily: 'monospace' }}>{gpa.toFixed(2)}</div>
                  <div style={{ fontSize: 12, color: cls.color, fontWeight: 600, marginTop: 4 }}>{cls.label}</div>
                </div>
              );
            })}
          </div>

          {/* Semester Results */}
          {['Year I', 'Year II', 'Year III'].map(year =>
            ['Semester I', 'Semester II'].map(semester => {
              const key = `${year}-${semester}`;
              const prelimOpen = isReleaseOpen(`release_${key}`);
              const finalOpen = isReleaseOpen(`final_${key}`);
              if (!prelimOpen && !finalOpen) return null;
              const marks = student.marks?.[key];
              const units = courseUnits[key] || [];
              if (!marks || Object.keys(marks).length === 0) return null;
              const gpa = getSemesterGPA(student, year, semester);
              const cls = getDegreeClass(gpa);
              const releaseInfo = finalOpen ? settings.releases?.[`final_${key}`] : settings.releases?.[`release_${key}`];

              return (
                <div key={key} style={styles.card}>
                  <div style={styles.cardHeader}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 700, color: '#1a3a6b' }}>{year} — {semester}</div>
                        <div style={{ fontSize: 12, color: finalOpen ? '#166534' : '#92400e', marginTop: 2, fontWeight: 600 }}>
                          {finalOpen ? 'Final Results' : 'Preliminary Results'} · Closes {new Date(releaseInfo?.closesAt).toDateString()}
                        </div>
                      </div>
                      {gpa !== null && (
                        <div style={{ background: '#ffffff', border: '1px solid #d0d7e3', borderRadius: 4, padding: '8px 20px', textAlign: 'center' }}>
                          <div style={styles.label}>Semester GPA</div>
                          <div style={{ fontSize: 22, fontWeight: 700, color: cls.color, fontFamily: 'monospace' }}>{gpa.toFixed(2)}</div>
                          <div style={{ fontSize: 11, color: cls.color, fontWeight: 600 }}>{cls.label}</div>
                        </div>
                      )}
                    </div>
                    {prelimOpen && !finalOpen && (
                      <div style={{ marginTop: 12, padding: '10px 14px', background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 4, fontSize: 12, color: '#92400e', fontWeight: 500 }}>
                        Note: If you have any complaints about these results, please report to the Dean of Studies office within 7 working days from the release date.
                      </div>
                    )}
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        {['Unit Code', 'Unit Name', 'Marks (%)', 'Grade', 'Points', 'Interpretation'].map(h => (
                          <th key={h} style={styles.th}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(marks).map(([code, mark], i) => {
                        const unit = units.find(u => u.code === code);
                        const gradeInfo = getGradeInfo(mark, gradingScale);
                        const isFail = Number(mark) < 50;
                        return (
                          <tr key={code} style={{ background: i % 2 === 0 ? '#ffffff' : '#fafbfd' }}>
                            <td style={{ ...styles.td, fontFamily: 'monospace', fontWeight: 700, color: '#1a3a6b' }}>{code}</td>
                            <td style={styles.td}>{unit ? unit.name : code}</td>
                            <td style={{ ...styles.td, fontWeight: 700, color: isFail ? '#991b1b' : '#166534', fontFamily: 'monospace' }}>{mark}%</td>
                            <td style={{ ...styles.td }}>
                              <span style={{ background: isFail ? '#fef2f2' : '#f0fdf4', color: isFail ? '#991b1b' : '#166534', border: `1px solid ${isFail ? '#fecaca' : '#86efac'}`, borderRadius: 4, padding: '2px 10px', fontSize: 12, fontWeight: 700, fontFamily: 'monospace' }}>
                                {gradeInfo.grade}
                              </span>
                            </td>
                            <td style={{ ...styles.td, fontFamily: 'monospace', fontWeight: 700, color: '#1a3a6b' }}>{gradeInfo.points.toFixed(1)}</td>
                            <td style={{ ...styles.td, color: isFail ? '#991b1b' : '#374151' }}>{gradeInfo.label}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              );
            })
          )}

          {!hasAnyResults && (
            <div style={{ background: '#ffffff', border: '1px solid #d0d7e3', borderRadius: 4, padding: '48px', textAlign: 'center' }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#4a5568', marginBottom: 8 }}>No Results Available</div>
              <div style={{ fontSize: 13, color: '#6b7a8d' }}>Results have not been released yet. Please check back later or contact the Dean of Studies office.</div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Login Screen
  return (
    <div style={{ minHeight: '100vh', background: '#f4f6f8', fontFamily: 'Segoe UI, system-ui, sans-serif', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ background: '#1a3a6b', padding: '16px 32px', boxShadow: '0 2px 4px rgba(0,0,0,0.15)' }}>
        <div style={{ fontSize: 11, color: '#a0b8d8', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 2 }}>Katigondo National Seminary</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: '#ffffff' }}>Student Academic Portal</div>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
        <div style={{ background: '#ffffff', border: '1px solid #d0d7e3', borderRadius: 4, padding: '40px 36px', width: 420, boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
          {/* Crest area */}
          <div style={{ textAlign: 'center', marginBottom: 32, paddingBottom: 24, borderBottom: '1px solid #e8ecf2' }}>
           <LogoCrest storageKey="kns_logo" />
            <div style={{ fontSize: 16, fontWeight: 700, color: '#1a2332', marginBottom: 4 }}>Student Results Portal</div>
            <div style={{ fontSize: 13, color: '#6b7a8d' }}>Enter your Student ID to access your academic results</div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 11, color: '#6b7a8d', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 600, marginBottom: 8 }}>Student ID</label>
            <input
              value={studentId}
              onChange={e => setStudentId(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              placeholder="e.g. KNS/2024/001"
              style={{ display: 'block', width: '100%', boxSizing: 'border-box', background: '#ffffff', border: '1px solid #d0d7e3', borderRadius: 4, padding: '11px 14px', color: '#1a2332', fontSize: 14, outline: 'none' }}
            />
          </div>

          {error && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 4, padding: '10px 14px', color: '#991b1b', fontSize: 13, marginBottom: 16, fontWeight: 500 }}>
              {error}
            </div>
          )}

          <button
            onClick={handleLogin}
            style={{ width: '100%', background: '#1a3a6b', border: 'none', borderRadius: 4, padding: '13px', color: '#ffffff', fontSize: 15, fontWeight: 700, cursor: 'pointer', letterSpacing: 0.3 }}>
            Access My Results
          </button>

          <div style={{ marginTop: 20, padding: '12px 14px', background: '#f8f9fb', border: '1px solid #e8ecf2', borderRadius: 4, fontSize: 12, color: '#6b7a8d', textAlign: 'center' }}>
            For login issues contact the Dean of Studies office
          </div>
        </div>
      </div>
    </div>
  );
}
if (loadingData) {
    return (
      <div style={{ minHeight: '100vh', background: '#f4f6f8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter, Segoe UI, sans-serif' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 40, height: 40, border: '4px solid #d0d7e3', borderTop: '4px solid #1a3a6b', borderRadius: '50%', margin: '0 auto 14px', animation: 'spin 1s linear infinite' }} />
          <div style={{ fontSize: 13, color: '#6b7a8d' }}>Loading...</div>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }
export default StudentPortal;