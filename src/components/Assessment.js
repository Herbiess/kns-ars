import { useState } from 'react';
import { C, S } from '../App';
import { saveStudent } from '../db';
function Assessment({ students, courseUnits, setStudents }) {
  const [selectedYear, setSelectedYear] = useState('Year I');
  const [selectedSemester, setSelectedSemester] = useState('Semester I');
  const [marksData, setMarksData] = useState({});
  const [saved, setSaved] = useState(false);

  const key = `${selectedYear}-${selectedSemester}`;
  const units = courseUnits[key] || [];
  const activeStudents = students
    .filter(s => s.status === 'active' && s.year === selectedYear)
    .sort((a, b) => `${a.surname} ${a.firstName}`.localeCompare(`${b.surname} ${b.firstName}`));

  const loadExisting = () => {
    const data = {};
    activeStudents.forEach(student => {
      data[student.studentId] = {
        mid: {},
        end: {},
      };
      units.forEach(u => {
        data[student.studentId].mid[u.code] = student.assessment?.[key]?.midSem?.[u.code] ?? '';
        data[student.studentId].end[u.code] = student.assessment?.[key]?.endSem?.[u.code] ?? '';
      });
    });
    return data;
  };

  const [editData, setEditData] = useState(null);
  const [editMode, setEditMode] = useState(false);

  const handleStartEdit = () => {
    setEditData(loadExisting());
    setEditMode(true);
    setSaved(false);
  };

  const handleChange = (studentId, type, code, value) => {
    const max = type === 'mid' ? 30 : 70;
    if (value !== '' && (isNaN(Number(value)) || Number(value) < 0 || Number(value) > max)) return;
    setEditData(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [type]: {
          ...prev[studentId]?.[type],
          [code]: value === '' ? '' : Number(value),
        },
      },
    }));
  };

  const handleSave = () => {
    setStudents(prev => prev.map(s => {
      if (!editData[s.studentId]) return s;
      const updated = { ...s, assessment: { ...s.assessment, [key]: { midSem: editData[s.studentId].mid, endSem: editData[s.studentId].end } } };
      saveStudent(updated);
      return updated;
    }));
    setSaved(true);
    setEditMode(false);
  };

  const getTotal = (studentId, code) => {
    const source = editMode ? editData : null;
    const mid = source
      ? source[studentId]?.mid?.[code]
      : students.find(s => s.studentId === studentId)?.assessment?.[key]?.midSem?.[code];
    const end = source
      ? source[studentId]?.end?.[code]
      : students.find(s => s.studentId === studentId)?.assessment?.[key]?.endSem?.[code];
    if ((mid === '' || mid === undefined) && (end === '' || end === undefined)) return '';
    return (mid !== '' && mid !== undefined ? Number(mid) : 0) + (end !== '' && end !== undefined ? Number(end) : 0);
  };

  const handlePrint = () => {
    const win = window.open('', '_blank');
    win.document.write(`
      <html>
        <head>
          <title>Assessment Sheet — ${selectedYear} ${selectedSemester}</title>
          <style>
            body { font-family: 'Segoe UI', sans-serif; padding: 24px; color: #1a2332; font-size: 11px; }
            h1 { font-size: 16px; color: #1a3a6b; margin-bottom: 2px; }
            h2 { font-size: 12px; color: #6b7a8d; font-weight: normal; margin-bottom: 16px; }
            table { width: 100%; border-collapse: collapse; margin-top: 12px; }
            th { background: #f4f6f8; padding: 8px 10px; text-align: center; font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; border: 1px solid #d0d7e3; color: #6b7a8d; }
            td { padding: 7px 10px; border: 1px solid #d0d7e3; text-align: center; }
            td.name { text-align: left; }
            .fail { color: #991b1b; font-weight: 700; }
            .pass { color: #166534; font-weight: 700; }
            .footer { margin-top: 32px; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 24px; }
            .sig-line { border-top: 1px solid #1a2332; padding-top: 6px; font-size: 10px; color: #6b7a8d; }
            @media print { body { padding: 12px; } }
          </style>
        </head>
        <body>
          <h1>Katigondo National Seminary</h1>
          <h2>Assessment Sheet — ${selectedYear} · ${selectedSemester} · Academic Year 2024/2025</h2>
          <table>
            <thead>
              <tr>
                <th rowspan="2" style="width:30px">#</th>
                <th rowspan="2" style="text-align:left;min-width:160px">Student Name</th>
                <th rowspan="2">ID</th>
                ${units.map(u => `<th colspan="3" style="background:#e8eef5">${u.code}<br><span style="font-size:9px;font-weight:normal">${u.name}</span></th>`).join('')}
              </tr>
              <tr>
                ${units.map(() => `<th style="font-size:9px">Mid<br>(30)</th><th style="font-size:9px">End<br>(70)</th><th style="font-size:9px">Total</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${activeStudents.map((student, i) => {
                return `<tr>
                  <td>${i + 1}</td>
                  <td class="name">${student.surname}, ${student.firstName} ${student.middleName || ''}</td>
                  <td style="font-family:monospace;font-size:10px">${student.studentId}</td>
                  ${units.map(u => {
                    const mid = student.assessment?.[key]?.midSem?.[u.code];
                    const end = student.assessment?.[key]?.endSem?.[u.code];
                    const total = (mid !== '' && mid !== undefined ? Number(mid) : 0) + (end !== '' && end !== undefined ? Number(end) : 0);
                    const hasData = mid !== '' && mid !== undefined || end !== '' && end !== undefined;
                    const isFail = hasData && total < 50;
                    return `<td>${mid !== '' && mid !== undefined ? mid : ''}</td>
                            <td>${end !== '' && end !== undefined ? end : ''}</td>
                            <td class="${hasData ? (isFail ? 'fail' : 'pass') : ''}">${hasData ? total : ''}</td>`;
                  }).join('')}
                </tr>`;
              }).join('')}
            </tbody>
          </table>
          <div class="footer">
            <div class="sig-line">Lecturer's Signature & Date</div>
            <div class="sig-line">Dean of Studies</div>
            <div class="sig-line">Date Printed: ${new Date().toDateString()}</div>
          </div>
        </body>
      </html>
    `);
    win.document.close();
    win.print();
  };

  return (
    <div>
      <div style={{ fontSize: 22, fontWeight: 700, color: C.text, marginBottom: 8 }}>Assessment Sheets</div>
      <div style={{ fontSize: 13, color: C.textLight, marginBottom: 24 }}>
        Mid-Semester (max 30) and End of Semester (max 70) marks for all students. For internal records and printing only — not shown in student portal.
      </div>

      {/* Selectors */}
      <div style={{ ...S.card, padding: '20px 24px', marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap' }}>
          <div>
            <div style={{ ...S.label, display: 'block', marginBottom: 10 }}>Year</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {['Year I', 'Year II', 'Year III'].map(y => (
                <button key={y} onClick={() => { setSelectedYear(y); setEditMode(false); setSaved(false); }} style={selectedYear === y ? S.tabActive : S.tabInactive}>{y}</button>
              ))}
            </div>
          </div>
          <div>
            <div style={{ ...S.label, display: 'block', marginBottom: 10 }}>Semester</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {['Semester I', 'Semester II'].map(s => (
                <button key={s} onClick={() => { setSelectedSemester(s); setEditMode(false); setSaved(false); }} style={selectedSemester === s ? S.tabActive : S.tabInactive}>{s}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {activeStudents.length === 0 ? (
        <div style={{ ...S.card, padding: '40px', textAlign: 'center', color: C.textLight }}>No active students in {selectedYear}.</div>
      ) : units.length === 0 ? (
        <div style={{ ...S.card, padding: '40px', textAlign: 'center', color: C.textLight }}>No course units for {selectedYear} · {selectedSemester}. Add them in Course Units first.</div>
      ) : (
        <div>
          {/* Actions */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.primary }}>{selectedYear} · {selectedSemester}</div>
              <div style={{ background: C.primaryLight, color: C.primary, borderRadius: 4, padding: '2px 10px', fontSize: 12, fontWeight: 600 }}>{activeStudents.length} students · {units.length} units</div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              {!editMode && <button onClick={handleStartEdit} style={S.btnSecondary}>Edit Marks</button>}
              {editMode && <button onClick={handleSave} style={{ ...S.btnPrimary, padding: '8px 20px', fontSize: 13 }}>Save All Marks</button>}
              {editMode && <button onClick={() => setEditMode(false)} style={S.btnDanger}>Cancel</button>}
              <button onClick={handlePrint} style={{ ...S.btnPrimary, background: '#166534', padding: '8px 20px', fontSize: 13 }}>Print Sheet</button>
            </div>
          </div>

          {saved && <div style={{ background: C.successBg, border: `1px solid ${C.successBorder}`, borderRadius: 4, padding: '10px 14px', color: C.success, fontSize: 13, marginBottom: 14 }}>Assessment marks saved successfully.</div>}

          {/* Warning */}
          <div style={{ background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 4, padding: '10px 16px', marginBottom: 16, fontSize: 12, color: '#92400e' }}>
            These marks are for internal use only. They will not appear in the student results portal.
          </div>

          {/* Class Register Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr>
                  <th style={{ ...S.th, width: 36, textAlign: 'center' }}>#</th>
                  <th style={{ ...S.th, textAlign: 'left', minWidth: 180 }}>Student Name</th>
                  <th style={{ ...S.th, minWidth: 120 }}>Student ID</th>
                  {units.map(u => (
                    <th key={u.code} colSpan={3} style={{ ...S.th, textAlign: 'center', background: C.primaryLight, color: C.primary, borderLeft: `2px solid ${C.border}` }}>
                      {u.code}
                      <div style={{ fontSize: 10, fontWeight: 400, color: C.textLight, marginTop: 2, maxWidth: 140 }}>{u.name}</div>
                    </th>
                  ))}
                </tr>
                <tr>
                  <th style={{ ...S.th, textAlign: 'center' }}></th>
                  <th style={{ ...S.th }}></th>
                  <th style={{ ...S.th }}></th>
                  {units.map(u => (
                    <>
                      <th key={`${u.code}-mid`} style={{ ...S.th, textAlign: 'center', fontSize: 10, borderLeft: `2px solid ${C.border}` }}>Mid<br />(30)</th>
                      <th key={`${u.code}-end`} style={{ ...S.th, textAlign: 'center', fontSize: 10 }}>End<br />(70)</th>
                      <th key={`${u.code}-tot`} style={{ ...S.th, textAlign: 'center', fontSize: 10, background: '#f0f7ff', color: C.primary }}>Total</th>
                    </>
                  ))}
                </tr>
              </thead>
              <tbody>
                {activeStudents.map((student, i) => (
                  <tr key={student.studentId} style={{ background: i % 2 === 0 ? C.white : '#fafbfd' }}>
                    <td style={{ ...S.td, textAlign: 'center', color: C.textLight, fontWeight: 600 }}>{i + 1}</td>
                    <td style={{ ...S.td, fontWeight: 600, color: C.text }}>{student.surname}, {student.firstName} {student.middleName || ''}</td>
                    <td style={{ ...S.td, fontFamily: 'monospace', fontSize: 11, color: C.textMid }}>{student.studentId}</td>
                    {units.map(u => {
                      const mid = editMode
                        ? editData?.[student.studentId]?.mid?.[u.code] ?? ''
                        : student.assessment?.[key]?.midSem?.[u.code] ?? '';
                      const end = editMode
                        ? editData?.[student.studentId]?.end?.[u.code] ?? ''
                        : student.assessment?.[key]?.endSem?.[u.code] ?? '';
                      const hasData = mid !== '' || end !== '';
                      const total = hasData ? (mid !== '' ? Number(mid) : 0) + (end !== '' ? Number(end) : 0) : '';
                      const isFail = hasData && Number(total) < 50;
                      return (
                        <>
                          <td key={`${student.studentId}-${u.code}-mid`} style={{ ...S.td, textAlign: 'center', borderLeft: `2px solid ${C.borderLight}`, padding: '6px 8px' }}>
                            {editMode ? (
                              <input type="number" min="0" max="30" value={mid} onChange={e => handleChange(student.studentId, 'mid', u.code, e.target.value)}
                                style={{ width: 50, background: C.white, border: `1px solid ${C.border}`, borderRadius: 4, padding: '4px 6px', color: C.text, fontSize: 12, outline: 'none', textAlign: 'center', fontFamily: 'monospace' }} />
                            ) : (
                              <span style={{ fontFamily: 'monospace', color: mid !== '' ? C.text : C.textLight }}>{mid !== '' ? mid : '—'}</span>
                            )}
                          </td>
                          <td key={`${student.studentId}-${u.code}-end`} style={{ ...S.td, textAlign: 'center', padding: '6px 8px' }}>
                            {editMode ? (
                              <input type="number" min="0" max="70" value={end} onChange={e => handleChange(student.studentId, 'end', u.code, e.target.value)}
                                style={{ width: 50, background: C.white, border: `1px solid ${C.border}`, borderRadius: 4, padding: '4px 6px', color: C.text, fontSize: 12, outline: 'none', textAlign: 'center', fontFamily: 'monospace' }} />
                            ) : (
                              <span style={{ fontFamily: 'monospace', color: end !== '' ? C.text : C.textLight }}>{end !== '' ? end : '—'}</span>
                            )}
                          </td>
                          <td key={`${student.studentId}-${u.code}-tot`} style={{ ...S.td, textAlign: 'center', background: '#f0f7ff', padding: '6px 8px' }}>
                            <span style={{ fontFamily: 'monospace', fontWeight: 700, color: hasData ? (isFail ? C.danger : C.success) : C.textLight }}>
                              {hasData ? total : '—'}
                            </span>
                          </td>
                        </>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default Assessment;