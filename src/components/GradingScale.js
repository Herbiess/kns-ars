import { useState, useEffect } from 'react';
import { C, S } from '../App';
import { saveGradingScale } from '../db';
const DEFAULT_SCALE = [
  { min: 90, max: 100, grade: 'A+', points: 5.0, label: 'Exceptional' },
  { min: 80, max: 89, grade: 'A', points: 5.0, label: 'Excellent' },
  { min: 75, max: 79, grade: 'B+', points: 4.5, label: 'Very Good' },
  { min: 70, max: 74, grade: 'B', points: 4.0, label: 'Good' },
  { min: 65, max: 69, grade: 'C+', points: 3.5, label: 'Fairly Good' },
  { min: 60, max: 64, grade: 'C', points: 3.0, label: 'Fair' },
  { min: 55, max: 59, grade: 'D+', points: 2.5, label: 'Pass' },
  { min: 50, max: 54, grade: 'D', points: 2.0, label: 'Marginal Pass' },
  { min: 45, max: 49, grade: 'E', points: 1.5, label: 'Marginal Fail' },
  { min: 40, max: 44, grade: 'E-', points: 1.0, label: 'Clear Fail' },
  { min: 0, max: 39, grade: 'F', points: 0.0, label: 'Bad Fail' },
];

const DEGREE_CLASSES = [
  { min: 4.40, max: 5.00, label: 'First Class' },
  { min: 3.60, max: 4.39, label: 'Second Class — Upper Division' },
  { min: 2.80, max: 3.59, label: 'Second Class — Lower Division' },
  { min: 2.00, max: 2.79, label: 'Pass' },
  { min: 0.00, max: 1.99, label: 'Fail' },
];

export { DEFAULT_SCALE, DEGREE_CLASSES };

