import { useState } from 'react';
import { C, S } from '../App';
import { saveStudent } from '../db';
function Students({ students, setStudents }) {
  const [screen, setScreen] = useState('list');
  const [photoPreview, setPhotoPreview] = useState(null);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ firstName: '', middleName: '', surname: '', studentId: '', year: 'Year I', dateOfAdmission: '' });

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) setPhotoPreview(URL.createObjectURL(file));
  };
  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSave = () => {
    if (!form.firstName.trim()) return setError('First name is required.');
    if (!form.surname.trim()) return setError('Surname is required.');
    if (!form.studentId.trim()) return setError('Student ID is required.');
    if (!form.dateOfAdmission) return setError('Date of admission is required.');
    if (!editingId) {
    const newStudent = { ...form, firstName: form.firstName.trim(), middleName: form.middleName.trim(), surname: form.surname.trim(), studentId: form.studentId.trim(), photo: photoPreview, status: 'active', marks: {} };
    setStudents(prev => [...prev, newStudent]);
    saveStudent(newStudent);
    }
    if (editingId) {
      setStudents(prev => prev.map(s => {
        if (s.studentId !== editingId) return s;
        const updated = { ...s, ...form, firstName: form.firstName.trim(), middleName: form.middleName.trim(), surname: form.surname.trim(), photo: photoPreview || s.photo };
        saveStudent(updated);
        return updated;
      }));
    } else {
      setStudents(prev => [...prev, { ...form, firstName: form.firstName.trim(), middleName: form.middleName.trim(), surname: form.surname.trim(), studentId: form.studentId.trim(), photo: photoPreview, status: 'active', marks: {} }]);
    }
    setForm({ firstName: '', middleName: '', surname: '', studentId: '', year: 'Year I', dateOfAdmission: '' });
    setPhotoPreview(null); setError(''); setEditingId(null); setScreen('list');
  };

  const handleEdit = (s) => {
    setForm({ firstName: s.firstName, middleName: s.middleName || '', surname: s.surname, studentId: s.studentId, year: s.year, dateOfAdmission: s.dateOfAdmission });
    setPhotoPreview(s.photo); setEditingId(s.studentId); setScreen('add');
  };

  const handleDismiss = (studentId) => {
    const reason = window.prompt('Enter dismissal reason:\nType "academic" or "discipline"');
    if (!reason) return;
    const clean = reason.trim().toLowerCase();
    if (clean !== 'academic' && clean !== 'discipline') return alert('Please type "academic" or "discipline".');
    if (window.confirm(`Confirm dismissal for ${clean} reasons?`)) {
      setStudents(prev => prev.map(s => {
        if (s.studentId !== studentId) return s;
        const updated = { ...s, status: 'dismissed', dismissalReason: clean };
        saveStudent(updated);
        return updated;
      }));
    }
  };

  const handlePromote = (studentId) => {
    setStudents(prev => prev.map(s => {
      if (s.studentId !== studentId) return s;
      let updated = s;
      if (s.year === 'Year I') updated = { ...s, year: 'Year II' };
      else if (s.year === 'Year II') updated = { ...s, year: 'Year III' };
      saveStudent(updated);
      return updated;
    }));
  };

  const handleGraduate = (studentId) => {
    if (window.confirm('Mark this student as graduated?')) {
      setStudents(prev => prev.map(s => {
        if (s.studentId !== studentId) return s;
        const updated = { ...s, status: 'graduated', graduationYear: new Date().getFullYear() };
        saveStudent(updated);
        return updated;
      }));
    }
  };

  const sortAlpha = (list) => [...list].sort((a, b) =>
    `${a.surname} ${a.firstName}`.toLowerCase().localeCompare(`${b.surname} ${b.firstName}`.toLowerCase())
  );

  const active = students.filter(s => s.status === 'active');
  const groups = {
    'Year I': sortAlpha(active.filter(s => s.year === 'Year I')),
    'Year II': sortAlpha(active.filter(s => s.year === 'Year II')),
    'Year III': sortAlpha(active.filter(s => s.year === 'Year III')),
  };

  if (screen === 'add') {
    return (
      <div style={{ maxWidth: 640 }}>
        <button onClick={() => { setScreen('list'); setError(''); setEditingId(null); setPhotoPreview(null); }} style={{ ...S.btnSecondary, marginBottom: 20, padding: '8px 18px', fontSize: 13 }}>
          ← Back to Students
        </button>
        <div style={{ ...S.card, padding: '28px' }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: C.text, marginBottom: 4 }}>{editingId ? 'Edit Student Details' : 'Register New Student'}</div>
          <div style={{ fontSize: 13, color: C.textLight, marginBottom: 24, paddingBottom: 16, borderBottom: `1px solid ${C.borderLight}` }}>All fields marked * are required</div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
            <div style={{ width: 80, height: 80, background: C.pageBg, border: `1px solid ${C.border}`, borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
              {photoPreview ? <img src={photoPreview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 11, color: C.textLight }}>No Photo</span>}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: C.textMid, marginBottom: 8 }}>Passport Photo</div>
              <label style={{ ...S.btnSecondary, display: 'inline-block', padding: '8px 16px', fontSize: 13, cursor: 'pointer' }}>
                Upload Photo
                <input type="file" accept="image/*" onChange={handlePhotoChange} style={{ display: 'none' }} />
              </label>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div><label style={S.label}>First Name *</label><input style={S.input} value={form.firstName} onChange={e => handleChange('firstName', e.target.value)} placeholder="First name" /></div>
            <div><label style={S.label}>Middle Name</label><input style={S.input} value={form.middleName} onChange={e => handleChange('middleName', e.target.value)} placeholder="Middle name (optional)" /></div>
          </div>
          <div style={{ marginBottom: 16 }}><label style={S.label}>Surname *</label><input style={S.input} value={form.surname} onChange={e => handleChange('surname', e.target.value)} placeholder="Surname" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div><label style={S.label}>Student ID *</label><input style={{ ...S.input, opacity: editingId ? 0.6 : 1 }} value={form.studentId} onChange={e => handleChange('studentId', e.target.value)} placeholder="e.g. KNS/2024/001" disabled={!!editingId} /></div>
            <div><label style={S.label}>Year of Study *</label>
              <select style={S.input} value={form.year} onChange={e => handleChange('year', e.target.value)}>
                <option>Year I</option><option>Year II</option><option>Year III</option>
              </select>
            </div>
          </div>
          <div style={{ marginBottom: 24 }}><label style={S.label}>Date of Admission *</label><input type="date" style={S.input} value={form.dateOfAdmission} onChange={e => handleChange('dateOfAdmission', e.target.value)} /></div>

          {error && <div style={{ background: C.dangerBg, border: `1px solid ${C.dangerBorder}`, borderRadius: 4, padding: '10px 14px', color: C.danger, fontSize: 13, marginBottom: 16 }}>{error}</div>}
          <button onClick={handleSave} style={{ ...S.btnPrimary, padding: '12px 32px', fontSize: 14 }}>{editingId ? 'Save Changes' : 'Register Student'}</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: C.text }}>Students</div>
          <div style={{ fontSize: 13, color: C.textLight, marginTop: 2 }}>{active.length} active students · Sorted alphabetically</div>
        </div>
        <button onClick={() => { setScreen('add'); setEditingId(null); setPhotoPreview(null); setForm({ firstName: '', middleName: '', surname: '', studentId: '', year: 'Year I', dateOfAdmission: '' }); }} style={S.btnPrimary}>
          + Register Student
        </button>
      </div>

      {['Year I', 'Year II', 'Year III'].map(year => {
        const group = groups[year];
        return (
          <div key={year} style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.primary }}>{year}</div>
              <div style={{ background: C.primaryLight, color: C.primary, borderRadius: 4, padding: '2px 10px', fontSize: 12, fontWeight: 600 }}>{group.length} student{group.length !== 1 ? 's' : ''}</div>
            </div>
            {group.length === 0 ? (
              <div style={{ ...S.card, padding: '24px', textAlign: 'center', color: C.textLight }}>No students registered in {year} yet.</div>
            ) : (
              <div style={{ ...S.card, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      {['#', 'Photo', 'Full Name', 'Student ID', 'Admitted', 'Actions'].map(h => (
                        <th key={h} style={S.th}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {group.map((student, i) => (
                      <tr key={student.studentId} style={{ background: i % 2 === 0 ? C.white : '#fafbfd' }}>
                        <td style={{ ...S.td, color: C.textLight, fontWeight: 600, width: 40 }}>{i + 1}</td>
                        <td style={{ ...S.td, width: 52 }}>
                          <div style={{ width: 36, height: 36, background: C.pageBg, border: `1px solid ${C.border}`, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            {student.photo ? <img src={student.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 10, color: C.textLight }}>?</span>}
                          </div>
                        </td>
                        <td style={S.td}>
                          <div style={{ fontWeight: 600, color: C.text }}>{student.surname}, {student.firstName} {student.middleName}</div>
                        </td>
                        <td style={{ ...S.td, fontFamily: 'monospace', fontSize: 12 }}>{student.studentId}</td>
                        <td style={{ ...S.td, fontSize: 12 }}>{student.dateOfAdmission}</td>
                        <td style={S.td}>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            <button onClick={() => handleEdit(student)} style={{ background: C.pageBg, border: `1px solid ${C.border}`, borderRadius: 4, padding: '5px 10px', color: C.textMid, fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>Edit</button>
                            {student.year !== 'Year III' && <button onClick={() => handlePromote(student.studentId)} style={S.btnSuccess}>Promote</button>}
                            {student.year === 'Year III' && <button onClick={() => handleGraduate(student.studentId)} style={{ background: C.primaryLight, border: `1px solid #bfdbfe`, borderRadius: 4, padding: '5px 10px', color: C.primary, fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>Graduate</button>}
                            <button onClick={() => handleDismiss(student.studentId)} style={S.btnDanger}>Dismiss</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default Students;