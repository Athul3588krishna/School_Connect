import React, { useState, useEffect } from 'react';
import { useAuth, API_URL } from '../../context/AuthContext';
import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  Calendar, 
  Plus, 
  Trash2, 
  AlertCircle, 
  CheckCircle,
  FileSpreadsheet
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ students: 0, faculty: 0, parents: 0, classes: 0, averageAttendance: 100 });
  const [users, setUsers] = useState([]);
  const [classes, setClasses] = useState([]);
  
  // Status states
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Form states - User Creation
  const [userForm, setUserForm] = useState({
    name: '', email: '', password: 'password123', role: 'student',
    studentId: '', gradeLevel: 'Grade 12', parentEmail: '',
    department: '', facultyId: '', childEmails: ''
  });

  // Form states - Class Creation
  const [classForm, setClassForm] = useState({
    name: '', code: '', facultyEmail: '', schedule: '', room: '', syllabus: ''
  });

  // Form states - Enrollment
  const [enrollForm, setEnrollForm] = useState({
    classId: '', studentEmails: ''
  });

  const fetchStats = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_URL}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setStats(await res.json());
    } catch (err) { console.error('Stats fetch err', err); }
  };

  const fetchUsers = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setUsers(await res.json());
    } catch (err) { console.error('Users fetch err', err); }
  };

  const fetchClasses = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_URL}/admin/classes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setClasses(await res.json());
    } catch (err) { console.error('Classes fetch err', err); }
  };

  useEffect(() => {
    fetchStats();
    fetchUsers();
    fetchClasses();
  }, []);

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess('');
    setError('');

    const token = localStorage.getItem('token');
    try {
      const payload = { ...userForm };
      if (payload.role === 'parent' && payload.childEmails) {
        payload.childEmails = payload.childEmails.split(',').map(e => e.trim());
      }
      
      const res = await fetch(`${API_URL}/admin/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create user');

      setSuccess(`User "${data.name}" created successfully.`);
      setUserForm({
        name: '', email: '', password: 'password123', role: 'student',
        studentId: '', gradeLevel: 'Grade 12', parentEmail: '',
        department: '', facultyId: '', childEmails: ''
      });
      fetchUsers();
      fetchStats();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClassSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess('');
    setError('');

    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_URL}/admin/classes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(classForm)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create class');

      setSuccess(`Class "${data.name}" created successfully.`);
      setClassForm({ name: '', code: '', facultyEmail: '', schedule: '', room: '', syllabus: '' });
      fetchClasses();
      fetchStats();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEnrollSubmit = async (e) => {
    e.preventDefault();
    if (!enrollForm.classId || !enrollForm.studentEmails) {
      setError('Please select a class and provide student emails.');
      return;
    }
    setLoading(true);
    setSuccess('');
    setError('');

    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_URL}/admin/classes/${enrollForm.classId}/enroll`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          studentEmails: enrollForm.studentEmails.split(',').map(e => e.trim())
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to enroll students');

      setSuccess(data.message || 'Students enrolled successfully.');
      setEnrollForm({ classId: '', studentEmails: '' });
      fetchClasses();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This will remove related database links.')) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_URL}/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setSuccess('User deleted successfully.');
        fetchUsers();
        fetchStats();
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to delete user.');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Admin Operations</h1>
        <p className="text-slate-400 mt-1">Configure classes, assign instructors, manage users and view statistics.</p>
      </div>

      {/* Feedback Messages */}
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

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Students', value: stats.students, icon: GraduationCap, color: 'from-amber-500 to-orange-500' },
          { label: 'Faculty', value: stats.faculty, icon: Users, color: 'from-emerald-500 to-teal-500' },
          { label: 'Parents', value: stats.parents, icon: Users, color: 'from-rose-500 to-pink-500' },
          { label: 'Active Classes', value: stats.classes, icon: BookOpen, color: 'from-indigo-500 to-blue-500' },
          { label: 'Attendance', value: `${stats.averageAttendance}%`, icon: FileSpreadsheet, color: 'from-purple-500 to-violet-500' },
        ].map((item, i) => {
          const Icon = item.icon;
          return (
            <div key={i} className="glass-panel p-5 rounded-2xl flex items-center gap-4 relative overflow-hidden">
              <div className={`p-3 bg-gradient-to-br ${item.color} bg-opacity-20 rounded-xl`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">{item.label}</span>
                <span className="text-xl font-bold text-white mt-1 block">{item.value}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Management Forms Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* User Creation Panel */}
        <div className="glass-panel p-6 rounded-3xl space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
            <Plus className="w-5 h-5 text-brand-500" />
            <h3 className="text-lg font-bold text-white">Create New Account</h3>
          </div>
          <form onSubmit={handleUserSubmit} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs text-slate-400 font-semibold mb-1">Full Name</label>
              <input
                type="text" required
                value={userForm.name}
                onChange={e => setUserForm({ ...userForm, name: e.target.value })}
                placeholder="Jane Doe"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 font-semibold mb-1">Email</label>
                <input
                  type="email" required
                  value={userForm.email}
                  onChange={e => setUserForm({ ...userForm, email: e.target.value })}
                  placeholder="jane@campus.com"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-semibold mb-1">Role</label>
                <select
                  value={userForm.role}
                  onChange={e => setUserForm({ ...userForm, role: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
                >
                  <option value="student">Student</option>
                  <option value="faculty">Faculty</option>
                  <option value="parent">Parent</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            {/* Custom Student Fields */}
            {userForm.role === 'student' && (
              <div className="space-y-3 p-3 bg-slate-900/40 rounded-xl border border-slate-850">
                <div>
                  <label className="block text-xs text-slate-400 font-semibold mb-1">Student ID (Optional)</label>
                  <input
                    type="text"
                    value={userForm.studentId}
                    onChange={e => setUserForm({ ...userForm, studentId: e.target.value })}
                    placeholder="STU2001"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 font-semibold mb-1">Grade Level</label>
                  <input
                    type="text"
                    value={userForm.gradeLevel}
                    onChange={e => setUserForm({ ...userForm, gradeLevel: e.target.value })}
                    placeholder="Grade 12"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 font-semibold mb-1">Parent Email (Optional)</label>
                  <input
                    type="email"
                    value={userForm.parentEmail}
                    onChange={e => setUserForm({ ...userForm, parentEmail: e.target.value })}
                    placeholder="parent@campus.com"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
                  />
                </div>
              </div>
            )}

            {/* Custom Faculty Fields */}
            {userForm.role === 'faculty' && (
              <div className="space-y-3 p-3 bg-slate-900/40 rounded-xl border border-slate-850">
                <div>
                  <label className="block text-xs text-slate-400 font-semibold mb-1">Faculty ID</label>
                  <input
                    type="text"
                    value={userForm.facultyId}
                    onChange={e => setUserForm({ ...userForm, facultyId: e.target.value })}
                    placeholder="FAC1005"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 font-semibold mb-1">Department</label>
                  <input
                    type="text"
                    value={userForm.department}
                    onChange={e => setUserForm({ ...userForm, department: e.target.value })}
                    placeholder="Computer Science"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
                  />
                </div>
              </div>
            )}

            {/* Custom Parent Fields */}
            {userForm.role === 'parent' && (
              <div className="space-y-3 p-3 bg-slate-900/40 rounded-xl border border-slate-850">
                <div>
                  <label className="block text-xs text-slate-400 font-semibold mb-1">Linked Child Emails (comma separated)</label>
                  <input
                    type="text"
                    value={userForm.childEmails}
                    onChange={e => setUserForm({ ...userForm, childEmails: e.target.value })}
                    placeholder="child1@campus.com, child2@campus.com"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
                  />
                </div>
              </div>
            )}

            <button
              type="submit" disabled={loading}
              className="w-full py-2 bg-brand-600 hover:bg-brand-500 text-white font-medium rounded-lg transition-all disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Register User'}
            </button>
          </form>
        </div>

        {/* Class Creation Panel */}
        <div className="glass-panel p-6 rounded-3xl space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
            <BookOpen className="w-5 h-5 text-emerald-500" />
            <h3 className="text-lg font-bold text-white">Configure New Class</h3>
          </div>
          <form onSubmit={handleClassSubmit} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs text-slate-400 font-semibold mb-1">Class Name</label>
              <input
                type="text" required
                value={classForm.name}
                onChange={e => setClassForm({ ...classForm, name: e.target.value })}
                placeholder="Database Systems"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 font-semibold mb-1">Code</label>
                <input
                  type="text" required
                  value={classForm.code}
                  onChange={e => setClassForm({ ...classForm, code: e.target.value })}
                  placeholder="CS302"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-semibold mb-1">Room</label>
                <input
                  type="text"
                  value={classForm.room}
                  onChange={e => setClassForm({ ...classForm, room: e.target.value })}
                  placeholder="Room 305"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 font-semibold mb-1">Faculty Instructor Email</label>
              <input
                type="email" required
                value={classForm.facultyEmail}
                onChange={e => setClassForm({ ...classForm, facultyEmail: e.target.value })}
                placeholder="faculty.cs@campus.com"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 font-semibold mb-1">Schedule</label>
              <input
                type="text" required
                value={classForm.schedule}
                onChange={e => setClassForm({ ...classForm, schedule: e.target.value })}
                placeholder="Mon/Wed 2:00 PM - 3:30 PM"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 font-semibold mb-1">Syllabus / Details</label>
              <textarea
                value={classForm.syllabus}
                onChange={e => setClassForm({ ...classForm, syllabus: e.target.value })}
                placeholder="Brief course objectives..."
                className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none h-16 resize-none"
              />
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg transition-all disabled:opacity-50"
            >
              {loading ? 'Configuring...' : 'Create Class'}
            </button>
          </form>
        </div>

        {/* Student Class Enrollment Panel */}
        <div className="glass-panel p-6 rounded-3xl space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
            <Calendar className="w-5 h-5 text-amber-500" />
            <h3 className="text-lg font-bold text-white">Enroll Students in Class</h3>
          </div>
          <form onSubmit={handleEnrollSubmit} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs text-slate-400 font-semibold mb-1">Target Class</label>
              <select
                value={enrollForm.classId}
                onChange={e => setEnrollForm({ ...enrollForm, classId: e.target.value })}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none"
              >
                <option value="">Select a Class</option>
                {classes.map(c => (
                  <option key={c._id} value={c._id}>{c.name} ({c.code})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 font-semibold mb-1">Student Emails (comma separated)</label>
              <textarea
                value={enrollForm.studentEmails}
                onChange={e => setEnrollForm({ ...enrollForm, studentEmails: e.target.value })}
                placeholder="student.john@campus.com, student.jane@campus.com"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-850 focus:border-brand-500 rounded-lg text-white outline-none h-24 resize-none"
              />
              <span className="block text-[10px] text-slate-500 mt-1">Students must already possess registered accounts.</span>
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full py-2 bg-amber-600 hover:bg-amber-500 text-white font-medium rounded-lg transition-all disabled:opacity-50"
            >
              {loading ? 'Enrolling...' : 'Confirm Enrollment'}
            </button>
          </form>
        </div>

      </div>

      {/* Users and Classes Lists */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        
        {/* Active Accounts Table */}
        <div className="glass-panel p-6 rounded-3xl space-y-4">
          <h3 className="text-lg font-bold text-white">Active Accounts ({users.length})</h3>
          <div className="overflow-x-auto max-h-[350px]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-2.5">Name</th>
                  <th className="py-2.5">Email</th>
                  <th className="py-2.5">Role</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 text-sm text-slate-300">
                {users.map(u => (
                  <tr key={u._id} className="hover:bg-slate-900/20">
                    <td className="py-3 font-medium text-white">{u.name}</td>
                    <td className="py-3">{u.email}</td>
                    <td className="py-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        u.role === 'admin' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                        u.role === 'faculty' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        u.role === 'student' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      {u.email !== 'admin@campus.com' && (
                        <button
                          onClick={() => handleDeleteUser(u._id)}
                          className="p-1 hover:text-rose-400 text-slate-500 rounded transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Classes Scheduled Table */}
        <div className="glass-panel p-6 rounded-3xl space-y-4">
          <h3 className="text-lg font-bold text-white">Campus Courses Scheduled ({classes.length})</h3>
          <div className="overflow-x-auto max-h-[350px]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-2.5">Class</th>
                  <th className="py-2.5">Instructor</th>
                  <th className="py-2.5">Schedule</th>
                  <th className="py-2.5 text-right">Students</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 text-sm text-slate-300">
                {classes.map(c => (
                  <tr key={c._id} className="hover:bg-slate-900/20">
                    <td className="py-3">
                      <span className="block font-medium text-white">{c.name}</span>
                      <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">{c.code} • {c.room}</span>
                    </td>
                    <td className="py-3 text-slate-300">{c.faculty ? c.faculty.name : 'Unassigned'}</td>
                    <td className="py-3 text-xs text-slate-400">{c.schedule}</td>
                    <td className="py-3 text-right font-semibold text-brand-400">{c.students ? c.students.length : 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
