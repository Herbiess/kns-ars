import { useState } from 'react';
import { C, S } from '../App';
import { saveSettings } from '../db';
function Settings({ settings, setSettings }) {
  const [form, setForm] = useState({
    maxRetakesSemester: settings.maxRetakesSemester || '',
    maxRetakesYear: settings.maxRetakesYear || '',
    maxRetakesOverall: settings.maxRetakesOverall || '',
  });
  const [saved, setSaved] = useState(false);

  const addWorkingDays = (startDate, days) => {
    const date = new Date(startDate);
    let added = 0;
    while (added < days) {
      date.setDate(date.getDate() + 1);
      const day = date.getDay();
      if (day !== 0 && day !== 6) added++;
    }
    return date;
  };

  const handleSave = () => {
    if (!form.maxRetakesSemester || !form.maxRetakesYear || !form.maxRetakesOverall) return alert('Please fill all retake limits.');
    const updated = { ...settings, maxRetakesSemester: Number(form.maxRetakesSemester), maxRetakesYear: Number(form.maxRetakesYear), maxRetakesOverall: Number(form.maxRetakesOverall) };
    setSettings(updated);
    saveSettings(updated);
    setSaved(true);
  };

  const handleRelease = (year, semester, type) => {
    const now = new Date();
    const days = type === 'final' ? 5 : 7;
    const closeDate = addWorkingDays(now, days);
    const key = `${year}-${semester}`;
    const releaseKey = type === 'final' ? `final_${key}` : `release_${key}`;
   const updated = { ...settings, releases: { ...settings.releases, [releaseKey]: { releasedAt: now.toISOString(), closesAt: closeDate.toISOString(), open: true, type } } };
    setSettings(updated);
    saveSettings(updated);
    alert(`Results released. Closes on ${closeDate.toDateString()}.`);
  };

  const handleClose = (releaseKey) => {
    if (window.confirm('Close this result window?')) {
      const updated = { ...settings, releases: { ...settings.releases, [releaseKey]: { ...settings.releases?.[releaseKey], open: false } } };
      setSettings(updated);
      saveSettings(updated);
    }
  };

  const handleReopen = (releaseKey) => {
    const now = new Date();
    const days = releaseKey.startsWith('final') ? 5 : 7;
    const closeDate = addWorkingDays(now, days);
    const updated = { ...settings, releases: { ...settings.releases, [releaseKey]: { ...settings.releases?.[releaseKey], open: true, releasedAt: now.toISOString(), closesAt: closeDate.toISOString() } } };
    setSettings(updated);
    saveSettings(updated);
    alert(`Reopened. Closes on ${closeDate.toDateString()}.`);
  };

  const handleReleaseGradList = (year) => {
    const now = new Date();
    const closeDate = addWorkingDays(now, 5);
    const updated = { ...settings, graduationLists: { ...settings.graduationLists, [year]: { releasedAt: now.toISOString(), closesAt: closeDate.toISOString(), open: true } } };
    setSettings(updated);
    saveSettings(updated);
    alert(`Graduation list released. Closes on ${closeDate.toDateString()}.`);
  };

  const isExpired = (r) => r && new Date() > new Date(r.closesAt);
  const releases = settings.releases || {};
  const graduationLists = settings.graduationLists || {};

  const StatusBadge = ({ r }) => {
    if (!r) return null;
    const expired = isExpired(r);
    const closed = !r.open;
    if (expired || closed) return <span style={{ background: C.dangerBg, color: C.danger, border: `1px solid ${C.dangerBorder}`, borderRadius: 4, padding: '2px 10px', fontSize: 11, fontWeight: 700 }}>{expired ? 'EXPIRED' : 'CLOSED'}</span>;
    return <span style={{ background: C.successBg, color: C.success, border: `1px solid ${C.successBorder}`, borderRadius: 4, padding: '2px 10px', fontSize: 11, fontWeight: 700 }}>OPEN</span>;
  };

  return (
    <div style={{ maxWidth: 860 }}>
      <div style={{ fontSize: 22, fontWeight: 700, color: C.text, marginBottom: 24 }}>Settings</div>

      {/* Retake Limits */}
      <div style={{ ...S.card, padding: '24px', marginBottom: 20, borderLeft: `4px solid ${C.primary}` }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: C.text, marginBottom: 4 }}>Retake Limits</div>
        <div style={{ fontSize: 13, color: C.textLight, marginBottom: 20 }}>Students exceeding these limits will be flagged for dismissal consideration.</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 20 }}>
          {[{ f: 'maxRetakesSemester', l: 'Max per Semester' }, { f: 'maxRetakesYear', l: 'Max per Year' }, { f: 'maxRetakesOverall', l: 'Max Overall' }].map(({ f, l }) => (
            <div key={f}>
              <label style={S.label}>{l}</label>
              <input style={S.input} type="number" min="1" value={form[f]} onChange={e => { setForm(p => ({ ...p, [f]: e.target.value })); setSaved(false); }} placeholder="e.g. 3" />
            </div>
          ))}
        </div>
        {saved && <div style={{ background: C.successBg, border: `1px solid ${C.successBorder}`, borderRadius: 4, padding: '10px 14px', color: C.success, fontSize: 13, marginBottom: 14 }}>Settings saved.</div>}
        <button onClick={handleSave} style={S.btnPrimary}>Save Settings</button>
      </div>

      {/* Result Releases */}
      <div style={{ ...S.card, padding: '24px', marginBottom: 20 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: C.text, marginBottom: 4 }}>Result Releases</div>
        <div style={{ fontSize: 13, color: C.textLight, marginBottom: 20 }}>Preliminary: 7 working days. Final: 5 working days.</div>
        {['Year I', 'Year II', 'Year III'].map(year => (
          <div key={year} style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: C.primary, marginBottom: 12, paddingBottom: 8, borderBottom: `1px solid ${C.borderLight}` }}>{year}</div>
            {['Semester I', 'Semester II'].map(semester => {
              const k = `${year}-${semester}`, rk = `release_${k}`, fk = `final_${k}`;
              const rel = releases[rk], fin = releases[fk];
              return (
                <div key={semester} style={{ background: C.pageBg, border: `1px solid ${C.border}`, borderRadius: 4, padding: '14px 18px', marginBottom: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 12 }}>{semester}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    {[{ label: 'Preliminary Results', r: rel, rk, type: 'preliminary' }, { label: 'Final Results', r: fin, rk: fk, type: 'final' }].map(({ label, r, rk: releaseKey, type }) => (
                      <div key={label} style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 4, padding: '14px' }}>
                        <div style={{ fontSize: 11, color: C.textLight, letterSpacing: 1, textTransform: 'uppercase', fontWeight: 600, marginBottom: 10 }}>{label}</div>
                        {r ? (
                          <div>
                            <div style={{ marginBottom: 8 }}><StatusBadge r={r} /></div>
                            <div style={{ fontSize: 11, color: C.textLight, marginBottom: 10 }}>Closes: {new Date(r.closesAt).toDateString()}</div>
                            <div style={{ display: 'flex', gap: 8 }}>
                              {(!r.open || isExpired(r)) && <button onClick={() => handleReopen(releaseKey)} style={S.btnSuccess}>Reopen</button>}
                              {r.open && !isExpired(r) && <button onClick={() => handleClose(releaseKey)} style={S.btnDanger}>Close</button>}
                            </div>
                          </div>
                        ) : (
                          <button onClick={() => handleRelease(year, semester, type)} style={type === 'final' ? { ...S.btnPrimary, background: '#4f46e5', padding: '8px 16px', fontSize: 13 } : { ...S.btnPrimary, padding: '8px 16px', fontSize: 13 }}>
                            Release {type === 'final' ? 'Final' : 'Results'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Graduation Lists */}
      <div style={{ ...S.card, padding: '24px' }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: C.text, marginBottom: 4 }}>Graduation Lists</div>
        <div style={{ fontSize: 13, color: C.textLight, marginBottom: 20 }}>Release graduation lists for Year III students. Available for 5 working days.</div>
        {['2023/2024', '2024/2025', '2025/2026'].map(year => {
          const gl = graduationLists[year];
          const expired = isExpired(gl);
          return (
            <div key={year} style={{ background: C.pageBg, border: `1px solid ${C.border}`, borderRadius: 4, padding: '14px 18px', marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>Class of {year}</div>
                {gl && <div style={{ fontSize: 12, color: C.textLight, marginTop: 4 }}>Closes: {new Date(gl.closesAt).toDateString()}</div>}
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                {gl && <StatusBadge r={gl} />}
                {!gl
                  ? <button onClick={() => handleReleaseGradList(year)} style={{ ...S.btnPrimary, padding: '8px 18px', fontSize: 13 }}>Release List</button>
                  : (gl.open && !expired)
                    ? <button onClick={() => { if (window.confirm('Close?')) setSettings(prev => ({ ...prev, graduationLists: { ...prev.graduationLists, [year]: { ...gl, open: false } } })); }} style={{ ...S.btnDanger, padding: '8px 18px', fontSize: 13 }}>Close</button>
                    : <button onClick={() => handleReleaseGradList(year)} style={{ ...S.btnSuccess, padding: '8px 18px', fontSize: 13 }}>Reopen</button>
                }
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Settings;