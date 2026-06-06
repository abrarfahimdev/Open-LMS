import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../SupbaseClient';
import {
  ArrowLeft, Plus, Trash2, ChevronDown, ChevronUp,
  Loader2, Save, BookOpen, Video, FileText, AlertCircle, CheckCircle, GripVertical
} from 'lucide-react';

export default function CourseDetail() {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  // Module form
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [addingModule, setAddingModule] = useState(false);

  // Expanded modules
  const [expanded, setExpanded] = useState({});

  // Lesson forms per module
  const [lessonForms, setLessonForms] = useState({});
  const [addingLesson, setAddingLesson] = useState({});

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: courseData, error: courseError } = await supabase
        .from('courses')
        .select('*')
        .eq('id', courseId)
        .single();
      if (courseError) throw courseError;
      setCourse(courseData);

      const { data: modulesData, error: modulesError } = await supabase
        .from('modules')
        .select(`*, lessons(*)`)
        .eq('course_id', courseId)
        .order('order_index', { ascending: true });
      if (modulesError) throw modulesError;

      const sorted = (modulesData || []).map((m) => ({
        ...m,
        lessons: (m.lessons || []).sort((a, b) => a.order_index - b.order_index),
      }));
      setModules(sorted);

      // Initialize lesson forms
      const forms = {};
      sorted.forEach((m) => {
        forms[m.id] = { title: '', content_type: 'video', video_url: '', body_text: '' };
      });
      setLessonForms(forms);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [courseId]);

  const showStatus = (type, text) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg({ type: '', text: '' }), 3000);
  };

  // --- ADD MODULE ---
  const handleAddModule = async () => {
    if (!newModuleTitle.trim()) return;
    setAddingModule(true);
    try {
      const { data, error } = await supabase
        .from('modules')
        .insert([{
          course_id: courseId,
          title: newModuleTitle.trim(),
          order_index: modules.length + 1,
        }])
        .select()
        .single();
      if (error) throw error;
      setModules((prev) => [...prev, { ...data, lessons: [] }]);
      setLessonForms((prev) => ({
        ...prev,
        [data.id]: { title: '', content_type: 'video', video_url: '', body_text: '' },
      }));
      setNewModuleTitle('');
      setExpanded((prev) => ({ ...prev, [data.id]: true }));
      showStatus('success', 'Module added successfully!');
    } catch (err) {
      showStatus('error', err.message);
    } finally {
      setAddingModule(false);
    }
  };

  // --- DELETE MODULE ---
  const handleDeleteModule = async (moduleId) => {
    if (!confirm('Delete this module and all its lessons?')) return;
    try {
      const { error } = await supabase.from('modules').delete().eq('id', moduleId);
      if (error) throw error;
      setModules((prev) => prev.filter((m) => m.id !== moduleId));
      showStatus('success', 'Module deleted.');
    } catch (err) {
      showStatus('error', err.message);
    }
  };

  // --- ADD LESSON ---
  const handleAddLesson = async (moduleId) => {
    const form = lessonForms[moduleId];
    if (!form?.title.trim()) return;
    setAddingLesson((prev) => ({ ...prev, [moduleId]: true }));
    try {
      const moduleData = modules.find((m) => m.id === moduleId);
      const { data, error } = await supabase
        .from('lessons')
        .insert([{
          module_id: moduleId,
          title: form.title.trim(),
          content_type: form.content_type,
          video_url: form.video_url.trim() || null,
          body_text: form.body_text.trim() || null,
          order_index: (moduleData?.lessons?.length || 0) + 1,
        }])
        .select()
        .single();
      if (error) throw error;
      setModules((prev) =>
        prev.map((m) =>
          m.id === moduleId ? { ...m, lessons: [...m.lessons, data] } : m
        )
      );
      setLessonForms((prev) => ({
        ...prev,
        [moduleId]: { title: '', content_type: 'video', video_url: '', body_text: '' },
      }));
      showStatus('success', 'Lesson added!');
    } catch (err) {
      showStatus('error', err.message);
    } finally {
      setAddingLesson((prev) => ({ ...prev, [moduleId]: false }));
    }
  };

  // --- DELETE LESSON ---
  const handleDeleteLesson = async (moduleId, lessonId) => {
    if (!confirm('Delete this lesson?')) return;
    try {
      const { error } = await supabase.from('lessons').delete().eq('id', lessonId);
      if (error) throw error;
      setModules((prev) =>
        prev.map((m) =>
          m.id === moduleId
            ? { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) }
            : m
        )
      );
      showStatus('success', 'Lesson deleted.');
    } catch (err) {
      showStatus('error', err.message);
    }
  };

  const CONTENT_ICONS = {
    video: <Video className="h-3 w-3" />,
    text: <FileText className="h-3 w-3" />,
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-64 text-slate-500">
      <Loader2 className="h-6 w-6 animate-spin text-indigo-500 mb-3" />
      <p className="text-xs">Loading course...</p>
    </div>
  );

  if (error) return (
    <div className="p-8 text-center text-red-400 text-sm">{error}</div>
  );

  return (
    <div className="p-6 md:p-8 max-w-4xl w-full mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <button
            onClick={() => navigate('/admin/courses')}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition mb-1"
          >
            <ArrowLeft className="h-3 w-3" /> Back to Courses
          </button>
          <h1 className="text-lg font-black text-white uppercase tracking-wide">{course?.title}</h1>
          <p className="text-xs text-slate-500 mt-0.5">{course?.category} · {course?.duration} · <span className={course?.status === 'Active' ? 'text-emerald-400' : 'text-amber-400'}>{course?.status}</span></p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500">{modules.length} module{modules.length !== 1 ? 's' : ''}</p>
          <p className="text-xs text-slate-500">{modules.reduce((a, m) => a + m.lessons.length, 0)} lessons</p>
        </div>
      </div>

      {/* Status Message */}
      {statusMsg.text && (
        <div className={`flex items-center gap-2 p-3 rounded-xl text-xs border ${
          statusMsg.type === 'success'
            ? 'bg-emerald-950/30 border-emerald-500/20 text-emerald-400'
            : 'bg-red-950/30 border-red-500/20 text-red-400'
        }`}>
          {statusMsg.type === 'success'
            ? <CheckCircle className="h-3.5 w-3.5 shrink-0" />
            : <AlertCircle className="h-3.5 w-3.5 shrink-0" />}
          {statusMsg.text}
        </div>
      )}

      {/* Add Module */}
      <div className="bg-slate-900/20 border border-slate-800 rounded-2xl p-5 space-y-3">
        <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Add Module</h2>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="e.g., Introduction to React"
            value={newModuleTitle}
            onChange={(e) => setNewModuleTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddModule()}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 transition"
          />
          <button
            onClick={handleAddModule}
            disabled={addingModule || !newModuleTitle.trim()}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition"
          >
            {addingModule ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
            Add
          </button>
        </div>
      </div>

      {/* Modules List */}
      {modules.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-slate-800 rounded-2xl">
          <BookOpen className="h-7 w-7 mx-auto text-slate-600 mb-2" />
          <p className="text-xs text-slate-500">No modules yet. Add your first module above.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {modules.map((module, idx) => (
            <div key={module.id} className="bg-slate-900/20 border border-slate-800 rounded-2xl overflow-hidden">
              {/* Module Header */}
              <div className="flex items-center justify-between px-5 py-4 bg-slate-900/30">
                <button
                  onClick={() => setExpanded((prev) => ({ ...prev, [module.id]: !prev[module.id] }))}
                  className="flex items-center gap-3 flex-1 text-left"
                >
                  <span className="text-[10px] font-black text-slate-500 bg-slate-800 px-2 py-0.5 rounded-md">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-sm font-bold text-slate-200">{module.title}</span>
                  <span className="text-[10px] text-slate-500">{module.lessons.length} lesson{module.lessons.length !== 1 ? 's' : ''}</span>
                  {expanded[module.id]
                    ? <ChevronUp className="h-3.5 w-3.5 text-slate-500 ml-auto" />
                    : <ChevronDown className="h-3.5 w-3.5 text-slate-500 ml-auto" />}
                </button>
                <button
                  onClick={() => handleDeleteModule(module.id)}
                  className="ml-3 p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              {expanded[module.id] && (
                <div className="px-5 pb-5 space-y-3 pt-3">
                  {/* Lessons */}
                  {module.lessons.length > 0 && (
                    <div className="space-y-2">
                      {module.lessons.map((lesson, lIdx) => (
                        <div
                          key={lesson.id}
                          className="flex items-center gap-3 p-3 bg-slate-950 border border-slate-800 rounded-xl group"
                        >
                          <span className="text-[10px] font-bold text-slate-600">{String(lIdx + 1).padStart(2, '0')}</span>
                          <span className={`text-slate-500 ${lesson.content_type === 'video' ? 'text-indigo-400' : 'text-emerald-400'}`}>
                            {CONTENT_ICONS[lesson.content_type] || CONTENT_ICONS.text}
                          </span>
                          <span className="text-xs text-slate-300 flex-1 truncate">{lesson.title}</span>
                          <span className="text-[10px] text-slate-600 uppercase">{lesson.content_type}</span>
                          <button
                            onClick={() => handleDeleteLesson(module.id, lesson.id)}
                            className="p-1 text-slate-700 hover:text-red-400 rounded-lg transition opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Lesson Form */}
                  <div className="border border-slate-800 rounded-xl p-4 space-y-3 bg-slate-950/50">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Add Lesson</p>
                    <input
                      type="text"
                      placeholder="Lesson title"
                      value={lessonForms[module.id]?.title || ''}
                      onChange={(e) => setLessonForms((prev) => ({
                        ...prev,
                        [module.id]: { ...prev[module.id], title: e.target.value }
                      }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 transition"
                    />

                    {/* Content Type Toggle */}
                    <div className="flex gap-2">
                      {['video', 'text'].map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setLessonForms((prev) => ({
                            ...prev,
                            [module.id]: { ...prev[module.id], content_type: type }
                          }))}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase transition ${
                            lessonForms[module.id]?.content_type === type
                              ? type === 'video'
                                ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                                : 'bg-emerald-600/10 text-emerald-400 border border-emerald-500/20'
                              : 'text-slate-500 border border-slate-800 hover:text-slate-300'
                          }`}
                        >
                          {type === 'video' ? <Video className="h-3 w-3" /> : <FileText className="h-3 w-3" />}
                          {type}
                        </button>
                      ))}
                    </div>

                    {lessonForms[module.id]?.content_type === 'video' ? (
                      <input
                        type="text"
                        placeholder="Video URL (YouTube, Vimeo, etc.)"
                        value={lessonForms[module.id]?.video_url || ''}
                        onChange={(e) => setLessonForms((prev) => ({
                          ...prev,
                          [module.id]: { ...prev[module.id], video_url: e.target.value }
                        }))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 transition"
                      />
                    ) : (
                      <textarea
                        rows="3"
                        placeholder="Lesson content / body text..."
                        value={lessonForms[module.id]?.body_text || ''}
                        onChange={(e) => setLessonForms((prev) => ({
                          ...prev,
                          [module.id]: { ...prev[module.id], body_text: e.target.value }
                        }))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 transition resize-none"
                      />
                    )}

                    <button
                      onClick={() => handleAddLesson(module.id)}
                      disabled={addingLesson[module.id] || !lessonForms[module.id]?.title.trim()}
                      className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-xs font-bold px-4 py-2 rounded-xl transition"
                    >
                      {addingLesson[module.id]
                        ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        : <Plus className="h-3.5 w-3.5" />}
                      Add Lesson
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}