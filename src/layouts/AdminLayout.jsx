import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Outlet, useLocation } from 'react-router-dom';
import { 
  Users, UserCheck, FileUp, Settings, Building2, LogOut, Menu, X, GraduationCap,
  Search, Bell, Moon, Globe, ChevronDown, ChevronUp, BookOpen, HelpCircle, Video, 
  Award, BarChart3, FileText, Percent, TrendingUp, CreditCard, LayoutGrid, Mail, 
  MessageSquare, Sliders, Paintbrush, Smartphone, UserPlus, List
} from 'lucide-react';

export default function AdminLayout() {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [studentsDropdownOpen, setStudentsDropdownOpen] = useState(true);

  const navigationConfig = [
    {
      section: 'Overview',
      hasDropdown: false,
      items: [
        { id: 'dashboard', text: 'Dashboard', path: '/admin', icon: LayoutGrid },
      ],
    },
    {
      section: 'Students',
      hasDropdown: true,
      icon: Users,
      title: 'Students',
      state: studentsDropdownOpen,
      toggle: () => setStudentsDropdownOpen((p) => !p),
      items: [
        { id: 'student-list', text: 'All Students', path: '/admin/student-list', icon: List },
        { id: 'add-student', text: 'Add Student', path: '/admin/add-student', icon: UserPlus },
      ],
    },
    {
      section: 'Courses',
      hasDropdown: false,
      items: [
        { id: 'courses', text: 'All Courses', path: '/admin/courses', icon: BookOpen },
        { id: 'add-course', text: 'Add Course', path: '/admin/courses/add-course', icon: FileUp },
      ],
    },
    {
      section: 'Reports',
      hasDropdown: false,
      items: [
        { id: 'analytics', text: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
        { id: 'certificates', text: 'Certificates', path: '/admin/certificates', icon: Award },
      ],
    },
    {
      section: 'System',
      hasDropdown: false,
      items: [
        { id: 'settings', text: 'Settings', path: '/admin/settings', icon: Settings },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 flex font-sans antialiased">
      
      {/* --- SIDEBAR --- */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-[#1e2530] border-r border-slate-800/40 
        transform transition-transform duration-200 ease-in-out flex flex-col justify-between
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
        md:relative md:translate-x-0 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800
      `}>
        <div className="flex flex-col">
          <div className="h-16 flex items-center px-6 border-b border-slate-800/30 justify-between bg-[#1a202a] sticky top-0 z-10">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-600 p-1.5 rounded-lg text-white">
                <GraduationCap className="h-4 w-4" />
              </div>
              <span className="font-bold text-sm text-slate-200 tracking-wide">OpenLMS</span>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-400 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-3 space-y-4">
            {navigationConfig.map((group, groupIdx) => (
              <div key={groupIdx} className="space-y-1">
                <p className="text-[10px] font-bold text-slate-500 tracking-widest uppercase px-3 pt-2">
                  {group.section}
                </p>
                
                {group.hasDropdown ? (
                  <>
                    <button 
                      onClick={group.toggle}
                      className="w-full flex items-center justify-between text-slate-200 font-semibold text-xs px-3 py-2.5 bg-slate-800/30 hover:bg-slate-800/50 rounded-xl border border-slate-800/40 transition-all text-left"
                    >
                      <div className="flex items-center gap-2.5">
                        <group.icon className="h-4 w-4 text-slate-400" />
                        <span>{group.title}</span>
                      </div>
                      {group.state ? <ChevronUp className="h-3 w-3 text-slate-400" /> : <ChevronDown className="h-3 w-3 text-slate-400" />}
                    </button>

                    {group.state && (
                      <div className="pl-4 mt-1 space-y-0.5 border-l border-slate-800/80 ml-5">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const isActive = location.pathname === item.path;
                          return (
                            <button
                              key={item.id}
                              onClick={() => navigate(item.path)}
                              className={`
                                w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium tracking-wide transition-all duration-150 text-left
                                ${isActive 
                                  ? 'bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 font-semibold' 
                                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/20 border border-transparent'
                                }
                              `}
                            >
                              <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                              {item.text}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = location.pathname === item.path;
                      return (
                        <button
                          key={item.id}
                          onClick={() => navigate(item.path)}
                          className={`
                            w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all text-left
                            ${isActive ? 'bg-indigo-600/10 border border-indigo-500/20 text-indigo-400' : 'text-slate-400 hover:text-slate-200'}
                          `}
                        >
                          <Icon className="h-3.5 w-3.5 text-slate-500" />
                          <span>{item.text}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-slate-800/40 bg-[#1a202a] sticky bottom-0">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="truncate">
              <p className="text-xs font-bold text-slate-200 truncate">{profile?.full_name || 'Admin'}</p>
              <p className="text-[10px] text-slate-500 capitalize font-medium mt-0.5">System Admin</p>
            </div>
            <button onClick={logout} className="p-2 text-slate-400 hover:text-red-400 bg-slate-900/40 hover:bg-red-500/10 border border-slate-800/60 rounded-xl transition">
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* --- CONTENT --- */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-slate-900 bg-[#090d16] flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4 w-96">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-slate-400 hover:text-white md:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <div className="relative w-full">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input type="text" placeholder="SEARCH" className="w-full bg-[#111726] pl-10 pr-4 py-2 rounded-full text-xs text-slate-300 placeholder-slate-500 border border-slate-800 focus:outline-none focus:border-indigo-500" />
            </div>
          </div>

          <div className="flex items-center gap-5 text-slate-400 text-xs">
            <div className="flex items-center gap-1 cursor-pointer font-semibold">EN <ChevronDown className="h-3 w-3" /></div>
            <Globe className="h-4 w-4 cursor-pointer" />
            <Moon className="h-4 w-4 cursor-pointer" />
            <div className="relative cursor-pointer">
              <Bell className="h-4 w-4" />
              <span className="absolute -top-1.5 -right-1.5 bg-indigo-600 text-white font-bold text-[9px] h-3.5 w-3.5 rounded-full flex items-center justify-center">60</span>
            </div>
            <div className="h-8 w-8 rounded-full bg-slate-800 overflow-hidden border border-slate-700">
              <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop" alt="avatar" className="object-cover w-full h-full" />
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
}