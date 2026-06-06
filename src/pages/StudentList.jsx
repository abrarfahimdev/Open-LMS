import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabaseAdmin } from '../SupabaseAdmin';
import { Users, Plus, Trash2, Search, ArrowLeft, Loader2, AlertCircle, RefreshCw } from 'lucide-react';

export default function StudentList() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState(null);

  const fetchStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabaseAdmin
        .from('profiles')
        .select('id, full_name, role, created_at')
        .eq('role', 'student')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setStudents(data || []);
    } catch (err) {
      setError(err.message || 'Failed to load students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleDelete = async (id, name) => {
    if (!confirm(`Remove "${name}" from the system?`)) return;
    setDeleting(id);
    try {
      // Delete from auth
      const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(id);
      if (authError) throw authError;

      // Delete from profiles
      const { error: profileError } = await supabaseAdmin
        .from('profiles')
        .delete()
        .eq('id', id);
      if (profileError) throw profileError;

      setStudents((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      alert('Failed to delete student: ' + err.message);
    } finally {
      setDeleting(null);
    }
  };

  const filtered = students.filter((s) =>
    s.full_name?.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (ts) =>
    new Date(ts).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  const getInitials = (name) =>
    name
      ?.split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || '?';

  const avatarColors = [
    'bg-indigo-500/20 text-indigo-400 border-indigo-500/20',
    'bg-violet-500/20 text-violet-400 border-violet-500/20',
    'bg-emerald-500/20 text-emerald-400 border-emerald-500/20',
    'bg-amber-500/20 text-amber-400 border-amber-500/20',
    'bg-rose-500/20 text-rose-400 border-rose-500/20',
    'bg-cyan-500/20 text-cyan-400 border-cyan-500/20',
  ];

  const getColor = (id) => avatarColors[id?.charCodeAt(0) % avatarColors.length];

  return (
    <div className="p-6 md:p-8 max-w-5xl w-full mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-lg font-black text-white uppercase tracking-wide flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-400" />
            Student Roster
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {loading ? 'Loading...' : `${students.length} student${students.length !== 1 ? 's' : ''} enrolled`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/admin')}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-slate-200 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <button
            onClick={() => navigate('/admin/add-student')}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition uppercase tracking-wider"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Student
          </button>
        </div>
      </div>

      {/* Search + Refresh */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 transition"
          />
        </div>
        <button
          onClick={fetchStudents}
          className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white transition"
          title="Refresh"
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

      {/* Loading */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-500 mb-3" />
          <p className="text-xs">Loading students...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-slate-800 rounded-2xl bg-slate-900/10">
          <Users className="h-8 w-8 mx-auto text-slate-600 mb-3" />
          <p className="text-sm text-slate-400 font-medium">
            {search ? 'No students match your search.' : 'No students enrolled yet.'}
          </p>
          {!search && (
            <button
              onClick={() => navigate('/admin/add-student')}
              className="mt-4 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition"
            >
              + Add your first student
            </button>
          )}
        </div>
      ) : (
        <div className="bg-slate-900/20 border border-slate-800 rounded-2xl overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 px-5 py-3 border-b border-slate-800 bg-slate-900/30">
            <div className="col-span-1" />
            <div className="col-span-5 text-[10px] font-bold uppercase tracking-widest text-slate-500">Name</div>
            <div className="col-span-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">Role</div>
            <div className="col-span-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">Joined</div>
            <div className="col-span-1" />
          </div>

          {/* Rows */}
          <div className="divide-y divide-slate-800/60">
            {filtered.map((student) => (
              <div
                key={student.id}
                className="grid grid-cols-12 gap-4 px-5 py-3.5 items-center hover:bg-slate-900/30 transition group"
              >
                {/* Avatar */}
                <div className="col-span-1">
                  <div className={`h-8 w-8 rounded-xl border text-[11px] font-black flex items-center justify-center ${getColor(student.id)}`}>
                    {getInitials(student.full_name)}
                  </div>
                </div>

                {/* Name */}
                <div className="col-span-5">
                  <p className="text-xs font-semibold text-slate-200 truncate">{student.full_name || '—'}</p>
                </div>

                {/* Role */}
                <div className="col-span-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {student.role}
                  </span>
                </div>

                {/* Date */}
                <div className="col-span-2">
                  <p className="text-[11px] text-slate-500">{formatDate(student.created_at)}</p>
                </div>

                {/* Delete */}
                <div className="col-span-1 flex justify-end">
                  <button
                    onClick={() => handleDelete(student.id, student.full_name)}
                    disabled={deleting === student.id}
                    className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition opacity-0 group-hover:opacity-100"
                    title="Remove student"
                  >
                    {deleting === student.id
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