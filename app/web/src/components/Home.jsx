import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import TopBar from './TopBar';

// TODO(api): everything below is placeholder data until the backing endpoints exist.
// See the endpoint list shared alongside this change for what's needed to replace it.

const STATS = [
  { label: 'Problems solved', value: '247', unit: '/ 3.2k', icon: '◉', delta: '+12', deltaNote: 'this week', tone: 'pos' },
  { label: 'Accuracy', value: '68.4', unit: '%', icon: '◑', delta: '+2.1%', deltaNote: 'vs last month', tone: 'pos' },
  { label: 'Submissions', value: '1,284', unit: 'total', icon: '↑', delta: '24', deltaNote: 'today', tone: 'neutral' },
  { label: 'Contests attended', value: '18', unit: '', icon: '☗', delta: 'Top 11%', deltaNote: 'percentile', tone: 'neutral' },
];

const SUB_STATUS = {
  ac: { status: 'Accepted', statusColor: '#1a7f46', dot: '#1a7f46' },
  wa: { status: 'Wrong Answer', statusColor: '#c0362c', dot: '#c0362c' },
  tle: { status: 'Time Limit Exceeded', statusColor: '#a86a00', dot: '#c99a00' },
};

const SUBMISSIONS = [
  { title: 'Two Sum', lang: 'Python', runtime: '42 ms', when: '2m ago', ...SUB_STATUS.ac },
  { title: 'Median of Two Sorted Arrays', lang: 'C++', runtime: '—', when: '18m ago', ...SUB_STATUS.wa },
  { title: 'Valid Parentheses', lang: 'Java', runtime: '8 ms', when: '1h ago', ...SUB_STATUS.ac },
  { title: 'Trapping Rain Water', lang: 'Python', runtime: '—', when: '3h ago', ...SUB_STATUS.tle },
  { title: 'Course Schedule', lang: 'C++', runtime: '16 ms', when: 'Yesterday', ...SUB_STATUS.ac },
];

const CONTEST_TAGS = {
  registered: { tag: 'Registered', tagColor: '#1a7f46', tagBg: '#eaf6ee', tagBorder: '#cfe9d8' },
  open: { tag: 'Open', tagColor: '#0a0a0a', tagBg: '#f4f4f4', tagBorder: '#e5e5e5' },
  soon: { tag: 'Soon', tagColor: '#8f8f8f', tagBg: '#fafafa', tagBorder: '#eeeeee' },
};

const UPCOMING_CONTESTS = [
  { mon: 'Jul', day: '11', title: 'Weekly Arena #128', meta: 'Sat · 8:00 PM · 90 min', ...CONTEST_TAGS.registered },
  { mon: 'Jul', day: '13', title: 'IIIT Agartala Sprint', meta: 'Sun · 6:00 PM · 120 min', ...CONTEST_TAGS.open },
  { mon: 'Jul', day: '19', title: "Beginner's Cup #12", meta: 'Sat · 5:00 PM · 60 min', ...CONTEST_TAGS.soon },
];

const DIFFICULTY = [
  { label: 'Easy', solved: 120, total: 812, pct: '14.8%', fill: '#0a0a0a' },
  { label: 'Medium', solved: 98, total: 1710, pct: '5.7%', fill: '#5a5a5a' },
  { label: 'Hard', solved: 29, total: 712, pct: '4.1%', fill: '#9a9a9a' },
];

function buildHeatmap() {
  const shades = ['#ebebeb', '#c9c9c9', '#9a9a9a', '#5a5a5a', '#0a0a0a'];
  const cells = [];
  let total = 0;
  let seed = 7;
  for (let i = 0; i < 126; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    const r = (seed >> 16) % 100;
    let lvl = 0;
    if (r > 55) lvl = 1;
    if (r > 74) lvl = 2;
    if (r > 88) lvl = 3;
    if (r > 96) lvl = 4;
    total += lvl * 2;
    cells.push({ color: shades[lvl] });
  }
  return { cells, total };
}

const { cells: HEATMAP, total: ACTIVITY_TOTAL } = buildHeatmap();

