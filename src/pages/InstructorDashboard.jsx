import { useEffect, useState } from 'react';
import { supabase } from '../SupbaseClient';
import { useAuth } from '../contexts/AuthContext';
import { Plus, BookOpen, Layers, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';

export default function InstructorDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  
  // Form State for creating a new course shell
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const fetchInstructorCourses = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('courses')
        .select(`
          id,
          title,
          description,
          is_published,
          modules (
            id,
            lessons (id)
          )
        `)
        .eq('instructor_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setCourses(data || []);
    } catch (err) {
      console.error(err.message);
      setError('Could not download your instructor blueprints.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstructorCourses();
  }, [user]);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    
    try {
      const { data, error: insertError } = await supabase
        .from('courses')
        .insert({
          instructor_id: user.id,
          title: newTitle,
          description: newDesc,
          is_published: false
        })
        .select()
        .single();

      if (insertError) throw insertError;
      
      // Reset form and refresh list
      setNewTitle('');
      setNewDesc('');
      setIsCreating(false);
      fetchInstructorCourses();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-950 text-slate-500">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-500 mb-2" />
        <p className="text-xs tracking-wider">Syncing instructor mainframe...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Top Action Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900 pb-6">
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">Instructor Studio</h1>
            <p className="text-xs text-slate-400 mt-1">Deploy, sequence, and manage your production syllabus curriculum grids.</p>
          </div>
          <button
            onClick={() => setIsCreating(!isCreating)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide bg-indigo-600 hover:bg-indigo-500 text-white transition self-start shadow-lg shadow-indigo-600/10"
          >
            <Plus className="h-4 w-4" /> Create Blueprint
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl flex items-center gap-3 text-sm">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}

        {/* Modal/Form Shell to Inject New Course Row */}
        {isCreating && (
          <form onSubmit={handleCreateCourse} className="bg-slate-900/30 border border-slate-800/80 p-6 rounded-2xl space-y-4 max-w-xl animate-fadeIn">
            <h3 className="text-sm font-bold text-white uppercase tracking-wide">New Course Blueprint Parameters</h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Course Title (e.g., Advanced Micro-Frontend Architecture)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
                className="block w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
              />
              <textarea
                placeholder="Brief curriculum description overview payload..."
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                rows={3}
                className="block w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition resize-none"
              />
            </div>
            <div className="flex items-center gap-2 justify-end text-xs font-semibold">
              <button type="button" onClick={() => setIsCreating(false)} className="px-4 py-2 text-slate-400 hover:text-white transition">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white transition">Initialize</button>
            </div>
          </form>
        )}

        {/* Dynamic Studio Management Grid */}
        <div className="space-y-4">
          <h2 className="text-base font-extrabold text-white tracking-tight">Active Curriculum Blueprints</h2>
          
          {courses.length === 0 ? (
            <div className="text-center p-12 border border-dashed border-slate-900 rounded-2xl bg-slate-900/10">
              <BookOpen className="h-8 w-8 mx-auto text-slate-700 mb-3" />
              <p className="text-sm text-slate-400 font-medium">No blueprints mapped to your identity signature node yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {courses.map((course) => {
                const totalModules = course.modules?.length || 0;
                const totalLessons = course.modules?.flatMap(m => m.lessons || []).length || 0;

                return (
                  <div key={course.id} className="bg-slate-900/20 border border-slate-900 p-5 rounded-2xl flex flex-col justify-between hover:border-slate-800/80 transition group">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md border ${
                          course.is_published 
                            ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' 
                            : 'bg-amber-500/5 border-amber-500/20 text-amber-400'
                        }`}>
                          {course.is_published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                          {course.is_published ? 'Live Network' : 'Draft Sandboxed'}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-white group-hover:text-indigo-400 transition tracking-tight line-clamp-1">{course.title}</h3>
                      <p className="text-xs text-slate-400 line-clamp-2 font-light leading-relaxed">{course.description || 'No summary parameters provided.'}</p>
                    </div>

                    <div className="flex items-center justify-between pt-5 mt-5 border-t border-slate-900/60 text-xs">
                      <div className="flex items-center gap-3 text-slate-500 font-medium">
                        <span className="flex items-center gap-1"><Layers className="h-3.5 w-3.5" /> {totalModules} chapters</span>
                        <span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" /> {totalLessons} lectures</span>
                      </div>
                      
                      <button 
                        onClick={() => alert(`Next step: Open Builder for workspace: ${course.id}`)}
                        className="text-xs font-semibold text-indigo-400 group-hover:text-indigo-300 transition"
                      >
                        Manage Syllabus &rarr;
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}