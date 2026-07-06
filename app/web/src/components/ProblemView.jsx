import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { api } from '../api';
import TopBar from './TopBar';
import { secondaryButtonClass, verdictClass } from '../ui/styles';

const DEFAULT_CODE = `#include <iostream>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    cout << a + b << endl;
    return 0;
}
`;

const DIFFICULTY_BADGE = {
  Easy: { color: '#555', bg: '#f4f4f4', border: '#eaeaea' },
  Medium: { color: '#0a0a0a', bg: '#e8e8e8', border: '#dcdcdc' },
  Hard: { color: '#fff', bg: '#0a0a0a', border: '#0a0a0a' },
};

export default function ProblemView() {
  const { code, problemId } = useParams();
  const navigate = useNavigate();

  const [problem, setProblem] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [editorCode, setEditorCode] = useState(DEFAULT_CODE);
  const [status, setStatus] = useState('idle'); // idle | queued | done
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [submissions, setSubmissions] = useState([]);
  const pollRef = useRef(null);

  const loadProblem = async () => {
    try {
      const contest = await api.getContest(code);
      const cp = contest.problems.find((p) => p.problemId === Number(problemId));
      if (!cp) {
        setLoadError('Problem not found in this contest');
        return;
      }
      setProblem(cp.problem);
    } catch (err) {
      setLoadError(err.message);
    }
  };

  const loadSubmissions = async () => {
    try {
      const { submissions } = await api.listSubmissions(code, problemId);
      setSubmissions(submissions);
    } catch (_) {
      // ignore, contest may not allow listing yet
    }
  };

  useEffect(() => {
    loadProblem();
    loadSubmissions();
    return () => clearInterval(pollRef.current);
  }, [code, problemId]);

  const pollJob = (jobId) => {
    clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      try {
        const job = await api.getJob(jobId);
        if (job.state === 'completed' || job.state === 'failed') {
          clearInterval(pollRef.current);
          setStatus('done');
          setResult(job.return || { verdict: job.state === 'failed' ? 'Judge Error' : 'Unknown' });
          loadSubmissions();
        }
      } catch (err) {
        clearInterval(pollRef.current);
        setStatus('done');
        setError(err.message);
      }
    }, 1000);
  };

  const run = async () => {
    setError('');
    setResult(null);
    setStatus('queued');
    try {
      const { jobId } = await api.runCode(code, problemId, { userCode: editorCode, language: 'cpp' });
      pollJob(jobId);
    } catch (err) {
      setStatus('idle');
      setError(err.message);
    }
  };

  const submit = async () => {
    setError('');
    setResult(null);
    setStatus('queued');
    try {
      const { jobId } = await api.submitCode(code, problemId, { userCode: editorCode, language: 'cpp' });
      pollJob(jobId);
    } catch (err) {
      setStatus('idle');
      setError(err.message);
    }
  };

  if (loadError) {
    return (
      <div className="min-h-screen">
        <TopBar />
        <div className="max-w-6xl mx-auto p-6">
          <p className="text-danger text-sm mb-4">{loadError}</p>
          <button className={secondaryButtonClass} onClick={() => navigate(`/contest/${code}`)}>Back to problems</button>
        </div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="min-h-screen">
        <TopBar />
        <div className="max-w-6xl mx-auto p-6 text-muted text-sm">Loading problem...</div>
      </div>
    );
  }

  const diff = DIFFICULTY_BADGE[problem.difficulty] || DIFFICULTY_BADGE.Easy;
  const visibleCases = problem.TestCases.filter((tc) => !tc.hidden);

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <TopBar />
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-3.5 p-3.5">
        <section className="bg-surface border border-line rounded-xl flex flex-col min-h-0 overflow-hidden">
          <div className="flex items-center gap-2 px-3 py-2 border-b border-line">
            <button className={secondaryButtonClass} onClick={() => navigate(`/contest/${code}`)}>
              ← Back to problems
            </button>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto px-6 py-6">
            <div className="flex items-center gap-3 mb-1.5">
              <h1 className="text-[21px] font-semibold tracking-tight m-0">{problem.title}</h1>
              <span
                className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border"
                style={{ color: diff.color, background: diff.bg, borderColor: diff.border }}
              >
                {problem.difficulty}
              </span>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted mb-5">
              <span>Topic: {problem.topic}</span>
              <span>Time limit {problem.timeLimit}ms</span>
              <span>Memory limit {problem.memoryLimit}MB</span>
            </div>

            <p className="text-[14px] text-[#333] whitespace-pre-wrap mb-5">{problem.statement}</p>

            {visibleCases.length > 0 && (
              <div className="mb-4">
                <div className="text-sm font-semibold mb-2">Sample test cases</div>
                <div className="flex flex-col gap-3">
                  {visibleCases.map((tc, idx) => (
                    <div key={tc.id} className="bg-ink border border-line rounded-lg px-3.5 py-3 font-mono text-[12.5px] text-[#333] leading-relaxed" style={{ borderLeft: '3px solid #d5d5d5' }}>
                      <div className="mb-1"><span className="text-muted">Case {idx + 1} · Input:</span></div>
                      <pre className="m-0 whitespace-pre-wrap">{tc.input}</pre>
                      <div className="mt-2 mb-1"><span className="text-muted">Expected output:</span></div>
                      <pre className="m-0 whitespace-pre-wrap">{tc.output}</pre>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="flex flex-col min-h-0 gap-3.5">
          <div className="flex-1 min-h-0 bg-[#0e0e0e] border border-[#1e1e1e] rounded-xl flex flex-col overflow-hidden">
            <div className="flex items-center gap-2.5 px-3 py-2 border-b border-[#1e1e1e]">
              <span className="h-8 flex items-center px-3 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg text-[#e4e4e4] text-[12.5px] font-medium">
                C++
              </span>
              <span className="font-mono text-xs text-[#6b6b6b]">main.cpp</span>
              <div className="ml-auto flex items-center gap-2">
                <button
                  onClick={run}
                  disabled={status === 'queued'}
                  className="h-8 px-3.5 bg-[#1f1f1f] border border-[#2f2f2f] rounded-lg text-white text-[12.5px] font-medium disabled:opacity-40 hover:bg-[#2a2a2a] transition-colors"
                >
                  ▶ Run
                </button>
                <button
                  onClick={submit}
                  disabled={status === 'queued'}
                  className="h-8 px-4 bg-white border-none rounded-lg text-[#0a0a0a] text-[12.5px] font-semibold disabled:opacity-40 hover:bg-[#e6e6e6] transition-colors"
                >
                  Submit
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-0">
              <Editor
                height="100%"
                language="cpp"
                theme="vs-dark"
                value={editorCode}
                onChange={(value) => setEditorCode(value ?? '')}
                options={{ minimap: { enabled: false }, fontSize: 13, scrollBeyondLastLine: false }}
              />
            </div>
          </div>

          <div className="h-[220px] bg-surface border border-line rounded-xl flex flex-col overflow-hidden flex-none">
            <div className="flex items-center gap-2 px-3 py-1.5 border-b border-line">
              <span className="text-[12.5px] font-semibold px-2 py-1">Result</span>
              {status === 'queued' && <span className="text-[12px] text-muted ml-auto pr-2">Judging...</span>}
              {result && (
                <span className={`text-[12px] font-semibold ml-auto pr-2 ${verdictClass(result.verdict)}`}>
                  {result.verdict}
                </span>
              )}
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3.5">
              {!result && status !== 'queued' && (
                <div className="font-mono text-[12.5px] text-[#555] leading-relaxed">
                  Hit <b className="text-[#333]">Run</b> to evaluate against sample cases, or <b className="text-[#333]">Submit</b> to score against the full suite.
                </div>
              )}
              {result && (
                <p className={`font-semibold text-sm ${verdictClass(result.verdict)}`}>
                  {result.verdict}
                  {result.stderr ? `: ${result.stderr}` : ''}
                </p>
              )}
              {error && <p className="text-danger text-sm">{error}</p>}

              {submissions.length > 0 && (
                <div className="mt-4 pt-3 border-t border-line">
                  <div className="text-xs font-semibold text-muted uppercase tracking-wide mb-2">Your submissions</div>
                  <ul className="list-none p-0 text-sm space-y-1">
                    {submissions.map((s) => (
                      <li key={s.id} className="text-muted flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full ${verdictClass(s.verdict) === 'text-success' ? 'bg-success' : verdictClass(s.verdict) === 'text-danger' ? 'bg-danger' : 'bg-muted'}`} />
                        #{s.id} · <span className={verdictClass(s.verdict)}>{s.verdict}</span> ·{' '}
                        {new Date(s.submittedAt).toLocaleTimeString()}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