function GradingScale({ gradingScale, setGradingScale }) {
  const [form, setForm] = useState({ min: '', max: '', grade: '', points: '', label: '' });
  const [error, setError] = useState('');
  const [editingIndex, setEditingIndex] = useState(null);

  useEffect(() => {
    if (!gradingScale || gradingScale.length === 0) setGradingScale(DEFAULT_SCALE);
  }, []);

  const handleSave = () => {
    if (form.min === '' || form.max === '' || !form.grade.trim() || form.points === '' || !form.label.trim()) return setError('All fields are required.');
    const min = Number(form.min), max = Number(form.max);
    if (min >= max) return setError('Minimum must be less than maximum.');
    const entry = { min, max, grade: form.grade.trim(), points: Number(form.points), label: form.label.trim() };
    if (editingIndex !== null) {
      const updated = [...gradingScale]; updated[editingIndex] = entry; updated.sort((a, b) => b.min - a.min);
      setGradingScale(updated);
      saveGradingScale(updated);
      setEditingIndex(null);
    } else {
      const updated = [...gradingScale, entry].sort((a, b) => b.min - a.min);
    setGradingScale(updated);
    saveGradingScale(updated);
    }
    setForm({ min: '', max: '', grade: '', points: '', label: '' }); setError('');
  };

  const handleEdit = (i) => {
    const e = gradingScale[i];
    setForm({ min: e.min, max: e.max, grade: e.grade, points: e.points, label: e.label });
    setEditingIndex(i); setError('');
  };

  return (
    <div style={{ maxWidth: 900 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: C.text }}>Grading Scale</div>
          <div style={{ fontSize: 13, color: C.textLight, marginTop: 2 }}>5.0 GPA Scale — Katigondo National Seminary</div>
        </div>
        <button onClick={() => { if (window.confirm('Reset to the Katigondo default scale?')) { setGradingScale(DEFAULT_SCALE); setEditingIndex(null); setForm({ min: '', max: '', grade: '', points: '', label: '' }); } }} style={S.btnSecondary}>
          Reset to Default
        </button>
      </div>

      {/* Form */}
      <div style={{ ...S.card, padding: '24px', marginBottom: 24, borderLeft: `4px solid ${C.primary}` }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 16 }}>{editingIndex !== null ? 'Edit Grade Entry' : 'Add Grade Entry'}</div>
        <div style={{ display: 'grid', gridTemplateColumns: '80px 80px 80px 100px 1fr', gap: 12, marginBottom: 16 }}>
          {[{ f: 'min', l: 'Min *', p: '0' }, { f: 'max', l: 'Max *', p: '100' }, { f: 'grade', l: 'Grade *', p: 'A+' }, { f: 'points', l: 'Points *', p: '5.0' }, { f: 'label', l: 'Interpretation *', p: 'Exceptional' }].map(({ f, l, p }) => (
            <div key={f}>
              <label style={S.label}>{l}</label>
              <input style={S.input} type={['min', 'max', 'points'].includes(f) ? 'number' : 'text'} step={f === 'points' ? '0.5' : undefined} value={form[f]} onChange={e => setForm(prev => ({ ...prev, [f]: e.target.value }))} placeholder={p} />
            </div>
          ))}
        </div>
        {error && <div style={{ background: C.dangerBg, border: `1px solid ${C.dangerBorder}`, borderRadius: 4, padding: '10px 14px', color: C.danger, fontSize: 13, marginBottom: 14 }}>{error}</div>}
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleSave} style={S.btnPrimary}>{editingIndex !== null ? 'Save Changes' : 'Add Entry'}</button>
          {editingIndex !== null && <button onClick={() => { setEditingIndex(null); setForm({ min: '', max: '', grade: '', points: '', label: '' }); }} style={S.btnSecondary}>Cancel</button>}
        </div>
      </div>

      {/* Scale Table */}
      {gradingScale.length > 0 && (
        <div style={{ ...S.card, overflow: 'hidden', marginBottom: 24 }}>
          <div style={{ padding: '12px 16px', background: C.pageBg, borderBottom: `1px solid ${C.border}`, fontSize: 13, fontWeight: 700, color: C.text }}>Grade Scale</div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr>{['Min', 'Max', 'Grade', 'Points', 'Interpretation', 'Actions'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr></thead>
            <tbody>
              {gradingScale.map((e, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? C.white : '#fafbfd' }}>
                  <td style={{ ...S.td, fontFamily: 'monospace', fontWeight: 600 }}>{e.min}</td>
                  <td style={{ ...S.td, fontFamily: 'monospace', fontWeight: 600 }}>{e.max}</td>
                  <td style={S.td}><span style={{ background: C.primaryLight, color: C.primary, border: `1px solid #bfdbfe`, borderRadius: 4, padding: '2px 10px', fontSize: 13, fontWeight: 800, fontFamily: 'monospace' }}>{e.grade}</span></td>
                  <td style={{ ...S.td, fontFamily: 'monospace', fontWeight: 700, color: C.primary }}>{e.points.toFixed(1)}</td>
                  <td style={S.td}>{e.label}</td>
                  <td style={S.td}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => handleEdit(i)} style={{ background: C.pageBg, border: `1px solid ${C.border}`, borderRadius: 4, padding: '4px 10px', color: C.textMid, fontSize: 12, cursor: 'pointer' }}>Edit</button>
                      <button onClick={() => { if (window.confirm('Delete this entry?')) setGradingScale(prev => prev.filter((_, idx) => idx !== i)); }} style={S.btnDanger}>Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Degree Classifications */}
      <div style={{ ...S.card, overflow: 'hidden' }}>
        <div style={{ padding: '12px 16px', background: C.pageBg, borderBottom: `1px solid ${C.border}`, fontSize: 13, fontWeight: 700, color: C.text }}>Degree Classification (GPA Scale)</div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>{['Min GPA', 'Max GPA', 'Classification'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr></thead>
          <tbody>
            {DEGREE_CLASSES.map((cls, i) => (
              <tr key={i} style={{ background: i % 2 === 0 ? C.white : '#fafbfd' }}>
                <td style={{ ...S.td, fontFamily: 'monospace', fontWeight: 700, color: C.primary }}>{cls.min.toFixed(2)}</td>
                <td style={{ ...S.td, fontFamily: 'monospace', fontWeight: 700, color: C.primary }}>{cls.max.toFixed(2)}</td>
                <td style={{ ...S.td, fontWeight: 600 }}>{cls.label}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default GradingScale;