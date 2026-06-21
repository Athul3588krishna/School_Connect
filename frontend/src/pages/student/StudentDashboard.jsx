import React, { useState, useEffect, useRef } from 'react';
import { useAuth, API_URL } from '../../context/AuthContext';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { 
  GraduationCap, 
  BookOpen, 
  Calendar, 
  Sparkles, 
  Award, 
  FileCheck, 
  Send,
  MessageSquare,
  AlertCircle
} from 'lucide-react';

const StudentDashboard = () => {
  const { user } = useAuth();
  
  // Dashboard records states
  const [classes, setClasses] = useState([]);
  const [attendance, setAttendance] = useState({ summary: { total: 0, present: 0, late: 0, absent: 0, percentage: 100 }, records: [] });
  const [grades, setGrades] = useState([]);

  // AI Chat advisor states
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', content: `Hello ${user.name}! I am your AI Academic Advisor. I analyze your grades and attendance history to provide study blueprints. Ask me anything!` }
  ]);
  const [messageText, setMessageText] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    try {
      // Fetch enrolled courses
      const cRes = await fetch(`${API_URL}/student/classes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (cRes.ok) setClasses(await cRes.json());

      // Fetch attendance
      const aRes = await fetch(`${API_URL}/student/attendance`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (aRes.ok) setAttendance(await aRes.json());

      // Fetch grades
      const gRes = await fetch(`${API_URL}/student/grades`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (gRes.ok) setGrades(await gRes.json());
    } catch (err) { console.error('Student data fetch error', err); }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    const userMessage = messageText.trim();
    setMessageText('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setChatLoading(true);

    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_URL}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ message: userMessage })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Chat error');

      setChatMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'assistant', content: `Oops, my reasoning modules encountered an error: ${err.message}. Please try again.` }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Format Recharts academic data
  // Sort grades by date or examName
  const chartData = grades.map(g => ({
    name: g.examName,
    Score: Math.round((g.marksObtained / g.maxMarks) * 100),
    Class: g.classId ? g.classId.code : 'Class'
  })).reverse();

  // Compute stats
  const averageGrade = grades.length > 0
    ? Math.round(grades.reduce((acc, curr) => acc + (curr.marksObtained / curr.maxMarks) * 100, 0) / grades.length)
    : null;

  return (
    <div className="space-y-8">
      {/* Student Profile Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Student Dashboard</h1>
          <p className="text-slate-400 mt-1">
            Registered as <span className="text-brand-400 font-semibold">{user.name}</span> • ID: {user.studentId} • {user.gradeLevel}
          </p>
        </div>
      </div>

      {/* Mini Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Attendance widget */}
        <div className="glass-panel p-6 rounded-3xl flex items-center justify-between">
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Attendance Rate</span>
            <span className="text-3xl font-bold text-white block">{attendance.summary.percentage}%</span>
            <span className="text-xs text-slate-400">{attendance.summary.present} present / {attendance.summary.absent} absent</span>
          </div>
          <div className="p-4 bg-brand-600/10 border border-brand-500/20 rounded-2xl">
            <Calendar className="w-6 h-6 text-brand-500" />
          </div>
        </div>

        {/* Grades average */}
        <div className="glass-panel p-6 rounded-3xl flex items-center justify-between">
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Average Test Score</span>
            <span className="text-3xl font-bold text-white block">
              {averageGrade !== null ? `${averageGrade}%` : 'N/A'}
            </span>
            <span className="text-xs text-slate-400">Calculated over {grades.length} exams</span>
          </div>
          <div className="p-4 bg-emerald-600/10 border border-emerald-500/20 rounded-2xl">
            <Award className="w-6 h-6 text-emerald-500" />
          </div>
        </div>

        {/* Total enrolled courses */}
        <div className="glass-panel p-6 rounded-3xl flex items-center justify-between">
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Courses Enrolled</span>
            <span className="text-3xl font-bold text-white block">{classes.length}</span>
            <span className="text-xs text-slate-400">Active study units</span>
          </div>
          <div className="p-4 bg-amber-600/10 border border-amber-500/20 rounded-2xl">
            <BookOpen className="w-6 h-6 text-amber-500" />
          </div>
        </div>

      </div>

      {/* Main Analysis Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Performance & Grades list */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Chart Panel */}
          {chartData.length > 0 && (
            <div className="glass-panel p-6 rounded-3xl space-y-4">
              <h3 className="text-lg font-bold text-white">Academic Score Trend (%)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} />
                    <YAxis stroke="#64748b" domain={[0, 100]} fontSize={12} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                      labelStyle={{ fontWeight: 'bold', color: '#fff' }}
                    />
                    <Line type="monotone" dataKey="Score" stroke="#6366f1" strokeWidth={3} dot={{ fill: '#6366f1', r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Enrolled Courses list */}
          <div className="glass-panel p-6 rounded-3xl space-y-4">
            <h3 className="text-lg font-bold text-white">Academic Course Schedule</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-2.5">Course Name</th>
                    <th className="py-2.5">Instructor</th>
                    <th className="py-2.5">Schedule</th>
                    <th className="py-2.5 text-right">Room</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 text-slate-300">
                  {classes.map(c => (
                    <tr key={c._id} className="hover:bg-slate-900/10">
                      <td className="py-3">
                        <span className="block font-semibold text-white">{c.name}</span>
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{c.code}</span>
                      </td>
                      <td className="py-3 text-slate-400">{c.faculty?.name || 'Staff'}</td>
                      <td className="py-3 text-xs text-slate-400">{c.schedule}</td>
                      <td className="py-3 text-right font-semibold text-brand-400">{c.room}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Grades Transcript */}
          <div className="glass-panel p-6 rounded-3xl space-y-4">
            <h3 className="text-lg font-bold text-white">Logged Academic Grades</h3>
            <div className="space-y-3">
              {grades.map(g => (
                <div key={g._id} className="p-4 bg-slate-900/40 border border-slate-850 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {g.classId ? g.classId.name : 'Class'} ({g.classId?.code})
                    </span>
                    <h4 className="text-base font-bold text-white mt-0.5">{g.examName}</h4>
                    {g.feedback && (
                      <p className="text-xs text-slate-400 italic mt-1 bg-slate-950/40 p-2 rounded-lg border border-slate-900">
                        " {g.feedback} "
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <span className="block text-xl font-extrabold text-white">
                        {g.marksObtained} <span className="text-xs font-medium text-slate-500">/ {g.maxMarks}</span>
                      </span>
                      <span className="block text-[10px] text-slate-500 font-bold uppercase mt-0.5">Score Received</span>
                    </div>
                    {g.grade && (
                      <div className="w-12 h-12 bg-brand-600/10 border border-brand-500/20 text-brand-400 rounded-xl flex items-center justify-center font-black text-lg">
                        {g.grade}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {grades.length === 0 && (
                <div className="p-6 text-center text-slate-500 text-sm">
                  No exam score reports have been entered for this term yet.
                </div>
              )}
            </div>
          </div>

        </div>

        {/* AI Counselor Chat column */}
        <div className="glass-panel rounded-3xl p-6 flex flex-col h-[650px] relative overflow-hidden">
          {/* AI Banner header */}
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4 shrink-0">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <div>
              <h3 className="text-lg font-bold text-white">AI Academic Advisor</h3>
              <span className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                <span>Active Counselor Module</span>
              </span>
            </div>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto my-4 pr-1 space-y-4 scroll-smooth text-sm">
            {chatMessages.map((msg, index) => (
              <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 border ${
                  msg.role === 'user'
                    ? 'bg-brand-600 border-brand-500 text-white rounded-tr-none'
                    : 'bg-slate-900/60 border-slate-850 text-slate-300 rounded-tl-none'
                }`}>
                  <p className="whitespace-pre-line leading-relaxed">{msg.content}</p>
                </div>
              </div>
            ))}
            
            {chatLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-900/60 border border-slate-850 rounded-2xl rounded-tl-none px-4 py-3 text-slate-400 flex items-center gap-2">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <span className="text-xs">Synthesizing blueprint...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Message input */}
          <form onSubmit={handleSendMessage} className="flex gap-2 border-t border-slate-800/60 pt-4 shrink-0">
            <input
              type="text"
              value={messageText}
              onChange={e => setMessageText(e.target.value)}
              placeholder="Ask for revision advice..."
              disabled={chatLoading}
              className="flex-1 px-3.5 py-2.5 bg-slate-900 border border-slate-850 focus:border-brand-500 text-white text-xs rounded-xl outline-none transition-all placeholder:text-slate-650"
            />
            <button
              type="submit"
              disabled={chatLoading || !messageText.trim()}
              className="p-2.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white rounded-xl transition-all flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default StudentDashboard;
