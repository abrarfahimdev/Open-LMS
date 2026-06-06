import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../SupbaseClient';
import { useAuth } from '../contexts/AuthContext';
import { Film, FileText, CheckCircle, Circle, AlertCircle, Loader2 } from 'lucide-react';

export default function LessonView() {
  const { lessonId } = useParams();
  const { user } = useAuth();
  
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [progressLoading, setProgressLoading] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadLessonContent() {
      setLoading(true);
      setError(null);
      try {
        // 1. Fetch lesson details from Supabase
        const { data: lessonData, error: lessonError } = await supabase
          .from('lessons')
          .select('*')
          .eq('id', lessonId)
          .single();

        if (lessonError) throw lessonError;
        setLesson(lessonData);

        // 2. Sync completion checkbox state from the DB progress junction table
        if (user && lessonData) {
          const { data: progressData } = await supabase
            .from('lesson_progress')
            .select('is_completed')
            .eq('user_id', user.id)
            .eq('lesson_id', lessonId)
            .maybeSingle();
            
          setIsCompleted(progressData?.is_completed || false);
        }
      } catch (err) {
        console.error("Error fetching lesson content:", err.message);
        setError("Could not parse data stream payload segment.");
      } finally {
        setLoading(false);
      }
    }

    if (lessonId) {
      loadLessonContent();
    }
  }, [lessonId, user]);

  const toggleCompletionCheckpoint = async () => {
    if (!user || !lesson) return;
    setProgressLoading(true);

    try {
      const nextCompletionState = !isCompleted;

      // Upsert milestone progress records directly down to Supabase
      const { error: upsertError } = await supabase
        .from('lesson_progress')
        .upsert({
          user_id: user.id,
          lesson_id: lessonId,
          is_completed: nextCompletionState,
          completed_at: nextCompletionState ? new Date().toISOString() : null
        }, { onConflict: 'user_id,lesson_id' });

      if (upsertError) throw upsertError;
      setIsCompleted(nextCompletionState);
    } catch (err) {
      console.error("Error tracking lesson completion state:", err.message);
    } finally {
      setProgressLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center p-12 text-slate-500">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-500 mb-2" />
        <p className="text-xs tracking-wider">Syncing workspace stream details...</p>
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="p-8 max-w-2xl mx-auto mt-12 bg-red-500/5 border border-red-500/10 rounded-2xl flex gap-4 text-sm text-red-400">
        <AlertCircle className="h-5 w-5 flex-shrink-0" />
        <div>
          <h4 className="font-bold text-white mb-1">Execution Pipeline Error</h4>
          <p>{error || "Selected lesson element remains unavailable."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8 animate-fadeIn">
      
      {/* Media Playback Architecture */}
      {lesson.content_type === 'video' && lesson.video_url && (
        <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden border border-slate-900 shadow-2xl">
          <video
            key={lesson.video_url} // Forces DOM refresh when switching lessons
            src={lesson.video_url}
            controls
            className="w-full h-full object-contain"
            controlsList="nodownload"
          />
        </div>
      )}

      {/* Header Info & Progress Toggles */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-900">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            {lesson.content_type === 'video' ? <Film className="h-3.5 w-3.5" /> : <FileText className="h-3.5 w-3.5" />}
            <span>{lesson.content_type} lecture matrix</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">{lesson.title}</h1>
        </div>

        {/* Milestone Checkbox Button */}
        <button
          onClick={toggleCompletionCheckpoint}
          disabled={progressLoading}
          className={`
            flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition border whitespace-nowrap self-start
            ${isCompleted 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20' 
              : 'bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-500'}
            disabled:opacity-50
          `}
        >
          {progressLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : isCompleted ? (
            <> Completed <CheckCircle className="h-4 w-4 fill-emerald-400/10" /> </>
          ) : (
            <> Mark Complete <Circle className="h-4 w-4" /> </>
          )}
        </button>
      </div>

      {/* Documentation & Reading Canvas */}
      {lesson.body_text && (
        <article className="prose prose-invert max-w-none text-sm text-slate-300 leading-relaxed">
          <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl font-light whitespace-pre-wrap">
            {lesson.body_text}
          </div>
        </article>
      )}
    </div>
  );
}