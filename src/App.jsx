import { useState, useEffect, useRef } from 'react';
import { fetchDashboardStats } from './services/sheetsService';
import UkraineMap from './components/UkraineMap';
import './App.css';

const MANAGER_COLORS = [
  { bg: 'linear-gradient(135deg,#6366f1,#8b5cf6)', text: '#fff' },
  { bg: 'linear-gradient(135deg,#06b6d4,#3b82f6)', text: '#fff' },
  { bg: 'linear-gradient(135deg,#f59e0b,#ef4444)', text: '#fff' },
  { bg: 'linear-gradient(135deg,#10b981,#06b6d4)', text: '#fff' },
  { bg: 'linear-gradient(135deg,#ec4899,#8b5cf6)', text: '#fff' },
  { bg: 'linear-gradient(135deg,#f97316,#f59e0b)', text: '#fff' },
  { bg: 'linear-gradient(135deg,#14b8a6,#6366f1)', text: '#fff' },
];

function useCountUp(target, duration = 1200) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!target) return;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(ease * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target]);
  return val;
}

function AnimatedNumber({ value, suffix = '' }) {
  const n = useCountUp(parseFloat(value) || 0);
  return <>{n}{suffix}</>;
}

function Avatar({ name, index }) {
  const initials = name.split(' ').slice(0, 2).map(w => w[0]).join('');
  const color = MANAGER_COLORS[index % MANAGER_COLORS.length];
  return (
    <div className="avatar" style={{ background: color.bg, color: color.text }}>
      {initials}
    </div>
  );
}

function StatCard({ value, label, color, icon, suffix = '' }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), 100); return () => clearTimeout(t); }, []);
  return (
    <div className={`stat-card ${visible ? 'visible' : ''}`} style={{ '--accent': color }}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-value" style={{ color }}>
        <AnimatedNumber value={parseFloat(value)} suffix={suffix} />
      </div>
      <div className="stat-label">{label}</div>
      <div className="stat-glow" style={{ background: color }} />
    </div>
  );
}

const UKRAINE_REGIONS = {
  'Волинська': { x: 90, y: 120 }, 'Рівненська': { x: 120, y: 145 },
  'Житомирська': { x: 160, y: 165 }, 'Київська': { x: 225, y: 165 },
  'Чернігівська': { x: 255, y: 130 }, 'Сумська': { x: 340, y: 148 },
  'Харківська': { x: 390, y: 188 }, 'Полтавська': { x: 330, y: 210 },
  'Черкаська': { x: 258, y: 228 }, 'Кіровоградська': { x: 268, y: 268 },
  'Дніпропетровська': { x: 340, y: 262 }, 'Донецька': { x: 430, y: 268 },
  'Запорізька': { x: 368, y: 308 }, 'Херсонська': { x: 312, y: 342 },
  'Миколаївська': { x: 280, y: 318 }, 'Одеська': { x: 235, y: 358 },
  'Вінницька': { x: 192, y: 228 }, 'Хмельницька': { x: 160, y: 208 },
  'Тернопільська': { x: 132, y: 212 }, 'Чернівецька': { x: 148, y: 268 },
  'Івано-Франківська': { x: 105, y: 232 }, 'Львівська': { x: 88, y: 192 },
  'Закарпатська': { x: 72, y: 252 },
};

