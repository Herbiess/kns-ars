import { useState } from 'react';
import { C, S } from '../App';
import { saveCourseUnit, deleteCourseUnit } from '../db';
function CourseUnits({ courseUnits, setCourseUnits }) {
  const [selectedYear, setSelectedYear] = useState('Year I');
  const [selectedSemester, setSelectedSemester] = useState('Semester I');
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ code: '', name: '' });

  const key = `${selectedYear}-${selectedSemester}`;
  const currentUnits = courseUnits[key] || [];

  const handleAdd = () => {
    if (!form.code.trim()) return setError('Unit code is required.');
    if (!form.name.trim()) return setError('Unit name is required.');
    if (currentUnits.find(u => u.code.toLowerCase() === form.code.trim().toLowerCase())) return setError('Unit code already exists for this semester.');
    const newUnit = { code: form.code.trim().toUpperCase(), name: form.name.trim() };
    setCourseUnits(prev => ({ ...prev, [key]: [...(prev[key] || []), newUnit] }));
    saveCourseUnit(key, newUnit);
    setForm({ code: '', name: '' }); setError(''); setShowForm(false);
  };

  const handleDelete = (code) => {
    if (window.confirm('Delete this course unit?')) {
      setCourseUnits(prev => ({ ...prev, [key]: (prev[key] || []).filter(u => u.code !== code) }));
      deleteCourseUnit(key, code);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: C.text }}>Course Units</div>
          <div style={{ fontSize: 13, color: C.textLight, marginTop: 2 }}>Manage course units per year and semester</div>
        </div>
        <button onClick={() => { setShowForm(!showForm); setError(''); }} style={S.btnPrimary}>
          {showForm ? 'Cancel' : '+ Add Unit'}
        </button>
      </div>

      {/* Selectors */}
      <div style={{ ...S.card, padding: '20px 24px', marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap' }}>
          <div>
            <div style={{ ...S.label, display: 'block', marginBottom: 10 }}>Year of Study</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {['Year I', 'Year II', 'Year III'].map(y => (
                <button key={y} onClick={() => { setSelectedYear(y); setShowForm(false); }} style={selectedYear === y ? S.tabActive : S.tabInactive}>{y}</button>
              ))}
            </div>
          </div>
          <div>
            <div style={{ ...S.label, display: 'block', marginBottom: 10 }}>Semester</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {['Semester I', 'Semester II'].map(s => (
                <button key={s} onClick={() => { setSelectedSemester(s); setShowForm(false); }} style={selectedSemester === s ? S.tabActive : S.tabInactive}>{s}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: C.primary }}>{selectedYear} · {selectedSemester}</div>
        <div style={{ background: C.primaryLight, color: C.primary, borderRadius: 4, padding: '2px 10px', fontSize: 12, fontWeight: 600 }}>{currentUnits.length} units</div>
      </div>

      {showForm && (
        <div style={{ ...S.card, padding: '20px 24px', marginBottom: 20, borderLeft: `4px solid ${C.primary}` }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 16 }}>Add New Unit — {selectedYear} · {selectedSemester}</div>
          <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 16, marginBottom: 16 }}>
            <div><label style={S.label}>Unit Code *</label><input style={S.input} value={form.code} onChange={e => setForm(p => ({ ...p, code: e.target.value }))} placeholder="e.g. PHI201" /></div>
            <div><label style={S.label}>Unit Name *</label><input style={S.input} value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Philosophy of Nature" /></div>
          </div>
          {error && <div style={{ background: C.dangerBg, border: `1px solid ${C.dangerBorder}`, borderRadius: 4, padding: '10px 14px', color: C.danger, fontSize: 13, marginBottom: 14 }}>{error}</div>}
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={handleAdd} style={S.btnPrimary}>Save Unit</button>
            <button onClick={() => { setShowForm(false); setError(''); }} style={S.btnSecondary}>Cancel</button>
          </div>
        </div>
      )}

      {currentUnits.length === 0 ? (
        <div style={{ ...S.card, padding: '40px', textAlign: 'center', color: C.textLight }}>No units added for {selectedYear} · {selectedSemester} yet.</div>
      ) : (
        <div style={{ ...S.card, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>{['#', 'Unit Code', 'Unit Name', 'Action'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {currentUnits.map((unit, i) => (
                <tr key={unit.code} style={{ background: i % 2 === 0 ? C.white : '#fafbfd' }}>
                  <td style={{ ...S.td, color: C.textLight, width: 40 }}>{i + 1}</td>
                  <td style={{ ...S.td, fontFamily: 'monospace', fontWeight: 700, color: C.primary }}>{unit.code}</td>
                  <td style={S.td}>{unit.name}</td>
                  <td style={S.td}><button onClick={() => handleDelete(unit.code)} style={S.btnDanger}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ padding: '10px 16px', background: C.pageBg, borderTop: `1px solid ${C.border}`, textAlign: 'right', fontSize: 12, color: C.textLight }}>
            Total units: <strong style={{ color: C.primary }}>{currentUnits.length}</strong>
          </div>
        </div>
      )}
    </div>
  );
}

export default CourseUnits;