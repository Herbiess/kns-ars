import { supabase } from './supabase';

// ── STUDENTS ────────────────────────────────────────────────────────────────

export async function getStudents() {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .order('surname', { ascending: true });
  if (error) { console.error('getStudents error:', error); return []; }
  return data.map(s => ({
    firstName: s.first_name,
    middleName: s.middle_name || '',
    surname: s.surname,
    studentId: s.student_id,
    year: s.year,
    dateOfAdmission: s.date_of_admission,
    photo: s.photo,
    status: s.status,
    dismissalReason: s.dismissal_reason,
    graduationYear: s.graduation_year,
    marks: s.marks || {},
    retakes: s.retakes || {},
    originalMarks: s.original_marks || {},
    retakeMarks: s.retake_marks || {},
    assessment: s.assessment || {},
  }));
}

export async function saveStudent(student) {
  const { error } = await supabase
    .from('students')
    .upsert({
      student_id: student.studentId,
      first_name: student.firstName,
      middle_name: student.middleName || '',
      surname: student.surname,
      year: student.year,
      date_of_admission: student.dateOfAdmission,
      photo: student.photo || null,
      status: student.status || 'active',
      dismissal_reason: student.dismissalReason || null,
      graduation_year: student.graduationYear || null,
      marks: student.marks || {},
      retakes: student.retakes || {},
      original_marks: student.originalMarks || {},
      retake_marks: student.retakeMarks || {},
      assessment: student.assessment || {},
    }, { onConflict: 'student_id' });
  if (error) console.error('saveStudent error:', error);
}

export async function deleteStudent(studentId) {
  const { error } = await supabase
    .from('students')
    .delete()
    .eq('student_id', studentId);
  if (error) console.error('deleteStudent error:', error);
}

// ── COURSE UNITS ─────────────────────────────────────────────────────────────

export async function getCourseUnits() {
  const { data, error } = await supabase
    .from('course_units')
    .select('*')
    .order('code', { ascending: true });
  if (error) { console.error('getCourseUnits error:', error); return {}; }
  const grouped = {};
  data.forEach(u => {
    if (!grouped[u.semester_key]) grouped[u.semester_key] = [];
    grouped[u.semester_key].push({ code: u.code, name: u.name });
  });
  return grouped;
}

export async function saveCourseUnit(semesterKey, unit) {
  const { error } = await supabase
    .from('course_units')
    .upsert({ semester_key: semesterKey, code: unit.code, name: unit.name },
      { onConflict: 'semester_key,code' });
  if (error) console.error('saveCourseUnit error:', error);
}

export async function deleteCourseUnit(semesterKey, code) {
  const { error } = await supabase
    .from('course_units')
    .delete()
    .eq('semester_key', semesterKey)
    .eq('code', code);
  if (error) console.error('deleteCourseUnit error:', error);
}

// ── GRADING SCALE ────────────────────────────────────────────────────────────

export async function getGradingScale() {
  const { data, error } = await supabase
    .from('grading_scale')
    .select('*')
    .order('min_mark', { ascending: false });
  if (error) { console.error('getGradingScale error:', error); return []; }
  return data.map(g => ({
    min: g.min_mark,
    max: g.max_mark,
    grade: g.grade,
    points: g.points,
    label: g.label,
    dbId: g.id,
  }));
}

export async function saveGradingScale(scale) {
  await supabase.from('grading_scale').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  const rows = scale.map(g => ({
    min_mark: g.min,
    max_mark: g.max,
    grade: g.grade,
    points: g.points,
    label: g.label,
  }));
  const { error } = await supabase.from('grading_scale').insert(rows);
  if (error) console.error('saveGradingScale error:', error);
}

// ── SETTINGS ─────────────────────────────────────────────────────────────────

export async function getSettings() {
  const { data, error } = await supabase
    .from('settings')
    .select('*');
  if (error) { console.error('getSettings error:', error); return {}; }
  const result = {};
  data.forEach(s => { result[s.key] = s.value; });
  return result.main || {};
}

export async function saveSettings(settings) {
  const { error } = await supabase
    .from('settings')
    .upsert({ key: 'main', value: settings, updated_at: new Date().toISOString() },
      { onConflict: 'key' });
  if (error) console.error('saveSettings error:', error);
}