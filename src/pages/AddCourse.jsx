import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../SupbaseClient';
import { Save, ArrowLeft, BookOpen, Clock, Layers, CheckCircle } from 'lucide-react';

export default function AddCourse() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({
    title: '',
    category: 'Software Engineering',
    duration: '',
    status: 'Draft',
    description: '',
  });

  const validate = () => {
    if (!formData.title.trim()) {
      setStatusMsg({ type: 'error', text: 'Course title is required.' });
      return false;
    }
    if (!formData.duration.trim()) {
      setStatusMsg({ type: 'error', text: 'Duration is required.' });
      return false;
    }
    return true;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });

    if (!validate()) return;

    setLoading(true);

    try {
      const { error } = await supabase.from('courses').insert([
        {
          title: formData.title.trim(),
          category: formData.category,
          duration: formData.duration.trim(),
          status: formData.status,
          description: formData.description.trim(),
        },
      ]);

      if (error) throw error;

      setStatusMsg({ type: 'success', text: 'Course created successfully!' });
      setFormData({ title: '', category: 'Software Engineering', duration: '', status: 'Draft', description: '' });
      setTimeout(() => navigate('/admin/courses'), 1500);
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to create course.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-4xl w-full mx-auto space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-900/60 pb-4">
        <div>
          <h1 className="text-lg font-black text-white uppercase tracking-wide">Create New Course</h1>
          <p className="text-xs text-slate-500 mt-0.5">Define structured curriculum configurations onto the platform.</p>
        </div>
        <button
          onClick={() => navigate('/admin/courses')}
          className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition"
        >
          <ArrowLeft className="h-3 w-3" /> Return to Catalog
        </button>
      </div>

      {/* Status Message */}
      {statusMsg.text && (
        <div className={`flex items-center gap-2 p-4 rounded-xl text-sm border ${
          statusMsg.type === 'success'
            ? 'bg-emerald-950/30 border-emerald-500/20 text-emerald-400'
            : 'bg-red-950/30 border-red-500/20 text-red-400'
        }`}>
          {statusMsg.type === 'success' && <CheckCircle className="h-4 w-4 shrink-0" />}
          {statusMsg.text}
        </div>
      )}

      {/* Form */}
      <div className="bg-slate-900/10 rounded-2xl border border-slate-900 p-6 md:p-8 space-y-6 shadow-xl">

        {/* Title */}
        <div>
          <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">
            Course Title <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <BookOpen className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-600" />
            <input
              type="text"
              required
              placeholder="e.g., Advanced React & System Architecture Patterns"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl pl-11 pr-4 py-3 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none transition"
            />
          </div>
        </div>

        {/* Duration + Category */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">
              Total Duration <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <Clock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-600" />
              <input
                type="text"
                required
                placeholder="e.g., 40 Hours"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl pl-11 pr-4 py-3 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">
              Academic Category
            </label>
            <div className="relative">
              <Layers className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-600" />
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl pl-11 pr-4 py-3 text-xs text-slate-300 focus:outline-none cursor-pointer appearance-none transition"
              >
                <option value="Software Engineering">Software Engineering</option>
                <option value="Backend Systems">Backend Systems</option>
                <option value="Design Systems">Design Systems</option>
                <option value="Data Analytics">Data Analytics</option>
              </select>
              <div className="absolute right-4 top-3.5 text-slate-500 text-[10px] pointer-events-none">▼</div>
            </div>
          </div>
        </div>

        {/* Status Toggle */}
        <div>
          <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">
            Initial Release State
          </label>
          <div className="flex bg-slate-950 p-1.5 border border-slate-800 rounded-xl gap-2 max-w-xs">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, status: 'Draft' })}
              className={`flex-1 text-center py-2 text-xs font-bold rounded-lg uppercase tracking-wide transition ${
                formData.status === 'Draft'
                  ? 'bg-slate-800 text-amber-400 border border-slate-700/60'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Draft
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, status: 'Active' })}
              className={`flex-1 text-center py-2 text-xs font-bold rounded-lg uppercase tracking-wide transition ${
                formData.status === 'Active'
                  ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Active
            </button>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">
            Course Description
          </label>
          <textarea
            rows="4"
            placeholder="Outline course objectives, module milestones, and prerequisites..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl p-3 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none transition resize-none"
          />
        </div>

        {/* Submit */}
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={handleFormSubmit}
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs py-3.5 px-12 rounded-xl transition flex items-center gap-2 uppercase tracking-wider shadow-lg shadow-indigo-600/10"
          >
            <Save className="h-4 w-4" />
            {loading ? 'Saving...' : 'Save Course'}
          </button>
        </div>
      </div>
    </div>
  );
}