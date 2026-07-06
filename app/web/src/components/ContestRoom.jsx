import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import TopBar from './TopBar';
import { buttonClass, cardClass, dangerButtonClass, inputClass, labelClass, secondaryButtonClass } from '../ui/styles';

const emptyProblem = {
  title: '',
  description: '',
  difficulty: 'Easy',
  topic: '',
  timeLimit: 5000,
  memoryLimit: 256,
  testCases: [{ input: '', output: '', hidden: false }],
};

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const DIFFICULTY_BADGE = {
  Easy: { color: '#555', bg: '#f4f4f4', border: '#eaeaea' },
  Medium: { color: '#0a0a0a', bg: '#e8e8e8', border: '#dcdcdc' },
  Hard: { color: '#fff', bg: '#0a0a0a', border: '#0a0a0a' },
};

function formatDuration(totalSeconds) {
  const s = Math.max(0, totalSeconds);
  const h = String(Math.floor(s / 3600)).padStart(2, '0');
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const sec = String(Math.floor(s % 60)).padStart(2, '0');
  return `${h}:${m}:${sec}`;
}

function useContestTiming(contest) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (!contest?.startedAt || !contest?.duration) return null;

  const start = new Date(contest.startedAt).getTime();
  const end = start + contest.duration * 60 * 1000;
  const live = now >= start && now < end;
  const ended = now >= end;

  return {
    live,
    ended,
    label: ended ? 'Ended' : live ? 'Time remaining' : 'Starts in',
    value: ended ? formatDuration(0) : live ? formatDuration((end - now) / 1000) : formatDuration((start - now) / 1000),
  };
}

