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

function Alumni({ students, courseUnits, gradingScale }) {
  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const alumni = students.filter(s => s.status === 'dismissed' || s.status === 'graduated');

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

  // Group by year of admission
  const groupByYear = () => {
    const groups = {};
    alumni.forEach(s => {
      const year = s.dateOfAdmission ? s.dateOfAdmission.substring(0, 4) : 'Unknown';
      if (!groups[year]) groups[year] = [];
      groups[year].push(s);
    });
    return groups;
  };

  const groups = groupByYear();
  const admissionYears = Object.keys(groups).sort((a, b) => b - a);

 const handlePrintTranscript = (student) => {
    const gpa = getOverallGPA(student);
    const cls = getDegreeClass(gpa);
    const totalRetakes = getOverallRetakes(student);
    const win = window.open('', '_blank');
    win.document.write(`
      <html>
        <head>
          <title>Transcript — ${student.firstName} ${student.surname}</title>
          <style>
            body { font-family: 'Segoe UI', sans-serif; padding: 40px; color: #1a2332; font-size: 12px; }
            .header { text-align: center; margin-bottom: 28px; padding-bottom: 16px; border-bottom: 3px solid #1a3a6b; }
            .header h1 { font-size: 20px; color: #1a3a6b; margin-bottom: 2px; }
            .header p { color: #6b7a8d; font-size: 12px; margin: 0; }
            .info-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px; padding: 14px; background: #f8f9fb; border: 1px solid #d0d7e3; }
            .info-item label { font-size: 9px; text-transform: uppercase; letter-spacing: 1px; color: #6b7a8d; display: block; margin-bottom: 3px; }
            .info-item span { font-size: 13px; font-weight: 600; }
            .section { margin-bottom: 16px; }
            .section-title { font-size: 12px; font-weight: 700; color: #1a3a6b; padding: 8px 12px; background: #e8eef5; border: 1px solid #d0d7e3; margin-bottom: 0; }
            table { width: 100%; border-collapse: collapse; }
            th { background: #f4f6f8; padding: 8px 12px; text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; border: 1px solid #d0d7e3; color: #6b7a8d; }
            td { padding: 8px 12px; border: 1px solid #d0d7e3; font-size: 12px; }
            .gpa-row { background: #f0f7ff; }
            .summary-box { margin-top: 20px; padding: 16px 20px; background: #1a3a6b; color: white; display: grid; grid-template-columns: 1fr 1fr 1fr; }
            .summary-box .val { font-size: 24px; font-weight: 700; font-family: monospace; }
            .summary-box .lbl { font-size: 9px; text-transform: uppercase; letter-spacing: 1px; opacity: 0.7; margin-bottom: 4px; }
            .footer { margin-top: 36px; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 24px; }
            .sig-line { border-top: 1px solid #1a2332; padding-top: 6px; font-size: 10px; color: #6b7a8d; }
            .badge { display: inline-block; padding: 2px 10px; font-size: 10px; font-weight: 700; border-radius: 3px; text-transform: uppercase; }
            .graduated { background: #f0fdf4; color: #166534; border: 1px solid #86efac; }
            .dismissed { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>KATIGONDO NATIONAL SEMINARY</h1>
            <p>Official Academic Transcript · Issued ${new Date().toDateString()}</p>
          </div>

          <div class="info-row">
            <div class="info-item"><label>Full Name</label><span>${student.firstName} ${student.middleName || ''} ${student.surname}</span></div>
            <div class="info-item"><label>Student ID</label><span style="font-family:monospace">${student.studentId}</span></div>
            <div class="info-item"><label>Date of Admission</label><span>${student.dateOfAdmission}</span></div>
            <div class="info-item"><label>Last Year of Study</label><span>${student.year}</span></div>
            <div class="info-item"><label>Status</label><span class="badge ${student.status}">${student.status.toUpperCase()}</span></div>
            <div class="info-item"><label>${student.status === 'graduated' ? 'Graduation Year' : 'Year Left'}</label><span>${student.graduationYear || new Date().getFullYear()}</span></div>
            ${totalRetakes > 0 ? `<div class="info-item"><label>Total Retakes</label><span>${totalRetakes}</span></div>` : ''}
            ${student.dismissalReason ? `<div class="info-item"><label>Dismissal Reason</label><span>${student.dismissalReason.toUpperCase()}</span></div>` : ''}
          </div>

          ${['Year I', 'Year II', 'Year III'].map(year => {
            const semResults = ['Semester I', 'Semester II'].map(semester => {
              const k = `${year}-${semester}`;
              const marks = student.marks?.[k];
              const units = courseUnits[k] || [];
              if (!marks || Object.keys(marks).length === 0) return '';
              const values = Object.values(marks).filter(v => v !== '' && v !== null);
              const sgpa = values.length > 0 ? values.reduce((sum, m) => sum + getGradeInfo(m, gradingScale).points, 0) / values.length : null;
              return `
                <div class="section">
                  <div class="section-title">${year} · ${semester}${sgpa !== null ? ` &nbsp;|&nbsp; GPA: ${sgpa.toFixed(2)}` : ''}</div>
                  <table>
                    <thead><tr><th>Code</th><th>Unit Name</th><th>Mark (%)</th><th>Grade</th><th>Points</th><th>Interpretation</th></tr></thead>
                    <tbody>
                      ${Object.entries(marks).map(([code, mark]) => {
                        const unit = units.find(u => u.code === code);
                        const gi = getGradeInfo(mark, gradingScale);
                        const isFail = Number(mark) < 50;
                        return `<tr>
                          <td style="font-family:monospace;font-weight:700;color:#1a3a6b">${code}</td>
                          <td>${unit ? unit.name : code}</td>
                          <td style="font-family:monospace;font-weight:700;color:${isFail ? '#991b1b' : '#166534'}">${mark}%</td>
                          <td style="font-weight:700;color:${isFail ? '#991b1b' : '#166534'}">${gi.grade}</td>
                          <td style="font-family:monospace;font-weight:700;color:#1a3a6b">${gi.points.toFixed(1)}</td>
                          <td>${gi.label}</td>
                        </tr>`;
                      }).join('')}
                    </tbody>
                  </table>
                </div>`;
            }).join('');
            if (!semResults.trim()) return '';
            return `<div style="margin-bottom:8px"><strong style="color:#1a3a6b;font-size:13px">${year}</strong></div>${semResults}`;
          }).join('')}

          ${gpa !== null ? `
          <div class="summary-box">
            <div><div class="lbl">Cumulative GPA</div><div class="val">${gpa.toFixed(2)}</div></div>
            <div><div class="lbl">Classification</div><div class="val" style="font-size:14px;margin-top:4px">${cls.label}</div></div>
            <div><div class="lbl">Total Retakes</div><div class="val">${totalRetakes}</div></div>
          </div>` : ''}

          <div class="footer">
            <div class="sig-line">Registrar</div>
            <div class="sig-line">Dean of Studies</div>
            <div class="sig-line">Official Stamp & Date</div>
          </div>
        </body>
      </html>
    `);
    win.document.close();
    win.print();
  };

  if (selectedStudent) {
    const gpa = getOverallGPA(selectedStudent);
    const cls = getDegreeClass(gpa);
    const totalRetakes = getOverallRetakes(selectedStudent);

    return (
      <div>
        <button onClick={() => setSelectedStudent(null)} style={{ ...S.btnSecondary, marginBottom: 20, padding: '8px 18px', fontSize: 13 }}>← Back to Alumni</button>

        <div style={{ ...S.card, overflow: 'hidden', marginBottom: 20 }}>
          <div style={{ background: selectedStudent.status === 'graduated' ? '#f0fdf4' : '#fef2f2', borderBottom: `1px solid ${selectedStudent.status === 'graduated' ? C.successBorder : C.dangerBorder}`, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ width: 60, height: 60, background: C.pageBg, border: `1px solid ${C.border}`, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {selectedStudent.photo ? <img src={selectedStudent.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 11, color: C.textLight }}>No Photo</span>}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 18, fontWeight: 700, color: C.text }}>{selectedStudent.firstName} {selectedStudent.middleName} {selectedStudent.surname}</div>
              <div style={{ fontSize: 13, color: C.textLight, marginTop: 4 }}>
                {selectedStudent.studentId} · Admitted {selectedStudent.dateOfAdmission} · Last year: {selectedStudent.year}
                {selectedStudent.graduationYear ? ` · Graduated ${selectedStudent.graduationYear}` : ''}
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <span style={{ background: selectedStudent.status === 'graduated' ? C.successBg : C.dangerBg, color: selectedStudent.status === 'graduated' ? C.success : C.danger, border: `1px solid ${selectedStudent.status === 'graduated' ? C.successBorder : C.dangerBorder}`, borderRadius: 4, padding: '2px 10px', fontSize: 11, fontWeight: 700 }}>
                  {selectedStudent.status === 'graduated' ? 'GRADUATED' : 'DISMISSED'}
                </span>
                {selectedStudent.dismissalReason && (
                  <span style={{ background: '#eff6ff', color: '#1e40af', border: '1px solid #bfdbfe', borderRadius: 4, padding: '2px 10px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>
                    {selectedStudent.dismissalReason}
                  </span>
                )}
                {totalRetakes > 0 && (
                  <span style={{ background: '#fff7ed', color: '#c2410c', border: '1px solid #fed7aa', borderRadius: 4, padding: '2px 10px', fontSize: 11, fontWeight: 700 }}>
                    Total Retakes: {totalRetakes}
                  </span>
                )}
              </div>
            </div>
            {gpa !== null && (
              <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 4, padding: '14px 20px', textAlign: 'center', minWidth: 130 }}>
                <div style={{ fontSize: 10, color: C.textLight, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>Cumulative GPA</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: cls.color, fontFamily: 'monospace' }}>{gpa.toFixed(2)}</div>
                <div style={{ fontSize: 11, color: cls.color, fontWeight: 600, marginTop: 4 }}>{cls.label}</div>
              </div>
            )}
            <button onClick={() => handlePrintTranscript(selectedStudent)} style={{ ...S.btnPrimary, background: '#166534', padding: '10px 20px', fontSize: 13 }}>
              Print Transcript
            </button>
          </div>

          {/* Academic Record */}
          <div style={{ padding: '20px' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: C.text, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 }}>Academic Record</div>
            {['Year I', 'Year II', 'Year III'].map(year =>
              ['Semester I', 'Semester II'].map(semester => {
                const key = `${year}-${semester}`;
                const marks = selectedStudent.marks?.[key];
                const units = courseUnits[key] || [];
                if (!marks || Object.keys(marks).length === 0) return null;
                const sgpa = getSemesterGPA(selectedStudent, year, semester);
                const scls = getDegreeClass(sgpa);
                return (
                  <div key={key} style={{ marginBottom: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: C.primary }}>{year} · {semester}</div>
                      {sgpa !== null && <div style={{ fontSize: 13, fontWeight: 700, color: scls.color, fontFamily: 'monospace' }}>GPA: {sgpa.toFixed(2)} — {scls.label}</div>}
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead><tr>{['Code', 'Unit Name', 'Mark', 'Grade', 'Status'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr></thead>
                      <tbody>
                        {Object.entries(marks).map(([code, mark], i) => {
                          const unit = units.find(u => u.code === code);
                          const gi = getGradeInfo(mark, gradingScale);
                          const isFail = Number(mark) < 50;
                          return (
                            <tr key={code} style={{ background: i % 2 === 0 ? C.white : '#fafbfd' }}>
                              <td style={{ ...S.td, fontFamily: 'monospace', fontWeight: 700, color: C.primary }}>{code}</td>
                              <td style={S.td}>{unit ? unit.name : code}</td>
                              <td style={{ ...S.td, fontFamily: 'monospace', fontWeight: 700, color: isFail ? C.danger : C.success }}>{mark}%</td>
                              <td style={S.td}><span style={{ background: isFail ? C.dangerBg : C.successBg, color: isFail ? C.danger : C.success, border: `1px solid ${isFail ? C.dangerBorder : C.successBorder}`, borderRadius: 4, padding: '2px 8px', fontSize: 12, fontWeight: 700, fontFamily: 'monospace' }}>{gi.grade}</span></td>
                              <td style={{ ...S.td, fontWeight: 700, color: isFail ? C.danger : C.success, fontSize: 12 }}>{isFail ? 'FAIL' : 'PASS'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ fontSize: 22, fontWeight: 700, color: C.text, marginBottom: 8 }}>Alumni Records</div>
      <div style={{ fontSize: 13, color: C.textLight, marginBottom: 24 }}>All students who have left the seminary — graduated or dismissed — grouped by year of admission.</div>

      {alumni.length === 0 ? (
        <div style={{ ...S.card, padding: '40px', textAlign: 'center', color: C.textLight }}>No alumni records yet.</div>
      ) : (
        admissionYears.map(year => {
          const group = groups[year];
          const graduated = group.filter(s => s.status === 'graduated');
          const dismissed = group.filter(s => s.status === 'dismissed');
          const isExpanded = selectedYear === year;
          return (
            <div key={year} style={{ ...S.card, overflow: 'hidden', marginBottom: 16 }}>
              <div onClick={() => setSelectedYear(isExpanded ? null : year)}
                style={{ padding: '16px 20px', background: isExpanded ? C.primaryLight : C.pageBg, borderBottom: isExpanded ? `1px solid ${C.border}` : 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: C.primary }}>Class of {year}</div>
                  <div style={{ fontSize: 12, color: C.textLight, marginTop: 2 }}>{group.length} alumni · {graduated.length} graduated · {dismissed.length} dismissed</div>
                </div>
                <div style={{ fontSize: 18, color: C.primary, fontWeight: 700 }}>{isExpanded ? '▲' : '▼'}</div>
              </div>
              {isExpanded && (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead><tr>{['#', 'Photo', 'Full Name', 'Student ID', 'Status', 'Reason / Year', 'GPA', 'Actions'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr></thead>
                  <tbody>
                    {group.sort((a, b) => `${a.surname} ${a.firstName}`.localeCompare(`${b.surname} ${b.firstName}`)).map((student, i) => {
                      const gpa = getOverallGPA(student);
                      const cls = getDegreeClass(gpa);
                      return (
                        <tr key={student.studentId} style={{ background: i % 2 === 0 ? C.white : '#fafbfd' }}>
                          <td style={{ ...S.td, color: C.textLight, width: 36 }}>{i + 1}</td>
                          <td style={{ ...S.td, width: 50 }}>
                            <div style={{ width: 34, height: 34, background: C.pageBg, border: `1px solid ${C.border}`, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              {student.photo ? <img src={student.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 10, color: C.textLight }}>?</span>}
                            </div>
                          </td>
                          <td style={S.td}><div style={{ fontWeight: 600, color: C.text }}>{student.surname}, {student.firstName} {student.middleName}</div></td>
                          <td style={{ ...S.td, fontFamily: 'monospace', fontSize: 12 }}>{student.studentId}</td>
                          <td style={S.td}>
                            <span style={{ background: student.status === 'graduated' ? C.successBg : C.dangerBg, color: student.status === 'graduated' ? C.success : C.danger, border: `1px solid ${student.status === 'graduated' ? C.successBorder : C.dangerBorder}`, borderRadius: 4, padding: '2px 8px', fontSize: 11, fontWeight: 700 }}>
                              {student.status === 'graduated' ? 'GRADUATED' : 'DISMISSED'}
                            </span>
                          </td>
                          <td style={S.td}>
                            {student.status === 'graduated' ? `${student.graduationYear || '—'}` : student.dismissalReason ? student.dismissalReason.toUpperCase() : '—'}
                          </td>
                          <td style={{ ...S.td, fontFamily: 'monospace', fontWeight: 700, color: gpa !== null ? cls.color : C.textLight }}>
                            {gpa !== null ? gpa.toFixed(2) : '—'}
                          </td>
                          <td style={S.td}>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button onClick={() => setSelectedStudent(student)} style={{ ...S.btnSecondary, padding: '5px 12px', fontSize: 12 }}>View</button>
                              <button onClick={() => handlePrintTranscript(student)} style={{ background: C.primaryLight, border: `1px solid #bfdbfe`, borderRadius: 4, padding: '5px 12px', color: C.primary, fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>Print</button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

export default Alumni;