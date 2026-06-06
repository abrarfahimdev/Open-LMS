import { useState, useEffect } from 'react';
import { supabase } from '../SupbaseClient';
import { BookOpen, Plus, Layers, Trash2, Eye, Loader2, Search, RefreshCw, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const STATUS_STYLES = {
  Active: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
  Draft: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
};

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState(null);
  const navigate = useNavigate();

  const fetchCourses = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .order('title', { ascending: true });
      if (error) throw error;
      setCourses(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCourses(); }, []);

  const handleDelete = async (id, title) => {
    if (!confirm(`Delete "${title}"? This will also remove all its modules and lessons.`)) return;
    setDeleting(id);
    try {
      const { error } = await supabase.from('courses').delete().eq('id', id);
      if (error) throw error;
      setCourses((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      alert('Failed to delete: ' + err.message);
    } finally {
      setDeleting(null);
    }
  };

  const filtered = courses.filter((c) =>
    c.title?.toLowerCase().includes(search.toLowerCase()) ||
    c.category?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 md:p-8 max-w-6xl w-full mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-lg font-black text-white uppercase tracking-wide flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-indigo-400" />
            Course Catalog
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {loading ? 'Loading...' : `${courses.length} course${courses.length !== 1 ? 's' : ''} in system`}
          </p>
        </div>
        <Link
          to="/admin/add-course"
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition uppercase tracking-wider"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Course
        </Link>
      </div>

      {/* Search + Refresh */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search by title or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 transition"
          />
        </div>
        <button
          onClick={fetchCourses}
          className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white transition"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 p-4 rounded-xl text-sm border bg-red-950/30 border-red-500/20 text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-500 mb-3" />
          <p className="text-xs">Loading courses...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-slate-800 rounded-2xl bg-slate-900/10">
          <Layers className="h-8 w-8 mx-auto text-slate-600 mb-3" />
          <p className="text-sm text-slate-400 font-medium">
            {search ? 'No courses match your search.' : 'No courses yet.'}
          </p>
          {!search && (
            <Link to="/admin/add-course" className="mt-4 inline-block text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition">
              + Create your first course
            </Link>
          )}
        </div>
      ) : (
        <div className="bg-slate-900/20 border border-slate-800 rounded-2xl overflow-hidden">
          {/* Table Head */}
          <div className="grid grid-cols-12 gap-4 px-5 py-3 border-b border-slate-800 bg-slate-900/30">
            <div className="col-span-4 text-[10px] font-bold uppercase tracking-widest text-slate-500">Title</div>
            <div className="col-span-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">Category</div>
            <div className="col-span-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">Duration</div>
            <div className="col-span-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">Status</div>
            <div className="col-span-1" />
          </div>

          {/* Rows */}
          <div className="divide-y divide-slate-800/60">
            {filtered.map((course) => (
              <div
                key={course.id}
                className="grid grid-cols-12 gap-4 px-5 py-4 items-center hover:bg-slate-900/30 transition group"
              >
                <div className="col-span-4">
                  <p className="text-xs font-semibold text-slate-200 truncate">{course.title}</p>
                  {course.description && (
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{course.description}</p>
                  )}
                </div>
                <div className="col-span-3">
                  <span className="text-[11px] text-slate-400">{course.category || '—'}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[11px] text-slate-400">{course.duration || '—'}</span>
                </div>
                <div className="col-span-2">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg ${STATUS_STYLES[course.status] || STATUS_STYLES['Draft']}`}>
                    {course.status || 'Draft'}
                  </span>
                </div>
                <div className="col-span-1 flex items-center justify-end gap-1">
                  <button
                    onClick={() => navigate(`/admin/courses/${course.id}`)}
                    className="p-1.5 text-slate-600 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition opacity-0 group-hover:opacity-100"
                    title="Manage course"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(course.id, course.title)}
                    disabled={deleting === course.id}
                    className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition opacity-0 group-hover:opacity-100"
                    title="Delete course"
                  >
                    {deleting === course.id
                      ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      : <Trash2 className="h-3.5 w-3.5" />
                    }
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}