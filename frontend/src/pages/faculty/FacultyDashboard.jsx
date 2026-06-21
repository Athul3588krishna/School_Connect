import React, { useState, useEffect } from 'react';
import { useAuth, API_URL } from '../../context/AuthContext';
import { 
  BookOpen, 
  Calendar, 
  CheckSquare, 
  Sparkles, 
  Award, 
  FileCheck, 
  User, 
  AlertCircle, 
  CheckCircle,
  HelpCircle
} from 'lucide-react';

const FacultyDashboard = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [students, setStudents] = useState([]);

  // Attendance management states
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceStatus, setAttendanceStatus] = useState({}); // { studentId: { status, remarks } }
  
  // Grade management states
  const [gradeForm, setGradeForm] = useState({
    studentId: '', examName: 'Midterm Exam', marksObtained: '', maxMarks: 100, grade: '', feedback: ''
  });

  // AI Insights states
  const [aiStudentId, setAiStudentId] = useState('');
  const [aiReport, setAiReport] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Status banners
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchClasses = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_URL}/faculty/classes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setClasses(data);
        if (data.length > 0) {
          handleClassSelect(data[0]);
        }
      }
    } catch (err) { console.error('Faculty classes fetch error', err); }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleClassSelect = (cls) => {
    setSelectedClass(cls);
    setStudents(cls.students || []);
    
    // Initialize default attendance values: present, blank remarks
    const initialStatus = {};
    if (cls.students) {
      cls.students.forEach(stu => {
        initialStatus[stu._id] = { status: 'present', remarks: '' };
      });
    }
    setAttendanceStatus(initialStatus);

    // Reset forms
    setGradeForm({
      studentId: cls.students && cls.students.length > 0 ? cls.students[0]._id : '',
      examName: 'Midterm Exam', marksObtained: '', maxMarks: 100, grade: '', feedback: ''
    });
    setAiStudentId(cls.students && cls.students.length > 0 ? cls.students[0]._id : '');
    setAiReport(null);
    setSuccess('');
    setError('');
  };

  const handleAttendanceChange = (studentId, statusVal, remarksVal) => {
    setAttendanceStatus(prev => ({
      ...prev,
      [studentId]: {
        status: statusVal !== undefined ? statusVal : prev[studentId].status,
        remarks: remarksVal !== undefined ? remarksVal : prev[studentId].remarks
      }
    }));
  };

  const handleAttendanceSubmit = async (e) => {
    e.preventDefault();
    if (!selectedClass) return;
    
    setLoading(true);
    setSuccess('');
    setError('');

    const token = localStorage.getItem('token');
    const attendanceData = Object.keys(attendanceStatus).map(stuId => ({
      studentId: stuId,
      status: attendanceStatus[stuId].status,
      remarks: attendanceStatus[stuId].remarks
    }));

    try {
      const res = await fetch(`${API_URL}/faculty/attendance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          classId: selectedClass._id,
          date: attendanceDate,
          attendanceData
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to record attendance');

      setSuccess('Class attendance recorded and sync\'d with database.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGradeSubmit = async (e) => {
    e.preventDefault();
    if (!selectedClass || !gradeForm.studentId) return;

    setLoading(true);
    setSuccess('');
    setError('');

    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_URL}/faculty/grades`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...gradeForm,
          classId: selectedClass._id
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to record grade');

      setSuccess('Student grade logged successfully.');
      setGradeForm(prev => ({
        ...prev,
        marksObtained: '',
        grade: '',
        feedback: ''
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAIReport = async () => {
    if (!aiStudentId) return;
    setAiLoading(true);
    setAiReport(null);
    setError('');

    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_URL}/ai/insights/${aiStudentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'AI engine error');
      setAiReport(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Faculty Dashboard</h1>
        <p className="text-slate-400 mt-1">
          Taught by <span className="text-brand-400 font-semibold">{user.name}</span> • {user.department} Department
        </p>
      </div>

      {/* Select Course Bar */}
      <div className="flex flex-wrap gap-2">
        {classes.map(c => (
          <button
            key={c._id}
            onClick={() => handleClassSelect(c)}
            className={`px-4 py-3 rounded-2xl border transition-all text-sm font-semibold flex items-center gap-2 ${
              selectedClass?._id === c._id
                ? 'bg-brand-600 border-brand-500 text-white shadow-lg shadow-brand-500/20'
                : 'bg-slate-900 border-slate-850 hover:bg-slate-900/80 text-slate-400'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>{c.name} ({c.code})</span>
          </button>
        ))}
        {classes.length === 0 && (
          <div className="p-4 bg-slate-900/50 rounded-2xl text-slate-400 text-sm">
            No courses are currently allocated to you. Contact the administration.
          </div>
        )}
      </div>

      {selectedClass && (
        <>
          {/* Status Messages */}
          {success && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm rounded-2xl flex items-center gap-3">
              <CheckCircle className="w-5 h-5 shrink-0" />
              <span>{success}</span>
            </div>
          )}
          {error && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm rounded-2xl flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Dynamic Grid split */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Attendance Logger Column */}
            <div className="lg:col-span-2 glass-panel p-6 rounded-3xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <CheckSquare className="w-5 h-5 text-brand-500" />
                  <h3 className="text-lg font-bold text-white">Daily Attendance Logger</h3>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={e => setAttendanceDate(e.target.value)}
                    className="bg-slate-900 border border-slate-800 text-xs text-white rounded-lg px-2 py-1 outline-none"
                  />
                </div>
              </div>

              <form onSubmit={handleAttendanceSubmit} className="space-y-4">
                <div className="overflow-x-auto max-h-[350px] pr-2">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <th className="py-2">Student</th>
                        <th className="py-2 text-center">Status</th>
                        <th className="py-2">Remarks / Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40 text-slate-300">
                      {students.map(stu => (
                        <tr key={stu._id} className="hover:bg-slate-900/10">
                          <td className="py-3 pr-2">
                            <span className="block font-medium text-white">{stu.name}</span>
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{stu.studentId} • {stu.gradeLevel}</span>
                          </td>
                          <td className="py-3 text-center">
                            <div className="inline-flex rounded-lg bg-slate-900 p-0.5 border border-slate-800 text-[11px] font-semibold">
                              {['present', 'late', 'absent'].map(statusType => (
                                <button
                                  key={statusType}
                                  type="button"
                                  onClick={() => handleAttendanceChange(stu._id, statusType, undefined)}
                                  className={`px-2.5 py-1 rounded-md capitalize transition-all ${
                                    attendanceStatus[stu._id]?.status === statusType
                                      ? statusType === 'present' ? 'bg-emerald-600 text-white' :
                                        statusType === 'late' ? 'bg-amber-600 text-white' :
                                        'bg-rose-600 text-white'
                                      : 'text-slate-500 hover:text-slate-300'
                                  }`}
                                >
                                  {statusType}
                                </button>
                              ))}
                            </div>
                          </td>
                          <td className="py-3 pl-2">
                            <input
                              type="text"
                              value={attendanceStatus[stu._id]?.remarks || ''}
                              onChange={e => handleAttendanceChange(stu._id, undefined, e.target.value)}
                              placeholder="Add reason if absent..."
                              className="w-full bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-xs text-white px-2.5 py-1.5 outline-none placeholder:text-slate-600"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <button
                  type="submit" disabled={loading}
                  className="w-full py-2.5 bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold rounded-xl transition-all shadow-lg hover:shadow-brand-500/20 disabled:opacity-50"
                >
                  {loading ? 'Submitting Log...' : 'Sync & Save Attendance'}
                </button>
              </form>
            </div>

            {/* Grading & AI Insights Column */}
            <div className="space-y-8">
              
              {/* Grading Portal */}
              <div className="glass-panel p-6 rounded-3xl space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                  <Award className="w-5 h-5 text-emerald-500" />
                  <h3 className="text-lg font-bold text-white">Student Grading Desk</h3>
                </div>

                <form onSubmit={handleGradeSubmit} className="space-y-4 text-sm">
                  <div>
                    <label className="block text-xs text-slate-400 font-semibold mb-1">Select Student</label>
                    <select
                      value={gradeForm.studentId}
                      onChange={e => setGradeForm({ ...gradeForm, studentId: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
                    >
                      {students.map(s => (
                        <option key={s._id} value={s._id}>{s.name} ({s.studentId})</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 font-semibold mb-1">Assessment Name</label>
                      <input
                        type="text" required
                        value={gradeForm.examName}
                        onChange={e => setGradeForm({ ...gradeForm, examName: e.target.value })}
                        placeholder="Midterm Exam"
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 font-semibold mb-1">Marks Obtained</label>
                      <input
                        type="number" required min="0" max={gradeForm.maxMarks}
                        value={gradeForm.marksObtained}
                        onChange={e => setGradeForm({ ...gradeForm, marksObtained: e.target.value })}
                        placeholder="85"
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 font-semibold mb-1">Total Marks</label>
                      <input
                        type="number" required min="1"
                        value={gradeForm.maxMarks}
                        onChange={e => setGradeForm({ ...gradeForm, maxMarks: parseInt(e.target.value) })}
                        placeholder="100"
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 font-semibold mb-1">Letter Grade (Optional)</label>
                      <input
                        type="text"
                        value={gradeForm.grade}
                        onChange={e => setGradeForm({ ...gradeForm, grade: e.target.value })}
                        placeholder="A"
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 font-semibold mb-1">Feedback Comments</label>
                    <textarea
                      value={gradeForm.feedback}
                      onChange={e => setGradeForm({ ...gradeForm, feedback: e.target.value })}
                      placeholder="Great job in proofing the mathematical solutions..."
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none h-16 resize-none"
                    />
                  </div>

                  <button
                    type="submit" disabled={loading}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition-all disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : 'Register Grade'}
                  </button>
                </form>
              </div>

              {/* AI performance analyzer */}
              <div className="glass-panel p-6 rounded-3xl space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                  <Sparkles className="w-5 h-5 text-purple-400" />
                  <h3 className="text-lg font-bold text-white">AI Academic Advisory Insights</h3>
                </div>

                <div className="space-y-4 text-sm">
                  <div>
                    <label className="block text-xs text-slate-400 font-semibold mb-1">Select Student</label>
                    <div className="flex gap-2">
                      <select
                        value={aiStudentId}
                        onChange={e => setAiStudentId(e.target.value)}
                        className="flex-1 px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
                      >
                        {students.map(s => (
                          <option key={s._id} value={s._id}>{s.name}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleGenerateAIReport}
                        disabled={aiLoading || !aiStudentId}
                        className="px-3 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-all disabled:opacity-50 flex items-center justify-center"
                      >
                        <Sparkles className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {aiLoading && (
                    <div className="flex flex-col items-center justify-center p-6 bg-slate-900/50 rounded-2xl border border-slate-850 gap-3">
                      <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs text-slate-400">AI analysis engine synthesizing reports...</span>
                    </div>
                  )}

                  {aiReport && (
                    <div className="p-4 bg-slate-900/40 border border-slate-850 rounded-2xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-400">Risk Level Evaluation:</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          aiReport.riskLevel === 'High' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                          aiReport.riskLevel === 'Medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                          'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {aiReport.riskLevel} Risk
                        </span>
                      </div>

                      <div className="space-y-2">
                        <span className="block text-xs font-semibold text-slate-300">Insights:</span>
                        <ul className="text-xs text-slate-400 list-disc list-inside space-y-1">
                          {aiReport.insights.map((ins, index) => (
                            <li key={index}>{ins}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-2">
                        <span className="block text-xs font-semibold text-slate-300">Recommended Steps:</span>
                        <ul className="text-xs text-emerald-400/90 list-disc list-inside space-y-1">
                          {aiReport.recommendations.map((rec, index) => (
                            <li key={index}>{rec}</li>
                          ))}
                        </ul>
                      </div>

                      <span className="block text-[9px] text-slate-600 text-right font-medium italic">
                        Powered by: {aiReport.generatedBy}
                      </span>
                    </div>
                  )}
                </div>
              </div>

            </div>

          </div>
        </>
      )}
    </div>
  );
};

export default FacultyDashboard;
