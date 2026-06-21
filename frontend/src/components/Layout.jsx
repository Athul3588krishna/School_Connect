import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  GraduationCap, 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  LogOut, 
  Menu, 
  X, 
  Sparkles, 
  ChevronRight,
  UserCheck
} from 'lucide-react';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(true);

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Generate sidebar links depending on role
  const getNavLinks = () => {
    switch (user.role) {
      case 'admin':
        return [
          { label: 'Admin Dashboard', path: '/admin', icon: LayoutDashboard },
          { label: 'Manage Users', path: '/admin/users', icon: Users },
          { label: 'Manage Classes', path: '/admin/classes', icon: BookOpen },
        ];
      case 'faculty':
        return [
          { label: 'Faculty Portal', path: '/faculty', icon: LayoutDashboard },
        ];
      case 'student':
        return [
          { label: 'Student Portal', path: '/student', icon: LayoutDashboard },
        ];
      case 'parent':
        return [
          { label: 'Parent Portal', path: '/parent', icon: LayoutDashboard },
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin': return 'from-indigo-600 to-violet-600 text-indigo-100';
      case 'faculty': return 'from-emerald-600 to-teal-600 text-emerald-100';
      case 'student': return 'from-amber-600 to-orange-600 text-amber-100';
      case 'parent': return 'from-rose-600 to-pink-600 text-rose-100';
      default: return 'from-slate-600 to-slate-800 text-slate-100';
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex font-sans text-slate-100">
      {/* Sidebar Navigation */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 glass-panel w-72 flex flex-col transform transition-transform duration-300 ease-in-out border-r border-slate-800/60
          ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 shrink-0`}
      >
        {/* Brand header */}
        <div className="p-6 border-b border-slate-800/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-600/20 border border-brand-500/20 rounded-xl">
              <GraduationCap className="w-6 h-6 text-brand-500" />
            </div>
            <div>
              <span className="font-extrabold text-white text-base tracking-tight block">School Connect</span>
              <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">Enterprise ERP</span>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="md:hidden p-1.5 hover:bg-slate-800 rounded-lg">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* User Card */}
        <div className="p-6 border-b border-slate-800/40 bg-slate-900/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-brand-400 border border-slate-700">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-sm font-semibold text-white truncate">{user.name}</h4>
              <span className={`inline-block text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mt-1 bg-gradient-to-r ${getRoleBadge(user.role)}`}>
                {user.role}
              </span>
            </div>
          </div>
        </div>

        {/* Links */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 px-3 mb-2">Main Menu</span>
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center justify-between px-3 py-3 rounded-xl transition-all text-sm group ${
                  isActive 
                    ? 'bg-brand-600 text-white font-medium shadow-md shadow-brand-500/10' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-brand-400'}`} />
                  <span>{link.label}</span>
                </div>
                <ChevronRight className={`w-4 h-4 transition-transform ${isActive ? 'rotate-90 text-white' : 'text-slate-600 group-hover:translate-x-0.5'}`} />
              </Link>
            );
          })}
        </nav>

        {/* Footer actions */}
        <div className="p-4 border-t border-slate-800/40">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 text-slate-400 hover:text-rose-400 hover:bg-rose-500/5 rounded-xl transition-all text-sm"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main content wrapper */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800/40 bg-slate-950/50 backdrop-blur-md flex items-center justify-between px-6 z-10 sticky top-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsOpen(!isOpen)} className="p-2 hover:bg-slate-800 rounded-lg md:hidden">
              <Menu className="w-5 h-5 text-slate-300" />
            </button>
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-500 animate-pulse" />
              <span>Campus Management Hub</span>
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <span className="block text-xs font-semibold text-slate-300">{user.name}</span>
              <span className="block text-[10px] text-slate-500">{user.email}</span>
            </div>
            <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
        </header>

        {/* Main Render Area */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 relative">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
