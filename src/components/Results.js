import { useState } from 'react';
import { C, S } from '../App';

function getGradeInfo(marks, scale) {
  if (!scale || scale.length === 0) return { grade: '—', points: 0, label: '—' };
  if (marks === '' || marks === null || marks === undefined) return { grade: '—', points: 0, label: '—' };
  const match = scale.find(s => Number(marks) >= s.min && Number(marks) <= s.max);
  return match ? { grade: match.grade, points: match.points, label: match.label } : { grade: 'F', points: 0, label: 'Bad Fail' };
}

function getDegreeClass(gpa) {
  if (gpa === null) return { label: 'No results', color: C.textLight };
  if (gpa >= 4.40) return { label: 'First Class', color: '#166534' };
  if (gpa >= 3.60) return { label: 'Second Class — Upper Division', color: '#1e40af' };
  if (gpa >= 2.80) return { label: 'Second Class — Lower Division', color: '#92400e' };
  if (gpa >= 2.00) return { label: 'Pass', color: '#c2410c' };
  return { label: 'Fail', color: '#991b1b' };
}

function Results({ students, courseUnits, gradingScale }) {
  const [selectedYear, setSelectedYear] = useState('Year I');
  const [selectedSemester, setSelectedSemester] = useState('Semester I');
  const [view, setView] = useState('semester');

  const getSemesterGPA = (student, year, semester) => {
    const key = `${year}-${semester}`;
    const marks = student.marks?.[key];
    if (!marks) return null;
    const values = Object.values(marks).filter(v => v !== '' && v !== null);
    if (values.length === 0) return null;
    return values.reduce((sum, m) => sum + getGradeInfo(m, gradingScale).points, 0) / values.length;
  };

  const getYearGPA = (student, year) => {
    const s1 = getSemesterGPA(student, year, 'Semester I');
    const s2 = getSemesterGPA(student, year, 'Semester II');
    const valid = [s1, s2].filter(v => v !== null);
    if (valid.length === 0) return null;
    return valid.reduce((a, b) => a + b, 0) / valid.length;
  };

  const getOverallGPA = (student) => {
    const gpas = ['Year I', 'Year II', 'Year III'].map(y => getYearGPA(student, y)).filter(v => v !== null);
    if (gpas.length === 0) return null;
    return gpas.reduce((a, b) => a + b, 0) / gpas.length;
  };

  const getSemesterRetakes = (student, year, semester) => Object.values(student.retakes?.[`${year}-${semester}`] || {}).reduce((a, b) => a + b, 0);
  const getYearRetakes = (student, year) => getSemesterRetakes(student, year, 'Semester I') + getSemesterRetakes(student, year, 'Semester II');
  const getOverallRetakes = (student) => ['Year I', 'Year II', 'Year III'].reduce((t, y) => t + getYearRetakes(student, y), 0);

  const active = students.filter(s => s.status === 'active');

  const semesterRanked = active.filter(s => s.year === selectedYear)
    .map(s => ({ ...s, gpa: getSemesterGPA(s, selectedYear, selectedSemester) }))
    .filter(s => s.gpa !== null).sort((a, b) => b.gpa - a.gpa);

  const yearlyRanked = active.filter(s => s.year === selectedYear)
    .map(s => ({ ...s, gpa: getYearGPA(s, selectedYear) }))
    .filter(s => s.gpa !== null).sort((a, b) => b.gpa - a.gpa);

  const overallRanked = active
    .map(s => ({ ...s, gpa: getOverallGPA(s) }))
    .filter(s => s.gpa !== null).sort((a, b) => b.gpa - a.gpa);

  const renderTable = (ranked, showYear = false) => {
    if (ranked.length === 0) return (
      <div style={{ ...S.card, padding: '40px', textAlign: 'center', color: C.textLight }}>No results available yet. Enter marks first.</div>
    );
    return (
      <div style={{ ...S.card, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>{['Rank', 'Photo', 'Student Name', 'Student ID', showYear ? 'Year' : 'Retakes', 'GPA', 'Classification'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {ranked.map((student, i) => {
              const cls = getDegreeClass(student.gpa);
              const retakes = view === 'semester' ? getSemesterRetakes(student, selectedYear, selectedSemester) : view === 'yearly' ? getYearRetakes(student, selectedYear) : getOverallRetakes(student);
              const isTop = i === 0;
              return (
                <tr key={student.studentId} style={{ background: isTop ? '#f0f7ff' : i % 2 === 0 ? C.white : '#fafbfd', borderLeft: isTop ? `4px solid ${C.primary}` : '4px solid transparent' }}>
                  <td style={{ ...S.td, fontWeight: 700, color: i === 0 ? C.primary : i === 1 ? '#374151' : i === 2 ? '#6b7a8d' : C.textLight, textAlign: 'center', width: 50 }}>
                    {i === 0 ? '1st' : i === 1 ? '2nd' : i === 2 ? '3rd' : `${i + 1}th`}
                  </td>
                  <td style={{ ...S.td, width: 52 }}>
                    <div style={{ width: 36, height: 36, background: C.pageBg, border: `1px solid ${C.border}`, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {student.photo ? <img src={student.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 10, color: C.textLight }}>?</span>}
                    </div>
                  </td>
                  <td style={S.td}>
                    <div style={{ fontWeight: 600, color: isTop ? C.primary : C.text }}>{student.surname}, {student.firstName} {student.middleName}</div>
                    {isTop && <div style={{ fontSize: 11, color: C.primary, fontWeight: 700, marginTop: 2 }}>TOP PERFORMER</div>}
                  </td>
                  <td style={{ ...S.td, fontFamily: 'monospace', fontSize: 12 }}>{student.studentId}</td>
                  <td style={S.td}>{showYear ? student.year : <span style={{ color: retakes > 0 ? '#c2410c' : C.textLight, fontWeight: retakes > 0 ? 700 : 400 }}>{retakes > 0 ? retakes : '—'}</span>}</td>
                  <td style={{ ...S.td, fontFamily: 'monospace', fontWeight: 700, fontSize: 16, color: cls.color }}>{student.gpa.toFixed(2)}</td>
                  <td style={S.td}><span style={{ background: C.primaryLight, color: C.primary, border: `1px solid #bfdbfe`, borderRadius: 4, padding: '3px 10px', fontSize: 12, fontWeight: 600 }}>{cls.label}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div>
      <div style={{ fontSize: 22, fontWeight: 700, color: C.text, marginBottom: 24 }}>Results & Rankings</div>

      <div style={{ ...S.card, padding: '20px 24px', marginBottom: 20 }}>
        <div style={{ ...S.label, display: 'block', marginBottom: 10 }}>View Mode</div>
        <div style={{ display: 'flex', gap: 8 }}>
          {[{ k: 'semester', l: 'By Semester' }, { k: 'yearly', l: 'By Year' }, { k: 'overall', l: 'Overall GPA' }].map(({ k, l }) => (
            <button key={k} onClick={() => setView(k)} style={view === k ? S.tabActive : S.tabInactive}>{l}</button>
          ))}
        </div>
      </div>

      {(view === 'semester' || view === 'yearly') && (
        <div style={{ ...S.card, padding: '20px 24px', marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap' }}>
            <div>
              <div style={{ ...S.label, display: 'block', marginBottom: 10 }}>Year</div>
              <div style={{ display: 'flex', gap: 8 }}>
                {['Year I', 'Year II', 'Year III'].map(y => <button key={y} onClick={() => setSelectedYear(y)} style={selectedYear === y ? S.tabActive : S.tabInactive}>{y}</button>)}
              </div>
            </div>
            {view === 'semester' && (
              <div>
                <div style={{ ...S.label, display: 'block', marginBottom: 10 }}>Semester</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['Semester I', 'Semester II'].map(s => <button key={s} onClick={() => setSelectedSemester(s)} style={selectedSemester === s ? S.tabActive : S.tabInactive}>{s}</button>)}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: C.primary }}>
          {view === 'semester' ? `${selectedYear} · ${selectedSemester}` : view === 'yearly' ? `${selectedYear} — Full Year` : 'All Students — Overall GPA'}
        </div>
        <div style={{ background: C.primaryLight, color: C.primary, borderRadius: 4, padding: '2px 10px', fontSize: 12, fontWeight: 600 }}>
          {(view === 'semester' ? semesterRanked : view === 'yearly' ? yearlyRanked : overallRanked).length} results
        </div>
      </div>

      {view === 'semester' && renderTable(semesterRanked)}
      {view === 'yearly' && renderTable(yearlyRanked)}
      {view === 'overall' && renderTable(overallRanked, true)}
    </div>
  );
}

export default Results;