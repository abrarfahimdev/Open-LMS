import { useEffect, useState } from 'react';
import { useParams, Link, Outlet, NavLink, useNavigate } from 'react-router-dom';
import { supabase } from '../SupbaseClient';
import { useAuth } from '../contexts/AuthContext';
import { ChevronLeft, BookOpen, PlayCircle, FileText, CheckCircle2, Circle, Loader2, Menu, X } from 'lucide-react';

export default function PlayerLayout() {
  const { courseId, lessonId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [courseTitle, setCourseTitle] = useState('');
  const [syllabus, setSyllabus] = useState([]);
  const [completedLessons, setCompletedLessons] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    async function fetchCourseSyllabus() {
      if (!user || !courseId) return;
      try {
        setLoading(true);

        // 1. Fetch course details and relational sub-tables ordered by their structural indexes
        const { data: courseData, error: courseError } = await supabase
          .from('courses')
          .select(`
            title,
            modules (
              id,
              title,
              order_index,
              lessons (
                id,
                title,
                content_type,
                order_index
              )
            )
          `)
          .eq('id', courseId)
          .single();

        if (courseError) throw courseError;
        setCourseTitle(courseData?.title || 'Course Workspace');

        // Sort modules and their inner lessons by order_index to match chronological syllabus pathing
        const sortedModules = (courseData?.modules || []).sort((a, b) => a.order_index - b.order_index);
        sortedModules.forEach(mod => {
          if (mod.lessons) {
            mod.lessons.sort((a, b) => a.order_index - b.order_index);
          }
        });
        setSyllabus(sortedModules);

        // 2. Fetch completed milestones to paint checkbox indicators green in the sidebar sidebar
        const { data: progressData } = await supabase
          .from('lesson_progress')
          .select('lesson_id')
          .eq('user_id', user.id)
          .eq('is_completed', true);

        const progressSet = new Set(progressData?.map(p => p.lesson_id) || []);
        setCompletedLessons(progressSet);

        // Auto-routing: If a user lands on the wrapper layout without a specific lesson selected, 
        // find the first chronological lesson item in the syllabus array and push them to it.
        if (!lessonId && sortedModules.length > 0 && sortedModules[0].lessons?.length > 0) {
          const firstLessonId = sortedModules[0].lessons[0].id;
          navigate(`/watch/${courseId}/lesson/${firstLessonId}`, { replace: true });
        }

      } catch (err) {
        console.error("Error drawing down course player data tree structural context:", err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchCourseSyllabus();
  }, [courseId, lessonId, user, navigate]);

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-950 text-slate-500">
        <Loader2 className="h-7 w-7 text-indigo-500 animate-spin mb-3" />
        <p className="text-xs tracking-wider">Compiling workspace sidebar components...</p>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-slate-950 text-slate-100">
      
      {/* Target Top Utility Bar Section */}
      <header className="h-14 border-b border-slate-900 bg-slate-950 px-4 flex items-center justify-between z-30">
        <div className="flex items-center gap-3">
          <Link 
            to="/dashboard" 
            className="p-2 text-slate-400 hover:text-white bg-slate-900/60 rounded-xl border border-slate-900 transition flex items-center"
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xs font-bold text-white line-clamp-1 max-w-xs md:max-w-md">{courseTitle}</h1>
            <p className="text-[10px] text-slate-500 font-medium tracking-wide uppercase mt-0.5">LMS Player Sandbox Node</p>
          </div>
        </div>

        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="lg:hidden p-2 text-slate-400 hover:text-white bg-slate-900 border border-slate-800 rounded-xl"
        >
          {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </header>

      {/* Main Structural Body Core */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Left Interactive Sidebar Syllabus Indexer Navigation Tree */}
        <aside className={`
          absolute lg:relative top-0 bottom-0 left-0 w-80 bg-slate-950 border-r border-slate-900/80 z-20 overflow-y-auto transition-transform duration-300 transform
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:hidden'}
          lg:translate-x-0
        `}>
          <div className="p-4 border-b border-slate-900/40 bg-slate-950/40 sticky top-0 backdrop-blur">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
              <BookOpen className="h-3 w-3" /> Blueprint Syllabus Track Map
            </span>
          </div>

          <div className="p-2 space-y-4">
            {syllabus.map((module) => (
              <div key={module.id} className="space-y-1">
                <div className="px-3 py-2">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide line-clamp-1">{module.title}</h3>
                </div>

                <div className="space-y-0.5">
                  {module.lessons?.map((les) => {
                    const isCompleted = completedLessons.has(les.id);
                    return (
                      <NavLink
                        key={les.id}
                        to={`/watch/${courseId}/lesson/${les.id}`}
                        onClick={() => window.innerWidth < 1024 && setSidebarOpen(false)}
                        className={({ isActive }) => `
                          w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium tracking-tight transition group border
                          ${isActive 
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-600/10' 
                            : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'}
                        `}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 pr-2">
                          {les.content_type === 'video' ? (
                            <PlayCircle className="h-4 w-4 flex-shrink-0 opacity-70 group-hover:opacity-100 transition" />
                          ) : (
                            <FileText className="h-4 w-4 flex-shrink-0 opacity-70 group-hover:opacity-100 transition" />
                          )}
                          <span className="truncate">{les.title}</span>
                        </div>

                        <div>
                          {isCompleted ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400 fill-emerald-500/10 flex-shrink-0" />
                          ) : (
                            <Circle className="h-4 w-4 text-slate-600 flex-shrink-0 group-hover:text-slate-400 transition" />
                          )}
                        </div>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Dynamic Display Canvas Right Output Zone Context */}
        <main className="flex-1 overflow-y-auto bg-slate-950">
          <Outlet />
        </main>

      </div>
    </div>
  );
}