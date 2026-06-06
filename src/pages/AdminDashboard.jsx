import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const navigate = useNavigate();

  return (
    <div className="p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/20 border border-slate-900 p-6 rounded-2xl">
        <div>
          <h1 className="text-xl font-black text-white tracking-tight">Active Student Records</h1>
          <p className="text-xs text-slate-400 mt-1">Manage system verification nodes and student tracks.</p>
        </div>
        <button 
          onClick={() => navigate('/admin/add-student')}
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition"
        >
          + Add New Student
        </button>
      </div>
      
      {/* Table Module Grid */}
      <div className="border border-slate-900 bg-slate-900/10 rounded-2xl overflow-hidden">
        <div className="p-4 bg-slate-900/30 border-b border-slate-900 text-xs font-bold text-slate-400 tracking-wider grid grid-cols-3">
          <span>NAME</span>
          <span>EMAIL STATUS</span>
          <span>ROLE ASSIGNMENT</span>
        </div>
        <div className="p-4 text-xs text-slate-300 grid grid-cols-3 items-center border-b border-slate-900/40">
          <span className="font-semibold text-white">Student Academic Demo</span>
          <span className="text-slate-400">demo@student.com</span>
          <span className="bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded-lg border border-emerald-500/10 w-fit text-[10px] font-bold uppercase">Active Student</span>
        </div>
      </div>
    </div>
  );
}