const card = { background: '#fff', border: '1px solid #ebebeb', borderRadius: 12, overflow: 'hidden' };
const sectionHeader = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '16px 20px',
  borderBottom: '1px solid #f0f0f0',
};
const sectionTitle = { margin: 0, fontSize: 15, fontWeight: 600, letterSpacing: '-0.2px' };
const link = { textDecoration: 'none', fontSize: 12.5, color: '#666', fontWeight: 500 };

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [createCode, setCreateCode] = useState('');
  const [problemCount, setProblemCount] = useState(1);
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const createContest = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.createContest({ code: createCode, problemCount: Number(problemCount) });
      navigate(`/contest/${createCode}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const joinContest = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.getContest(joinCode);
      try {
        await api.joinContest(joinCode);
      } catch (_) {
        // already a participant is fine
      }
      navigate(`/contest/${joinCode}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#fbfbfb', fontFamily: "'Geist',-apple-system,system-ui,sans-serif", color: '#0a0a0a', fontSize: 14, lineHeight: 1.5 }}>
      <TopBar />

      <main style={{ maxWidth: 1240, margin: '0 auto', padding: '36px 24px 64px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 24, marginBottom: 28, flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: 600, letterSpacing: '-0.6px' }}>Welcome back, {user?.username}</h1>
            <p style={{ margin: '6px 0 0', color: '#666', fontSize: 14 }}>Here's how your practice is going this week.</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 34, padding: '0 12px', background: '#fff', border: '1px solid #ebebeb', borderRadius: 8 }}>
              <span style={{ fontFamily: "'Geist Mono',monospace", fontSize: 13 }}>🔥</span>
              <span style={{ fontSize: 13, fontWeight: 500 }}>14-day streak</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 34, padding: '0 12px', background: '#0a0a0a', color: '#fff', borderRadius: 8 }}>
              <span style={{ fontSize: 11, color: '#a3a3a3' }}>Global rank</span>
              <span style={{ fontFamily: "'Geist Mono',monospace", fontSize: 13, fontWeight: 600 }}>#342</span>
            </div>
          </div>
        </div>

        <section style={{ ...card, marginBottom: 24 }}>
          <div style={sectionHeader}>
            <h2 style={sectionTitle}>Quick actions</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
            <form onSubmit={createContest} style={{ padding: '18px 20px', borderRight: '1px solid #f0f0f0' }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Create a contest</div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <input
                  placeholder="Contest code"
                  value={createCode}
                  onChange={(e) => setCreateCode(e.target.value)}
                  required
                  style={{ flex: '1 1 140px', height: 36, padding: '0 12px', border: '1px solid #e2e2e2', borderRadius: 8, fontSize: 13, fontFamily: 'inherit' }}
                />
                <input
                  type="number"
                  min="1"
                  value={problemCount}
                  onChange={(e) => setProblemCount(e.target.value)}
                  style={{ width: 90, height: 36, padding: '0 12px', border: '1px solid #e2e2e2', borderRadius: 8, fontSize: 13, fontFamily: 'inherit' }}
                />
                <button
                  type="submit"
                  disabled={busy}
                  style={{ height: 36, padding: '0 16px', background: '#0a0a0a', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer', opacity: busy ? 0.5 : 1, fontFamily: 'inherit' }}
                >
                  Create
                </button>
              </div>
            </form>
            <form onSubmit={joinContest} style={{ padding: '18px 20px' }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Join a contest</div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <input
                  placeholder="Contest code"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  required
                  style={{ flex: '1 1 140px', height: 36, padding: '0 12px', border: '1px solid #e2e2e2', borderRadius: 8, fontSize: 13, fontFamily: 'inherit' }}
                />
                <button
                  type="submit"
                  disabled={busy}
                  style={{ height: 36, padding: '0 16px', background: '#fff', color: '#0a0a0a', border: '1px solid #e2e2e2', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer', opacity: busy ? 0.5 : 1, fontFamily: 'inherit' }}
                >
                  Join
                </button>
              </div>
            </form>
          </div>
          {error && <p style={{ margin: 0, padding: '0 20px 16px', color: '#c0362c', fontSize: 13 }}>{error}</p>}
        </section>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }}>
          {STATS.map((stat) => (
            <div key={stat.label} style={{ background: '#fff', border: '1px solid #ebebeb', borderRadius: 12, padding: '18px 18px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 12.5, color: '#8f8f8f', fontWeight: 500 }}>{stat.label}</span>
                <span style={{ fontFamily: "'Geist Mono',monospace", fontSize: 12, color: '#c0c0c0' }}>{stat.icon}</span>
              </div>
              <div style={{ marginTop: 12, display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-1px', fontVariantNumeric: 'tabular-nums' }}>{stat.value}</span>
                <span style={{ fontSize: 13, color: '#a3a3a3', fontWeight: 500 }}>{stat.unit}</span>
              </div>
              <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    fontSize: 11.5,
                    fontWeight: 600,
                    color: stat.tone === 'pos' ? '#1a7f46' : '#666',
                    background: stat.tone === 'pos' ? '#eaf6ee' : '#f2f2f2',
                    padding: '2px 7px',
                    borderRadius: 20,
                  }}
                >
                  {stat.delta}
                </span>
                <span style={{ fontSize: 11.5, color: '#a3a3a3' }}>{stat.deltaNote}</span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.55fr 1fr', gap: 24 }}>
          <section style={card}>
            <div style={sectionHeader}>
              <h2 style={sectionTitle}>Recent submissions</h2>
              <a href="#" style={link}>View all →</a>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto auto', padding: '9px 20px', borderBottom: '1px solid #f4f4f4', fontSize: 11, color: '#a3a3a3', fontWeight: 600, letterSpacing: '0.3px', textTransform: 'uppercase' }}>
              <span>Problem</span>
              <span style={{ textAlign: 'right', paddingRight: 20 }}>Lang</span>
              <span style={{ textAlign: 'right', paddingRight: 20 }}>Runtime</span>
              <span style={{ textAlign: 'right' }}>When</span>
            </div>
            {SUBMISSIONS.map((sub) => (
              <div key={sub.title} style={{ display: 'grid', gridTemplateColumns: '1fr auto auto auto', alignItems: 'center', padding: '13px 20px', borderBottom: '1px solid #f6f6f6' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: sub.dot, flex: 'none' }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sub.title}</div>
                    <div style={{ fontSize: 11.5, fontWeight: 500, color: sub.statusColor, marginTop: 1 }}>{sub.status}</div>
                  </div>
                </div>
                <span style={{ textAlign: 'right', paddingRight: 20, fontFamily: "'Geist Mono',monospace", fontSize: 12, color: '#666' }}>{sub.lang}</span>
                <span style={{ textAlign: 'right', paddingRight: 20, fontFamily: "'Geist Mono',monospace", fontSize: 12, color: '#666' }}>{sub.runtime}</span>
                <span style={{ textAlign: 'right', fontSize: 12, color: '#a3a3a3', whiteSpace: 'nowrap' }}>{sub.when}</span>
              </div>
            ))}
          </section>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <section style={card}>
              <div style={sectionHeader}>
                <h2 style={sectionTitle}>Upcoming contests</h2>
                <a href="#" style={link}>Browse</a>
              </div>
              {UPCOMING_CONTESTS.map((c) => (
                <div key={c.title} style={{ padding: '14px 20px', borderBottom: '1px solid #f6f6f6', display: 'flex', gap: 13, alignItems: 'center' }}>
                  <div style={{ width: 44, height: 44, borderRadius: 9, background: '#f5f5f5', border: '1px solid #ededed', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 'none', lineHeight: 1 }}>
                    <span style={{ fontSize: 9, color: '#a3a3a3', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{c.mon}</span>
                    <span style={{ fontSize: 17, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{c.day}</span>
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.title}</div>
                    <div style={{ fontSize: 11.5, color: '#8f8f8f', marginTop: 2 }}>{c.meta}</div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 600, color: c.tagColor, background: c.tagBg, border: `1px solid ${c.tagBorder}`, padding: '3px 9px', borderRadius: 20, whiteSpace: 'nowrap', flex: 'none' }}>
                    {c.tag}
                  </span>
                </div>
              ))}
            </section>

            <section style={card}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid #f0f0f0' }}>
                <h2 style={sectionTitle}>Progress by difficulty</h2>
              </div>
              <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                {DIFFICULTY.map((d) => (
                  <div key={d.label}>
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 7 }}>
                      <span style={{ fontSize: 13, fontWeight: 500 }}>{d.label}</span>
                      <span style={{ fontFamily: "'Geist Mono',monospace", fontSize: 12, color: '#8f8f8f' }}>
                        <span style={{ color: '#0a0a0a', fontWeight: 600 }}>{d.solved}</span> / {d.total}
                      </span>
                    </div>
                    <div style={{ height: 7, borderRadius: 20, background: '#f0f0f0', overflow: 'hidden' }}>
                      <div style={{ height: '100%', borderRadius: 20, background: d.fill, width: d.pct }} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        <section style={{ ...card, marginTop: 24 }}>
          <div style={sectionHeader}>
            <div>
              <h2 style={sectionTitle}>Activity</h2>
              <p style={{ margin: '4px 0 0', fontSize: 12.5, color: '#8f8f8f' }}>{ACTIVITY_TOTAL} submissions in the last 18 weeks</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#a3a3a3' }}>
              <span>Less</span>
              {['#ebebeb', '#c9c9c9', '#9a9a9a', '#5a5a5a', '#0a0a0a'].map((c) => (
                <span key={c} style={{ width: 11, height: 11, borderRadius: 3, background: c }} />
              ))}
              <span>More</span>
            </div>
          </div>
          <div style={{ padding: 20, overflowX: 'auto' }}>
            <div style={{ display: 'grid', gridTemplateRows: 'repeat(7,13px)', gridAutoFlow: 'column', gridAutoColumns: '13px', gap: 4, width: 'max-content' }}>
              {HEATMAP.map((cell, i) => (
                <div key={i} style={{ width: 13, height: 13, borderRadius: 3, background: cell.color }} />
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
