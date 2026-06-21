import React, { useState, useEffect } from 'react';
import { useAuth, API_URL } from '../../context/AuthContext';
import { 
  Users, 
  GraduationCap, 
  Calendar, 
  Award, 
  Sparkles, 
  AlertCircle, 
  CheckCircle,
  TrendingUp
} from 'lucide-react';

const ParentDashboard = () => {
  const { user } = useAuth();
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  
  // Child statistics states
  const [attendance, setAttendance] = useState({ summary: { percentage: 100, present: 0, absent: 0, late: 0 }, records: [] });
  const [grades, setGrades] = useState([]);

  // AI insights report
  const [aiReport, setAiReport] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchChildren = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_URL}/student/parent/children`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setChildren(data);
        if (data.length > 0) {
          handleChildSelect(data[0]);
        }
      }
    } catch (err) { console.error('Parent children fetch error', err); }
  };

  useEffect(() => {
    fetchChildren();
  }, []);

  const handleChildSelect = async (child) => {
    setSelectedChild(child);
    setAiReport(null);
    setError('');

    const token = localStorage.getItem('token');
    try {
      // Fetch attendance
      const aRes = await fetch(`${API_URL}/student/parent/children/${child._id}/attendance`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (aRes.ok) setAttendance(await aRes.json());

      // Fetch grades
      const gRes = await fetch(`${API_URL}/student/parent/children/${child._id}/grades`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (gRes.ok) setGrades(await gRes.json());
    } catch (err) {
      console.error('Child stats load error', err);
    }
  };

  const handleGenerateAIReport = async () => {
    if (!selectedChild) return;
    setAiLoading(true);
    setAiReport(null);
    setError('');

    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_URL}/ai/insights/${selectedChild._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'AI analysis error');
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
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Parent Dashboard</h1>
        <p className="text-slate-400 mt-1">
          Logged in as <span className="text-brand-400 font-semibold">{user.name}</span> • Family academic advisor and monitor desk.
        </p>
      </div>

      {/* Linked Children Selection */}
      <div className="space-y-3">
        <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">Monitor Children Profile</span>
        <div className="flex flex-wrap gap-2">
          {children.map(child => (
            <button
              key={child._id}
              onClick={() => handleChildSelect(child)}
              className={`px-4 py-3 rounded-2xl border transition-all text-sm font-semibold flex items-center gap-2 ${
                selectedChild?._id === child._id
                  ? 'bg-brand-600 border-brand-500 text-white shadow-lg shadow-brand-500/20'
                  : 'bg-slate-900 border-slate-850 hover:bg-slate-900/80 text-slate-400'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>{child.name} ({child.studentId})</span>
            </button>
          ))}
          {children.length === 0 && (
            <div className="p-4 bg-slate-900/50 rounded-2xl text-slate-400 text-sm">
              No students are currently linked to your parent account. Contact administration.
            </div>
          )}
        </div>
      </div>

      {selectedChild && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Attendance and Grades Monitor */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Quick Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="block text-xs text-slate-550 font-bold uppercase tracking-wider">Attendance Percentage</span>
                  <span className="text-2xl font-bold text-white mt-1 block">{attendance.summary.percentage}%</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-brand-600/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
                  <Calendar className="w-5 h-5" />
                </div>
              </div>

              <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="block text-xs text-slate-550 font-bold uppercase tracking-wider">Academic Grade Reports</span>
                  <span className="text-2xl font-bold text-white mt-1 block">{grades.length} logged</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-600/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Award className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Grades Board */}
            <div className="glass-panel p-6 rounded-3xl space-y-4">
              <h3 className="text-lg font-bold text-white">Course Assessment Transcript</h3>
              <div className="space-y-3">
                {grades.map(g => (
                  <div key={g._id} className="p-4 bg-slate-900/40 border border-slate-850 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-550">
                        {g.classId ? g.classId.name : 'Course'} ({g.classId?.code})
                      </span>
                      <h4 className="text-base font-bold text-white mt-0.5">{g.examName}</h4>
                      {g.feedback && (
                        <p className="text-xs text-slate-400 italic mt-1 bg-slate-950/40 p-2 rounded-lg border border-slate-900">
                          Teacher Comments: " {g.feedback} "
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right">
                        <span className="block text-xl font-extrabold text-white">
                          {g.marksObtained} <span className="text-xs font-medium text-slate-555">/ {g.maxMarks}</span>
                        </span>
                        <span className="block text-[10px] text-slate-550 font-bold uppercase mt-0.5">Score</span>
                      </div>
                      {g.grade && (
                        <div className="w-11 h-11 bg-brand-600/10 border border-brand-500/20 text-brand-400 rounded-xl flex items-center justify-center font-bold text-base">
                          {g.grade}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {grades.length === 0 && (
                  <div className="p-6 text-center text-slate-500 text-sm">
                    No academic exam records found for this student.
                  </div>
                )}
              </div>
            </div>

            {/* Attendance detailed list */}
            <div className="glass-panel p-6 rounded-3xl space-y-4">
              <h3 className="text-lg font-bold text-white">Attendance Entry Logs</h3>
              <div className="overflow-x-auto max-h-[300px]">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-2">Class</th>
                      <th className="py-2">Date</th>
                      <th className="py-2">Status</th>
                      <th className="py-2">Teacher Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 text-slate-300">
                    {attendance.records.map(rec => (
                      <tr key={rec._id} className="hover:bg-slate-900/10">
                        <td className="py-3">
                          <span className="font-semibold text-white block">{rec.classId?.name}</span>
                          <span className="text-[10px] text-slate-500 font-bold uppercase">{rec.classId?.code}</span>
                        </td>
                        <td className="py-3 text-slate-450">{new Date(rec.date).toLocaleDateString()}</td>
                        <td className="py-3">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            rec.status === 'present' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            rec.status === 'late' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                            'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}>
                            {rec.status}
                          </span>
                        </td>
                        <td className="py-3 text-slate-400 text-xs italic">{rec.remarks || 'None'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* AI Student Evaluation Report */}
          <div className="glass-panel p-6 rounded-3xl space-y-6 self-start">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <h3 className="text-lg font-bold text-white">AI Academic Advisory Insights</h3>
            </div>

            <div className="space-y-4 text-sm">
              <p className="text-xs text-slate-400 leading-relaxed">
                Generate an immediate AI report analyzing test grades and class presence for <span className="text-white font-semibold">{selectedChild.name}</span>.
              </p>
              
              <button
                onClick={handleGenerateAIReport}
                disabled={aiLoading}
                className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-purple-500/20 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>{aiLoading ? 'Synthesizing insights...' : 'Generate Academic Report'}</span>
              </button>

              {error && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {aiReport && (
                <div className="p-4 bg-slate-900/40 border border-slate-850 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400">Risk Assessment:</span>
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
                    <ul className="text-xs text-slate-450 list-disc list-inside space-y-1">
                      {aiReport.insights.map((ins, index) => (
                        <li key={index}>{ins}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <span className="block text-xs font-semibold text-slate-300">Suggested Steps:</span>
                    <ul className="text-xs text-emerald-450/90 list-disc list-inside space-y-1">
                      {aiReport.recommendations.map((rec, index) => (
                        <li key={index}>{rec}</li>
                      ))}
                    </ul>
                  </div>

                  <span className="block text-[9px] text-slate-600 text-right font-medium italic">
                    AI engine: {aiReport.generatedBy}
                  </span>
                </div>
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default ParentDashboard;
