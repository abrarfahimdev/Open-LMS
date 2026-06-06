import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabaseAdmin } from '../SupabaseAdmin';
import { Save, Eye, EyeOff, ArrowLeft, User, Mail, Lock, CheckCircle } from 'lucide-react';

export default function AddStudent() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (statusMsg.type === 'error') setStatusMsg({ type: '', text: '' });
  };

  const validate = () => {
    if (!formData.name.trim()) {
      setStatusMsg({ type: 'error', text: 'Student name is required.' });
      return false;
    }
    if (!formData.email.trim()) {
      setStatusMsg({ type: 'error', text: 'Email is required.' });
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setStatusMsg({ type: 'error', text: 'Please enter a valid email address.' });
      return false;
    }
    if (!formData.password) {
      setStatusMsg({ type: 'error', text: 'Password is required.' });
      return false;
    }
    if (formData.password.length < 6) {
      setStatusMsg({ type: 'error', text: 'Password must be at least 6 characters.' });
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setStatusMsg({ type: 'error', text: 'Passwords do not match.' });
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
      const { data, error } = await supabaseAdmin.auth.admin.createUser({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        email_confirm: true, // auto-confirms, no email sent
        user_metadata: { full_name: formData.name.trim() },
      });

      if (error) throw error;

      setStatusMsg({ type: 'success', text: 'Student registered successfully!' });
      setFormData({ name: '', email: '', password: '', confirmPassword: '' });
      setTimeout(() => navigate('/admin'), 1500);
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Something went wrong. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-2xl w-full mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-lg font-black text-white uppercase tracking-wide">Add Student</h1>
          <p className="text-xs text-slate-500 mt-0.5">Create a new student account.</p>
        </div>
        <button
          onClick={() => navigate('/admin')}
          className="flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Return to Roster
        </button>
      </div>

      {/* Status Message */}
      {statusMsg.text && (
        <div
          className={`flex items-center gap-2 p-4 rounded-xl text-sm border ${
            statusMsg.type === 'success'
              ? 'bg-emerald-950/30 border-emerald-500/20 text-emerald-400'
              : 'bg-red-950/30 border-red-500/20 text-red-400'
          }`}
        >
          {statusMsg.type === 'success' && <CheckCircle className="h-4 w-4 shrink-0" />}
          {statusMsg.text}
        </div>
      )}

      {/* Form */}
      <div className="bg-slate-900/20 rounded-2xl border border-slate-800 p-6 md:p-8 space-y-5">
        {/* Name */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Student Name <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              required
              placeholder="e.g. John Doe"
              value={formData.name}
              onChange={handleChange('name')}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-3 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 transition"
            />
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Email Address <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
            <input
              type="email"
              required
              placeholder="student@example.com"
              value={formData.email}
              onChange={handleChange('email')}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-3 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 transition"
            />
          </div>
        </div>

        {/* Password fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Password */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Password <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
              <input
                type={showPass ? 'text' : 'password'}
                required
                placeholder="Min. 6 characters"
                value={formData.password}
                onChange={handleChange('password')}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-9 py-3 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 transition"
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition"
              >
                {showPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Confirm Password <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
              <input
                type={showConfirmPass ? 'text' : 'password'}
                required
                placeholder="Re-enter password"
                value={formData.confirmPassword}
                onChange={handleChange('confirmPassword')}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-9 py-3 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 transition"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPass((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition"
              >
                {showConfirmPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
            {formData.confirmPassword && (
              <p
                className={`text-[10px] font-medium mt-1 ${
                  formData.password === formData.confirmPassword ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {formData.password === formData.confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
              </p>
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={handleFormSubmit}
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs py-3.5 px-12 rounded-xl transition flex items-center gap-2 uppercase tracking-wider"
          >
            <Save className="h-4 w-4" />
            {loading ? 'Registering...' : 'Save Student'}
          </button>
        </div>
      </div>
    </div>
  );
}