export default function ContestRoom() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [contest, setContest] = useState(null);
  const [error, setError] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const [problemForm, setProblemForm] = useState(emptyProblem);
  const [uploadError, setUploadError] = useState('');
  const [leaving, setLeaving] = useState(false);

  const timing = useContestTiming(contest);

  const load = async () => {
    try {
      const data = await api.getContest(code);
      setContest(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, [code]);

  const updateTestCase = (idx, field, value) => {
    setProblemForm((f) => {
      const testCases = f.testCases.map((tc, i) => (i === idx ? { ...tc, [field]: value } : tc));
      return { ...f, testCases };
    });
  };

  const addTestCase = () =>
    setProblemForm((f) => ({ ...f, testCases: [...f.testCases, { input: '', output: '', hidden: false }] }));

  const submitProblem = async (e) => {
    e.preventDefault();
    setUploadError('');
    try {
      await api.uploadProblem(code, problemForm);
      setProblemForm(emptyProblem);
      setShowUpload(false);
      await load();
    } catch (err) {
      setUploadError(err.message);
    }
  };

  const leaveContest = async () => {
    setLeaving(true);
    try {
      await api.leaveContest(code);
      navigate('/home');
    } catch (err) {
      setError(err.message);
      setLeaving(false);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen">
        <TopBar />
        <div className="max-w-6xl mx-auto p-6">
          <p className="text-danger text-sm mb-4">{error}</p>
          <button className={secondaryButtonClass} onClick={() => navigate('/home')}>Back to home</button>
        </div>
      </div>
    );
  }

  if (!contest) {
    return (
      <div className="min-h-screen">
        <TopBar />
        <div className="max-w-6xl mx-auto p-6 text-muted text-sm">Loading contest...</div>
      </div>
    );
  }

  const isOwner = user?.id === contest.ownerId;

  return (
    <div className="min-h-screen">
      <TopBar />
      <main className="max-w-6xl mx-auto px-6 py-9">
        <button
          onClick={() => navigate('/home')}
          className="text-muted hover:text-paper text-[13px] font-medium mb-4 inline-flex items-center gap-1.5 transition-colors"
        >
          ← Back to dashboard
        </button>

        <div className="bg-surface border border-line rounded-2xl p-7 mb-6">
          <div className="flex items-start justify-between gap-6 flex-wrap">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2.5 mb-2.5">
                <span
                  className="w-[7px] h-[7px] rounded-full"
                  style={{ background: timing?.ended ? '#b5b5b5' : timing?.live ? '#3ecf8e' : '#c99a00' }}
                />
                <span className="text-[11px] font-semibold tracking-wide uppercase" style={{ color: timing?.ended ? '#8f8f8f' : timing?.live ? '#1a7f46' : '#a86a00' }}>
                  {timing ? (timing.ended ? 'Ended' : timing.live ? 'Live now' : 'Starting soon') : 'Contest'}
                </span>
                <span className="font-mono text-[11px] text-muted bg-black/5 border border-line px-2 py-0.5 rounded-md">
                  {contest.code}
                </span>
              </div>
              <h1 className="text-[27px] font-semibold tracking-tight m-0">{contest.code}</h1>
              <div className="mt-4 flex gap-6 flex-wrap">
                <div>
                  <div className="text-lg font-semibold tabular-nums">{contest.problems.length}</div>
                  <div className="text-[11.5px] text-muted">problems</div>
                </div>
                <div>
                  <div className="text-lg font-semibold tabular-nums">{contest.duration ? `${contest.duration} min` : '—'}</div>
                  <div className="text-[11.5px] text-muted">duration</div>
                </div>
                <div>
                  <div className="text-lg font-semibold tabular-nums">{contest.participants.length}</div>
                  <div className="text-[11.5px] text-muted">participants</div>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-3.5">
              {timing && (
                <div className="text-right bg-paper text-white rounded-xl px-5 py-3.5">
                  <div className="text-[10.5px] text-white/50 uppercase tracking-wide">{timing.label}</div>
                  <div className="font-mono text-2xl font-semibold mt-0.5 tracking-wide">{timing.value}</div>
                </div>
              )}
              {!isOwner && (
                <button className={dangerButtonClass} onClick={leaveContest} disabled={leaving}>
                  {leaving ? 'Leaving...' : 'Leave contest'}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-[17px] font-semibold tracking-tight m-0">Problems</h2>
          {isOwner && (
            <button className={secondaryButtonClass} onClick={() => setShowUpload((v) => !v)}>
              {showUpload ? 'Cancel' : 'Upload problem'}
            </button>
          )}
        </div>

        <div className="flex flex-col gap-3 mb-6">
          {contest.problems.length === 0 && <p className="text-muted text-sm">No problems yet.</p>}
          {contest.problems.map((cp, idx) => {
            const diff = DIFFICULTY_BADGE[cp.problem.difficulty] || DIFFICULTY_BADGE.Easy;
            return (
              <div key={cp.id} className="bg-surface border border-line rounded-xl px-5 py-4.5 flex items-center gap-4.5">
                <div className="w-10 h-10 rounded-[10px] bg-black/5 flex items-center justify-center font-mono text-[17px] font-semibold flex-none">
                  {LETTERS[idx] || cp.order}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2.5">
                    <span className="text-[15px] font-semibold">{cp.problem.title}</span>
                    <span
                      className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border"
                      style={{ color: diff.color, background: diff.bg, borderColor: diff.border }}
                    >
                      {cp.problem.difficulty}
                    </span>
                  </div>
                  <div className="text-xs text-muted mt-0.5">{cp.problem.topic}</div>
                </div>
                <button
                  className="h-9 px-4 bg-paper text-white rounded-lg text-[13px] font-medium hover:opacity-90 transition-opacity flex-none"
                  onClick={() => navigate(`/contest/${code}/problem/${cp.problemId}`)}
                >
                  Solve
                </button>
              </div>
            );
          })}
        </div>

        {isOwner && showUpload && (
          <form onSubmit={submitProblem} className={cardClass}>
            <h2 className="text-base font-semibold mb-4">Upload a problem</h2>
            <label className={labelClass}>
              Title
              <input
                className={inputClass}
                value={problemForm.title}
                onChange={(e) => setProblemForm((f) => ({ ...f, title: e.target.value }))}
                required
              />
            </label>
            <label className={labelClass}>
              Description
              <textarea
                className={`${inputClass} min-h-16 resize-y`}
                value={problemForm.description}
                onChange={(e) => setProblemForm((f) => ({ ...f, description: e.target.value }))}
                required
              />
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className={labelClass}>
                Difficulty
                <select
                  className={inputClass}
                  value={problemForm.difficulty}
                  onChange={(e) => setProblemForm((f) => ({ ...f, difficulty: e.target.value }))}
                >
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
              </label>
              <label className={labelClass}>
                Topic
                <input
                  className={inputClass}
                  value={problemForm.topic}
                  onChange={(e) => setProblemForm((f) => ({ ...f, topic: e.target.value }))}
                  required
                />
              </label>
              <label className={labelClass}>
                Time limit (ms)
                <input
                  type="number"
                  className={inputClass}
                  value={problemForm.timeLimit}
                  onChange={(e) => setProblemForm((f) => ({ ...f, timeLimit: Number(e.target.value) }))}
                />
              </label>
              <label className={labelClass}>
                Memory limit (MB)
                <input
                  type="number"
                  className={inputClass}
                  value={problemForm.memoryLimit}
                  onChange={(e) => setProblemForm((f) => ({ ...f, memoryLimit: Number(e.target.value) }))}
                />
              </label>
            </div>

            <h3 className="text-sm font-medium mt-4 mb-2">Test cases</h3>
            {problemForm.testCases.map((tc, idx) => (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className={labelClass}>
                  Input
                  <textarea
                    className={`${inputClass} min-h-16 resize-y font-mono`}
                    value={tc.input}
                    onChange={(e) => updateTestCase(idx, 'input', e.target.value)}
                    required
                  />
                </label>
                <label className={labelClass}>
                  Expected output
                  <textarea
                    className={`${inputClass} min-h-16 resize-y font-mono`}
                    value={tc.output}
                    onChange={(e) => updateTestCase(idx, 'output', e.target.value)}
                    required
                  />
                </label>
              </div>
            ))}
            <button type="button" className={`${secondaryButtonClass} mb-4`} onClick={addTestCase}>
              Add test case
            </button>

            {uploadError && <p className="text-danger text-sm mb-3">{uploadError}</p>}
            <div>
              <button type="submit" className={buttonClass}>Save problem</button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
