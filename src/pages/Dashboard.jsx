import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../SupbaseClient';
import {
  BookOpen, Award, CheckCircle2, Loader2, AlertCircle,
  Play, LogOut, TrendingUp, Clock, Star
} from 'lucide-react';

export default function Dashboard() {
  const { user, profile, logout } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ active: 0, completedLessons: 0, certificates: 0, overallProgress: 0 });
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadDashboardData() {
      if (!user) return;
      try {
        setLoading(true);
        setError(null);

        // Fetch all published courses with modules and lessons
        const { data: coursesData, error: coursesError } = await supabase
          .from('courses')
          .select(`
            id, title, description, status,
            modules (
              id,
              lessons ( id )
            )
          `)
          .eq('status', 'Active');
        if (coursesError) throw coursesError;

        // Fetch completed lessons for this user
        const { data: progressData, error: progressError } = await supabase
          .from('lesson_progress')
          .select('lesson_id')
          .eq('user_id', user.id)
          .eq('is_completed', true);
        if (progressError) throw progressError;

        const completedIds = new Set(progressData?.map((p) => p.lesson_id) || []);

        const processed = (coursesData || []).map((course) => {
          const allLessons = course.modules?.flatMap((m) => m.lessons || []) || [];
          const total = allLessons.length;
          const completed = allLessons.filter((l) => completedIds.has(l.id)).length;
          const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
          return {
            id: course.id,
            title: course.title,
            description: course.description,
            totalLessons: total,
            completedLessons: completed,
            progressPercent: percent,
          };
        });

        const totalLessons = processed.reduce((a, c) => a + c.totalLessons, 0);
        const totalCompleted = processed.reduce((a, c) => a + c.completedLessons, 0);

        setCourses(processed);
        setStats({
          active: processed.length,
          completedLessons: completedIds.size,
          certificates: processed.filter((c) => c.progressPercent === 100 && c.totalLessons > 0).length,
          overallProgress: totalLessons > 0 ? Math.round((totalCompleted / totalLessons) * 100) : 0,
        });
      } catch (err) {
        setError('Could not load dashboard data.');
        console.error(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, [user]);

  if (loading) return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-950">
      <Loader2 className="h-7 w-7 text-indigo-500 animate-spin mb-3" />
      <p className="text-xs text-slate-500 tracking-wider">Loading your workspace...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-indigo-600 p-2 rounded-xl">
              <BookOpen className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-sm tracking-wide text-slate-200">OpenLMS</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs font-semibold text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl">
              {profile?.full_name || 'Student'}
            </span>
            <button
              onClick={logout}
              className="p-2 text-slate-400 hover:text-red-400 rounded-xl hover:bg-slate-900/50 transition"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Greeting */}
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white">
            Welcome back, {profile?.full_name?.split(' ')[0] || 'Scholar'} 👋
          </h1>
          <p className="text-slate-400 text-sm mt-1">Track your progress and continue learning.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatCard icon={<Clock className="h-5 w-5" />} label="Enrolled Courses" value={stats.active} color="indigo" />
          <StatCard icon={<CheckCircle2 className="h-5 w-5" />} label="Lessons Done" value={stats.completedLessons} color="violet" />
          <StatCard icon={<Award className="h-5 w-5" />} label="Certificates" value={stats.certificates} color="emerald" />
          <StatCard icon={<TrendingUp className="h-5 w-5" />} label="Overall Progress" value={`${stats.overallProgress}%`} color="amber" />
        </div>

        {/* Overall Progress Bar */}
        {stats.active > 0 && (
          <div className="bg-slate-900/30 border border-slate-900 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Overall Completion</p>
              <p className="text-sm font-black text-white">{stats.overallProgress}%</p>
            </div>
            <div className="h-2 w-full bg-slate-900 border border-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-700"
                style={{ width: `${stats.overallProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 p-4 rounded-xl text-sm border bg-red-950/30 border-red-500/20 text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Courses */}
        <div>
          <h2 className="text-lg font-extrabold text-white mb-5 tracking-tight">Your Courses</h2>

          {courses.length === 0 ? (
            <div className="text-center p-12 border border-dashed border-slate-800 rounded-2xl bg-slate-900/10">
              <BookOpen className="h-8 w-8 mx-auto text-slate-600 mb-3" />
              <p className="text-sm text-slate-400 font-medium">No active courses available yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  const colors = {
    indigo: 'bg-indigo-500/10 border-indigo-500/10 text-indigo-400',
    violet: 'bg-violet-500/10 border-violet-500/10 text-violet-400',
    emerald: 'bg-emerald-500/10 border-emerald-500/10 text-emerald-400',
    amber: 'bg-amber-500/10 border-amber-500/10 text-amber-400',
  };
  return (
    <div className="bg-slate-900/30 border border-slate-900 p-5 rounded-2xl flex items-center gap-4">
      <div className={`p-3 rounded-xl border ${colors[color]}`}>{icon}</div>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{label}</p>
        <p className="text-xl font-black text-white mt-0.5">{value}</p>
      </div>
    </div>
  );
}

function CourseCard({ course }) {
  const isComplete = course.progressPercent === 100 && course.totalLessons > 0;
  const hasStarted = course.completedLessons > 0;

  return (
    <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden hover:border-slate-800 transition-colors flex flex-col group">
      {/* Color Banner */}
      <div className="h-2 w-full bg-gradient-to-r from-indigo-600 to-violet-600" />

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-bold text-white group-hover:text-indigo-400 transition line-clamp-2">
              {course.title}
            </h3>
            {isComplete && (
              <span className="shrink-0 flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-lg">
                <Star className="h-2.5 w-2.5" /> Done
              </span>
            )}
          </div>
          {course.description && (
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">{course.description}</p>
          )}
        </div>

        {/* Progress */}
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-1.5">
            <span>{course.completedLessons} / {course.totalLessons} lessons</span>
            <span className="text-white font-bold">{course.progressPercent}%</span>
          </div>
          <div className="h-1.5 w-full bg-slate-900 border border-slate-800/60 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isComplete ? 'bg-emerald-500' : 'bg-indigo-500'
              }`}
              style={{ width: `${course.progressPercent}%` }}
            />
          </div>
        </div>

        {/* CTA */}
        <Link
          to={`/watch/${course.id}`}
          className={`w-full text-white text-xs font-semibold py-3 px-4 rounded-xl transition flex items-center justify-center gap-2 border ${
            isComplete
              ? 'bg-emerald-600/10 border-emerald-500/20 hover:bg-emerald-600/20 text-emerald-400'
              : 'bg-slate-900 border-slate-800 hover:bg-indigo-600 hover:border-indigo-600'
          }`}
        >
          <Play className="h-3 w-3 fill-current" />
          {isComplete ? 'Review Course' : hasStarted ? 'Continue Learning' : 'Start Course'}
        </Link>
      </div>
    </div>
  );
}