function UkraineMap({ regional }) {
  const maxVal = Math.max(...regional.map(r => r.total), 1);
  const regionMap = {};
  regional.forEach(r => { regionMap[r.region] = r; });
  return (
    <div className="map-wrap">
      <svg viewBox="0 0 520 420" className="ukraine-svg">
        {Object.entries(UKRAINE_REGIONS).map(([name, pos]) => {
          const r = regionMap[name];
          const pct = r ? r.total / maxVal : 0;
          const size = 10 + pct * 20;
          const opacity = r ? 0.35 + pct * 0.65 : 0.12;
          const color = `rgba(99,102,241,${opacity})`;
          return (
            <g key={name}>
              <circle cx={pos.x} cy={pos.y} r={size * 1.8} fill={color} opacity={0.25} />
              <circle cx={pos.x} cy={pos.y} r={size} fill={color} stroke={r ? 'rgba(99,102,241,0.7)' : 'rgba(255,255,255,0.1)'} strokeWidth={r ? 1.5 : 0.5} />
              {r && <text x={pos.x} y={pos.y + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">{r.total}</text>}
              {r && <text x={pos.x} y={pos.y + size + 11} textAnchor="middle" fontSize="8" fill="rgba(255,255,255,0.6)">{name.slice(0, 6)}</text>}
            </g>
          );
        })}
      </svg>
      <div className="map-legend">
        <span className="legend-dot" style={{ background: 'rgba(99,102,241,0.2)' }} /> Низька активність
        <span className="legend-dot" style={{ background: 'rgba(99,102,241,0.9)', marginLeft: 16 }} /> Висока активність
      </div>
    </div>
  );
}

function DonutChart({ presentations, agreements, refusals }) {
  const total = presentations + agreements + refusals;
  const r = 68, cx = 88, cy = 88, sw = 16, circ = 2 * Math.PI * r;
  const segs = [
    { val: presentations, color: '#6366f1', label: 'Презентації' },
    { val: agreements, color: '#22c55e', label: 'Домовленості' },
    { val: refusals, color: '#ef4444', label: 'Відмови' },
  ];
  let cumOffset = circ / 4;
  return (
    <div className="donut-wrap">
      <svg width="176" height="176" viewBox="0 0 176 176">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={sw} />
        {segs.map((s, i) => {
          const pct = total > 0 ? s.val / total : 0;
          const dash = pct * circ;
          const el = <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.color} strokeWidth={sw} strokeDasharray={`${dash} ${circ}`} strokeDashoffset={-cumOffset + circ} strokeLinecap="butt" />;
          cumOffset -= dash;
          return el;
        })}
        <text x={cx} y={cx - 8} textAnchor="middle" fill="rgba(255,255,255,0.9)" fontSize="22" fontWeight="700">{total}</text>
        <text x={cx} y={cx + 10} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="9">ВСЬОГО</text>
      </svg>
      <div className="donut-legend">
        {segs.map(s => (
          <div key={s.label} className="donut-item">
            <span className="donut-dot" style={{ background: s.color }} />
            <span className="donut-lbl">{s.label}</span>
            <span className="donut-val">{s.val}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('dashboard');
  const [updated, setUpdated] = useState(null);

  const load = async () => {
    try { setLoading(true); setError(null);
      const stats = await fetchDashboardStats();
      setData(stats); setUpdated(new Date().toLocaleString('uk-UA'));
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  };

  useEffect(() => { load(); const iv = setInterval(load, 300000); return () => clearInterval(iv); }, []);

  const maxRegion = data ? Math.max(...data.regional.map(r => r.total)) : 1;

  return (
    <div className="app">
      <div className="bg-orbs">
        <div className="orb orb1" /><div className="orb orb2" /><div className="orb orb3" />
      </div>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">📊</div>
          <div><div className="brand-title">Аналітика</div><div className="brand-sub">Школи України</div></div>
        </div>
        <nav className="nav">
          {[{id:'dashboard',icon:'▦',label:'Дашборд'},{id:'map',icon:'◎',label:'Карта'},{id:'managers',icon:'◈',label:'Менеджери'},{id:'regions',icon:'◆',label:'Регіони'}].map(n => (
            <button key={n.id} className={`nav-btn ${tab===n.id?'active':''}`} onClick={() => setTab(n.id)}>
              <span className="nav-icon">{n.icon}</span><span className="nav-label">{n.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          {updated && <div className="sync-time">🔄 {updated}</div>}
          <button className="refresh-btn" onClick={load} disabled={loading}>{loading ? '⏳ Завантаження...' : '↻ Оновити'}</button>
        </div>
      </aside>

      <main className="content">
        {loading && !data && <div className="loading-screen"><div className="loader" /><p>Завантаження з Google Sheets...</p></div>}
        {error && <div className="error-box">⚠️ {error} <button onClick={load}>Повторити</button></div>}

        {data && <>
          {tab === 'dashboard' && (
            <div className="page">
              <div className="page-header"><h1 className="page-title">Дашборд</h1><div className="live-badge">● Live</div></div>
              <div className="stats-row">
                <StatCard value={data.totalSchools} label="Всього шкіл" color="#818cf8" icon="🏫" />
                <StatCard value={data.totalPresentations} label="Презентацій" color="#60a5fa" icon="📋" />
                <StatCard value={data.totalAgreements} label="Домовленостей" color="#4ade80" icon="✅" />
                <StatCard value={data.conversion} label="Конверсія" color="#fbbf24" icon="📈" suffix="%" />
              </div>
              <div className="dash-grid">
                <div className="glass-card">
                  <h3 className="card-title">Розподіл по статусах</h3>
                  <DonutChart presentations={data.totalPresentations} agreements={data.totalAgreements} refusals={data.totalRefusals} />
                </div>
                <div className="glass-card wide">
                  <h3 className="card-title">🏆 Топ менеджери</h3>
                  <div className="mgr-list">
                    {[...data.managerStats].sort((a,b)=>b.agreements-a.agreements).map((m,i) => (
                      <div key={m.name} className="mgr-row">
                        <span className="rank-badge">#{i+1}</span>
                        <Avatar name={m.name} index={i} />
                        <div className="mgr-info">
                          <div className="mgr-name">{m.name}</div>
                          <div className="mgr-bar-bg"><div className="mgr-bar-fill" style={{width:`${data.managerStats.length>0?(m.agreements/Math.max(...data.managerStats.map(x=>x.agreements),1))*100:0}%`, background: MANAGER_COLORS[i%MANAGER_COLORS.length].bg}} /></div>
                        </div>
                        <div className="mgr-nums"><span className="mgr-agree">{m.agreements}</span><span className="mgr-total">/ {m.total}</span></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'map' && (
            <div className="page">
              <div className="page-header"><h1 className="page-title">Карта України</h1></div>
              <div className="glass-card full">
                <h3 className="card-title">Охоплення шкіл по регіонах — інтенсивність відповідає кількості шкіл</h3>
                <UkraineMap regional={data.regional} />
              </div>
              <div className="regions-grid">
                {[...data.regional].sort((a,b)=>b.total-a.total).map(r => (
                  <div key={r.region} className="region-chip">
                    <div className="region-chip-name">{r.region}</div>
                    <div className="region-chips-row">
                      <span className="chip blue">{r.prezentatsii} пр.</span>
                      <span className="chip green">{r.domovilenist} дом.</span>
                      <span className="chip red">{r.vidmova} від.</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'managers' && (
            <div className="page">
              <div className="page-header"><h1 className="page-title">Менеджери</h1></div>
              <div className="mgr-cards">
                {[...data.managerStats].sort((a,b)=>b.agreements-a.agreements).map((m,i) => {
                  const conv = m.presentations>0?((m.agreements/m.presentations)*100).toFixed(1):0;
                  const color = MANAGER_COLORS[i%MANAGER_COLORS.length];
                  return (
                    <div key={m.name} className="mgr-card" style={{'--grad':color.bg}}>
                      <div className="mgr-card-stripe" style={{background:color.bg}} />
                      <div className="mgr-card-top"><Avatar name={m.name} index={i} /><div><div className="mgr-card-name">{m.name}</div><div className="mgr-card-rank">#{i+1} по домовленостях</div></div></div>
                      <div className="mgr-card-stats">
                        {[{v:m.total,l:'Шкіл',c:'#818cf8'},{v:m.presentations,l:'Презентацій',c:'#60a5fa'},{v:m.agreements,l:'Домовленостей',c:'#4ade80'},{v:`${conv}%`,l:'Конверсія',c:'#fbbf24'}].map(s=>(
                          <div key={s.l} className="mgr-stat"><div className="mgr-stat-val" style={{color:s.c}}>{s.v}</div><div className="mgr-stat-lbl">{s.l}</div></div>
                        ))}
                      </div>
                      <div className="mgr-progress-bg"><div className="mgr-progress-fill" style={{width:`${conv}%`,background:color.bg}} /></div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'regions' && (
            <div className="page">
              <div className="page-header"><h1 className="page-title">Регіони</h1></div>
              <div className="glass-card full">
                <div className="regions-legend">
                  <span><span className="dot" style={{background:'#6366f1'}} /> Презентації</span>
                  <span><span className="dot" style={{background:'#22c55e'}} /> Домовленості</span>
                  <span><span className="dot" style={{background:'#ef4444'}} /> Відмови</span>
                </div>
                {[...data.regional].sort((a,b)=>b.total-a.total).map(r => (
                  <div key={r.region} className="region-row">
                    <div className="region-name">{r.region}</div>
                    <div className="region-bars">
                      <div className="rbar" style={{width:`${(r.prezentatsii/maxRegion)*100}%`,background:'#6366f1'}} />
                      <div className="rbar" style={{width:`${(r.domovilenist/maxRegion)*100}%`,background:'#22c55e'}} />
                      <div className="rbar" style={{width:`${(r.vidmova/maxRegion)*100}%`,background:'#ef4444'}} />
                    </div>
                    <div className="region-total">{r.total}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>}
      </main>
    </div>
  );
}
