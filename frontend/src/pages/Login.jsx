import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Lock, Mail, AlertCircle, ArrowRight } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setError('');
      setLoading(true);
      const user = await login(email, password);
      
      // Redirect based on role
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'faculty') navigate('/faculty');
      else if (user.role === 'student') navigate('/student');
      else if (user.role === 'parent') navigate('/parent');
      else navigate('/');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = (roleEmail) => {
    setEmail(roleEmail);
    setPassword('password123');
    setError('');
  };

  const demoAccounts = [
    { label: 'Admin', email: 'admin@campus.com', color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' },
    { label: 'Faculty', email: 'faculty.math@campus.com', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
    { label: 'Student', email: 'student.john@campus.com', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
    { label: 'Parent', email: 'parent.smith@campus.com', color: 'bg-rose-500/20 text-rose-300 border-rose-500/30' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 relative overflow-hidden px-4">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px]" />

      <div className="w-full max-w-md z-10">
        {/* Brand header */}
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 bg-brand-600/20 border border-brand-500/30 rounded-2xl mb-3 animate-pulse">
            <GraduationCap className="w-10 h-10 text-brand-500" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400">
            School Connect
          </h1>
          <p className="text-slate-400 mt-1">Smart Campus ERP Ecosystem</p>
        </div>

        {/* Login Form card */}
        <div className="glass-panel p-8 rounded-3xl shadow-2xl relative">
          <h2 className="text-xl font-bold text-white mb-6">Portal Sign In</h2>

          {error && (
            <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-5 h-5 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@campus.com"
                  className="w-full pl-11 pr-4 py-3 bg-slate-900/50 border border-slate-800 focus:border-brand-500 text-white rounded-xl outline-none transition-all placeholder:text-slate-600 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-5 h-5 text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 bg-slate-900/50 border border-slate-800 focus:border-brand-500 text-white rounded-xl outline-none transition-all placeholder:text-slate-600 text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-brand-600 hover:bg-brand-500 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-all hover:shadow-lg hover:shadow-brand-500/20 disabled:opacity-50 text-sm"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Demo account quick login */}
          <div className="mt-8 border-t border-slate-800 pt-6">
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Quick Demo Access
            </span>
            <div className="grid grid-cols-2 gap-2">
              {demoAccounts.map((account) => (
                <button
                  key={account.label}
                  type="button"
                  onClick={() => handleDemoFill(account.email)}
                  className={`px-3 py-2 text-xs border font-medium rounded-xl transition-all hover:bg-opacity-30 flex justify-between items-center ${account.color}`}
                >
                  <span>{account.label}</span>
                  <span className="text-[10px] opacity-70">Demo</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-slate-500 mt-6">
          Authorized personnel only. Logs are active.
        </p>
      </div>
    </div>
  );
};

export default Login;
