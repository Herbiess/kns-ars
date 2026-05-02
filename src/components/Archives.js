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

function Archives({ students, gradingScale }) {
  const [view, setView] = useState('dismissed');

  const dismissed = students.filter(s => s.status === 'dismissed');
  const graduated = students.filter(s => s.status === 'graduated');

  const getSemesterGPA = (student, year, semester) => {
    const key = `${year}-${semester}`;
    const marks = student.marks?.[key];
    if (!marks) return null;
    const values = Object.values(marks).filter(v => v !== '' && v !== null);
    if (values.length === 0) return null;
    return values.reduce((sum, m) => sum + getGradeInfo(m, gradingScale).points, 0) / values.length;
  };

  const getOverallGPA = (student) => {
    const all = [];
    ['Year I', 'Year II', 'Year III'].forEach(y => ['Semester I', 'Semester II'].forEach(s => {
      const gpa = getSemesterGPA(student, y, s);
      if (gpa !== null) all.push(gpa);
    }));
    if (all.length === 0) return null;
    return all.reduce((a, b) => a + b, 0) / all.length;
  };

  const getOverallRetakes = (student) => {
    return ['Year I', 'Year II', 'Year III'].reduce((total, year) =>
      total + ['Semester I', 'Semester II'].reduce((t, sem) =>
        t + Object.values(student.retakes?.[`${year}-${sem}`] || {}).reduce((a, b) => a + b, 0), 0), 0);
  };

  const renderStudent = (student, showGPA) => {
    const gpa = getOverallGPA(student);
    const cls = getDegreeClass(gpa);
    const totalRetakes = getOverallRetakes(student);

    return (
      <div key={student.studentId} style={{ ...S.card, padding: '0', marginBottom: 16, overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ background: student.status === 'dismissed' ? '#fef2f2' : '#f0fdf4', borderBottom: `1px solid ${student.status === 'dismissed' ? C.dangerBorder : C.successBorder}`, padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ width: 52, height: 52, background: C.pageBg, border: `1px solid ${C.border}`, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            {student.photo ? <img src={student.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 11, color: C.textLight }}>No Photo</span>}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: C.text }}>{student.surname}, {student.firstName} {student.middleName}</div>
            <div style={{ fontSize: 12, color: C.textLight, marginTop: 2 }}>
              {student.studentId} · Admitted {student.dateOfAdmission} · Last year: {student.year}
              {student.graduationYear && ` · Graduated ${student.graduationYear}`}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
              <span style={{ background: student.status === 'dismissed' ? C.dangerBg : C.successBg, color: student.status === 'dismissed' ? C.danger : C.success, border: `1px solid ${student.status === 'dismissed' ? C.dangerBorder : C.successBorder}`, borderRadius: 4, padding: '2px 10px', fontSize: 11, fontWeight: 700 }}>
                {student.status === 'dismissed' ? 'DISMISSED' : 'GRADUATED'}
              </span>
              {student.status === 'dismissed' && student.dismissalReason && (
                <span style={{ background: student.dismissalReason === 'academic' ? '#eff6ff' : '#faf5ff', color: student.dismissalReason === 'academic' ? '#1e40af' : '#6d28d9', border: `1px solid ${student.dismissalReason === 'academic' ? '#bfdbfe' : '#ddd6fe'}`, borderRadius: 4, padding: '2px 10px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>
                  {student.dismissalReason}
                </span>
              )}
              {totalRetakes > 0 && (
                <span style={{ background: '#fff7ed', color: '#c2410c', border: '1px solid #fed7aa', borderRadius: 4, padding: '2px 10px', fontSize: 11, fontWeight: 700 }}>
                  Total Retakes: {totalRetakes}
                </span>
              )}
            </div>
          </div>
          {showGPA && gpa !== null && (
            <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 4, padding: '12px 20px', textAlign: 'center', minWidth: 120 }}>
              <div style={{ fontSize: 10, color: C.textLight, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>Final GPA</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: cls.color, fontFamily: 'monospace' }}>{gpa.toFixed(2)}</div>
              <div style={{ fontSize: 11, color: cls.color, fontWeight: 600, marginTop: 4 }}>{cls.label}</div>
            </div>
          )}
        </div>

        {/* Semester Summary */}
        <div style={{ padding: '16px 20px' }}>
          <div style={{ fontSize: 11, color: C.textLight, letterSpacing: 1, textTransform: 'uppercase', fontWeight: 600, marginBottom: 12 }}>Academic Record</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px,1fr))', gap: 10 }}>
            {['Year I', 'Year II', 'Year III'].map(year =>
              ['Semester I', 'Semester II'].map(semester => {
                const sgpa = getSemesterGPA(student, year, semester);
                if (sgpa === null) return null;
                const scls = getDegreeClass(sgpa);
                return (
                  <div key={`${year}-${semester}`} style={{ background: C.pageBg, border: `1px solid ${C.border}`, borderRadius: 4, padding: '12px 14px' }}>
                    <div style={{ fontSize: 10, color: C.textLight, letterSpacing: 1, textTransform: 'uppercase', fontWeight: 600, marginBottom: 6 }}>{year} · {semester}</div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: scls.color, fontFamily: 'monospace' }}>{sgpa.toFixed(2)}</div>
                    <div style={{ fontSize: 11, color: scls.color, fontWeight: 600 }}>{scls.label}</div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div style={{ fontSize: 22, fontWeight: 700, color: C.text, marginBottom: 24 }}>Archives</div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <button onClick={() => setView('dismissed')} style={view === 'dismissed' ? S.tabActive : S.tabInactive}>Dismissed ({dismissed.length})</button>
        <button onClick={() => setView('graduated')} style={view === 'graduated' ? S.tabActive : S.tabInactive}>Graduates ({graduated.length})</button>
      </div>
      {view === 'dismissed' && (
        dismissed.length === 0
          ? <div style={{ ...S.card, padding: '40px', textAlign: 'center', color: C.textLight }}>No dismissed students.</div>
          : dismissed.map(s => renderStudent(s, false))
      )}
      {view === 'graduated' && (
        graduated.length === 0
          ? <div style={{ ...S.card, padding: '40px', textAlign: 'center', color: C.textLight }}>No graduates yet.</div>
          : graduated.map(s => renderStudent(s, true))
      )}
    </div>
  );
}

export default Archives;