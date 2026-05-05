import { useState } from 'react';
import { C, S } from '../App';
import { saveStudent } from '../db';
const FAIL_MARK = 50;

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

function MarksEntry({ students, courseUnits, gradingScale, setStudents }) {
  const [selectedYear, setSelectedYear] = useState('Year I');
  const [selectedSemester, setSelectedSemester] = useState('Semester I');
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [marksForm, setMarksForm] = useState({});
  const [retakeForm, setRetakeForm] = useState({});
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);

  const key = `${selectedYear}-${selectedSemester}`;
  const units = courseUnits[key] || [];
  const activeStudents = students
    .filter(s => s.status === 'active' && s.year === selectedYear)
    .sort((a, b) => `${a.surname} ${a.firstName}`.localeCompare(`${b.surname} ${b.firstName}`));
  const selectedStudent = students.find(s => s.studentId === selectedStudentId);

  const getSemesterRetakes = (student, year, semester) => {
    const k = `${year}-${semester}`;
    return Object.values(student.retakes?.[k] || {}).reduce((a, b) => a + b, 0);
  };
  const getYearRetakes = (student, year) => getSemesterRetakes(student, year, 'Semester I') + getSemesterRetakes(student, year, 'Semester II');
  const getOverallRetakes = (student) => ['Year I', 'Year II', 'Year III'].reduce((t, y) => t + getYearRetakes(student, y), 0);

  const handleSelectStudent = (studentId) => {
    setSelectedStudentId(studentId); setSaved(false); setError(''); setEditMode(false);
    const student = students.find(s => s.studentId === studentId);
    const existing = student?.marks?.[key] || {};
    const existingRetakes = student?.retakeMarks?.[key] || {};
    const pm = {}, pr = {};
    units.forEach(u => { pm[u.code] = existing[u.code] !== undefined ? existing[u.code] : ''; pr[u.code] = existingRetakes[u.code] !== undefined ? existingRetakes[u.code] : ''; });
    setMarksForm(pm); setRetakeForm(pr);
  };

  const handleMarkChange = (code, value) => {
    if (value === '') { setMarksForm(prev => ({ ...prev, [code]: '' })); return; }
    const num = Number(value);
    if (isNaN(num) || num < 0 || num > 100) return;
    setMarksForm(prev => ({ ...prev, [code]: num }));
  };

  const handleRetakeChange = (code, value) => {
    if (value === '') { setRetakeForm(prev => ({ ...prev, [code]: '' })); return; }
    const num = Number(value);
    if (isNaN(num) || num < 0 || num > 100) return;
    setRetakeForm(prev => ({ ...prev, [code]: num }));
  };

  const handleSave = () => {
    if (Object.values(marksForm).filter(v => v !== '').length === 0) return setError('Please enter at least one mark.');
    setStudents(prev => prev.map(s => {
      if (s.studentId !== selectedStudentId) return s;
      const existingRetakeCounts = s.retakes?.[key] || {};
      const newRetakeCounts = { ...existingRetakeCounts };
      Object.entries(retakeForm).forEach(([code, rm]) => {
        if (rm === '' || rm === undefined) return;
        newRetakeCounts[code] = (existingRetakeCounts[code] || 0) + 1;
      });
      const finalMarks = { ...marksForm };
      Object.entries(retakeForm).forEach(([code, rm]) => { if (rm !== '' && rm !== undefined) finalMarks[code] = rm; });
      const updated = { ...s, marks: { ...s.marks, [key]: finalMarks }, originalMarks: { ...s.originalMarks, [key]: { ...marksForm } }, retakeMarks: { ...s.retakeMarks, [key]: { ...retakeForm } }, retakes: { ...s.retakes, [key]: newRetakeCounts } };
      saveStudent(updated);
      return updated;
    }));
    setSaved(true); setEditMode(false); setError('');
  };

  const displayMarks = { ...marksForm };
  Object.entries(retakeForm).forEach(([code, rm]) => { if (rm !== '' && rm !== undefined) displayMarks[code] = rm; });
  const filledMarks = Object.values(displayMarks).filter(v => v !== '' && v !== null);
  const gpa = filledMarks.length > 0 ? filledMarks.reduce((sum, m) => sum + getGradeInfo(m, gradingScale).points, 0) / filledMarks.length : null;
  const degreeClass = gpa !== null ? getDegreeClass(gpa) : null;
  const failedCount = Object.values(displayMarks).filter(v => v !== '' && Number(v) < FAIL_MARK).length;

  return (
    <div>
      <div style={{ fontSize: 22, fontWeight: 700, color: C.text, marginBottom: 24 }}>Enter Marks</div>

      {/* Selectors */}
      <div style={{ ...S.card, padding: '20px 24px', marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap' }}>
          <div>
            <div style={{ ...S.label, display: 'block', marginBottom: 10 }}>Year</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {['Year I', 'Year II', 'Year III'].map(y => (
                <button key={y} onClick={() => { setSelectedYear(y); setSelectedStudentId(null); setSaved(false); }} style={selectedYear === y ? S.tabActive : S.tabInactive}>{y}</button>
              ))}
            </div>
          </div>
          <div>
            <div style={{ ...S.label, display: 'block', marginBottom: 10 }}>Semester</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {['Semester I', 'Semester II'].map(s => (
                <button key={s} onClick={() => { setSelectedSemester(s); setSelectedStudentId(null); setSaved(false); }} style={selectedSemester === s ? S.tabActive : S.tabInactive}>{s}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 20, alignItems: 'start' }}>

        {/* Student List */}
        <div style={{ ...S.card, overflow: 'hidden' }}>
          <div style={{ padding: '12px 16px', background: C.pageBg, borderBottom: `1px solid ${C.border}`, fontSize: 12, fontWeight: 700, color: C.text, textTransform: 'uppercase', letterSpacing: 1 }}>{selectedYear} Students</div>
          {activeStudents.length === 0 ? (
            <div style={{ padding: '20px', color: C.textLight, fontSize: 13, textAlign: 'center' }}>No students in {selectedYear}</div>
          ) : (
            activeStudents.map(student => {
              const sr = getSemesterRetakes(student, selectedYear, selectedSemester);
              return (
                <div key={student.studentId} onClick={() => handleSelectStudent(student.studentId)}
                  style={{ padding: '12px 16px', borderTop: `1px solid ${C.borderLight}`, cursor: 'pointer', background: selectedStudentId === student.studentId ? C.primaryLight : C.white, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, background: C.pageBg, border: `1px solid ${C.border}`, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {student.photo ? <img src={student.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 10, color: C.textLight }}>?</span>}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: selectedStudentId === student.studentId ? C.primary : C.text }}>{student.surname}, {student.firstName}</div>
                    <div style={{ fontSize: 11, color: C.textLight }}>{student.studentId}</div>
                    {sr > 0 && <div style={{ fontSize: 11, color: '#c2410c', fontWeight: 600 }}>Retakes: {sr}</div>}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Marks Panel */}
        <div>
          {!selectedStudentId ? (
            <div style={{ ...S.card, padding: '48px', textAlign: 'center', color: C.textLight }}>Select a student from the list to enter or view marks.</div>
          ) : units.length === 0 ? (
            <div style={{ ...S.card, padding: '48px', textAlign: 'center', color: C.textLight }}>No course units found for {selectedYear} · {selectedSemester}. Add units in Course Units first.</div>
          ) : (
            <div>
              {/* Student Header */}
              <div style={{ ...S.card, padding: '16px 20px', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                  <div style={{ width: 44, height: 44, background: C.pageBg, border: `1px solid ${C.border}`, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {selectedStudent?.photo ? <img src={selectedStudent.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 11, color: C.textLight }}>?</span>}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: C.text }}>{selectedStudent?.firstName} {selectedStudent?.middleName} {selectedStudent?.surname}</div>
                    <div style={{ fontSize: 12, color: C.textLight }}>{selectedStudent?.studentId} · {selectedYear} · {selectedSemester}</div>
                  </div>
                  {gpa !== null && (
                    <div style={{ background: C.pageBg, border: `1px solid ${C.border}`, borderRadius: 4, padding: '10px 20px', textAlign: 'center' }}>
                      <div style={{ fontSize: 10, color: C.textLight, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>Semester GPA</div>
                      <div style={{ fontSize: 24, fontWeight: 700, color: degreeClass.color, fontFamily: 'monospace' }}>{gpa.toFixed(2)}</div>
                      <div style={{ fontSize: 11, color: degreeClass.color, fontWeight: 600 }}>{degreeClass.label}</div>
                    </div>
                  )}
                </div>

                {/* Retakes */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, borderTop: `1px solid ${C.borderLight}`, paddingTop: 12 }}>
                  {[
                    { label: `${selectedSemester} Retakes`, value: getSemesterRetakes(selectedStudent, selectedYear, selectedSemester) },
                    { label: `${selectedYear} Retakes`, value: getYearRetakes(selectedStudent, selectedYear) },
                    { label: 'Overall Retakes', value: getOverallRetakes(selectedStudent) },
                  ].map(item => (
                    <div key={item.label} style={{ background: item.value > 0 ? '#fff7ed' : C.pageBg, border: `1px solid ${item.value > 0 ? '#fed7aa' : C.border}`, borderRadius: 4, padding: '10px 14px', textAlign: 'center' }}>
                      <div style={{ fontSize: 10, color: C.textLight, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>{item.label}</div>
                      <div style={{ fontSize: 20, fontWeight: 700, color: item.value > 0 ? '#c2410c' : C.textLight, fontFamily: 'monospace' }}>{item.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Edit Toggle */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
                <button onClick={() => setEditMode(!editMode)} style={editMode ? S.btnDanger : S.btnSecondary}>
                  {editMode ? 'Cancel Edit' : 'Edit Marks'}
                </button>
              </div>

              {/* Marks Table */}
              <div style={{ ...S.card, overflow: 'hidden', marginBottom: 16 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>{['Unit Code', 'Unit Name', 'Original Mark', 'Retake Mark', 'Grade', 'Status'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {units.map((unit, i) => {
                      const orig = marksForm[unit.code];
                      const retake = retakeForm[unit.code];
                      const final = retake !== '' && retake !== undefined ? retake : orig;
                      const gradeInfo = getGradeInfo(final, gradingScale);
                      const isFail = final !== '' && final !== undefined && Number(final) < FAIL_MARK;
                      const unitRetakes = selectedStudent?.retakes?.[key]?.[unit.code] || 0;
                      return (
                        <tr key={unit.code} style={{ background: i % 2 === 0 ? C.white : '#fafbfd' }}>
                          <td style={{ ...S.td, fontFamily: 'monospace', fontWeight: 700, color: C.primary }}>{unit.code}</td>
                          <td style={S.td}>
                            {unit.name}
                            {unitRetakes > 0 && <div style={{ fontSize: 11, color: '#c2410c', fontWeight: 600 }}>Retake #{unitRetakes}</div>}
                          </td>
                          <td style={S.td}>
                            {editMode ? (
                              <input type="number" min="0" max="100" value={marksForm[unit.code] ?? ''} onChange={e => handleMarkChange(unit.code, e.target.value)} placeholder="0–100"
                                style={{ width: 80, background: C.white, border: `1px solid ${C.border}`, borderRadius: 4, padding: '6px 10px', color: C.text, fontSize: 13, outline: 'none', fontFamily: 'monospace' }} />
                            ) : (
                              <span style={{ fontFamily: 'monospace', fontWeight: 600, color: orig !== '' && orig !== undefined ? C.text : C.textLight }}>
                                {orig !== '' && orig !== undefined ? `${orig}%` : '—'}
                              </span>
                            )}
                          </td>
                          <td style={S.td}>
                            {editMode ? (
                              <input type="number" min="0" max="100" value={retakeForm[unit.code] ?? ''} onChange={e => handleRetakeChange(unit.code, e.target.value)} placeholder="0–100"
                                style={{ width: 80, background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 4, padding: '6px 10px', color: '#c2410c', fontSize: 13, outline: 'none', fontFamily: 'monospace' }} />
                            ) : (
                              <span style={{ fontFamily: 'monospace', fontWeight: 600, color: retake !== '' && retake !== undefined ? '#c2410c' : C.textLight }}>
                                {retake !== '' && retake !== undefined ? `${retake}%` : '—'}
                              </span>
                            )}
                          </td>
                          <td style={S.td}>
                            {final !== '' && final !== undefined ? (
                              <span style={{ background: isFail ? C.dangerBg : C.successBg, color: isFail ? C.danger : C.success, border: `1px solid ${isFail ? C.dangerBorder : C.successBorder}`, borderRadius: 4, padding: '2px 10px', fontSize: 12, fontWeight: 700, fontFamily: 'monospace' }}>
                                {gradeInfo.grade}
                              </span>
                            ) : '—'}
                          </td>
                          <td style={{ ...S.td, fontWeight: 700, fontSize: 12, color: final !== '' && final !== undefined ? (isFail ? C.danger : C.success) : C.textLight }}>
                            {final !== '' && final !== undefined ? (isFail ? 'FAIL' : 'PASS') : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {gpa !== null && (
                  <div style={{ padding: '12px 16px', background: C.pageBg, borderTop: `1px solid ${C.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 12, color: C.textLight }}>{filledMarks.length} of {units.length} units entered · {failedCount} failed</span>
                    <span style={{ fontSize: 15, fontWeight: 700, color: degreeClass.color, fontFamily: 'monospace' }}>GPA: {gpa.toFixed(2)} — {degreeClass.label}</span>
                  </div>
                )}
              </div>

              {error && <div style={{ background: C.dangerBg, border: `1px solid ${C.dangerBorder}`, borderRadius: 4, padding: '10px 14px', color: C.danger, fontSize: 13, marginBottom: 14 }}>{error}</div>}
              {saved && <div style={{ background: C.successBg, border: `1px solid ${C.successBorder}`, borderRadius: 4, padding: '10px 14px', color: C.success, fontSize: 13, marginBottom: 14 }}>Marks saved for {selectedStudent?.firstName} {selectedStudent?.surname}.</div>}
              {editMode && <button onClick={handleSave} style={{ ...S.btnPrimary, padding: '12px 32px', fontSize: 14 }}>Save Marks</button>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MarksEntry;