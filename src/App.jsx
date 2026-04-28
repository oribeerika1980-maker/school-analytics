import { useState, useEffect } from 'react';
import { fetchDashboardStats } from './services/sheetsService';
import './App.css';

const STATUS_COLORS = {
  'Проведено презентацію': '#6366f1',
  'Домовленість': '#22c55e',
  'Відмова': '#ef4444',
};

function StatCard({ value, label, color }) {
  return (
    <div className="stat-card">
      <div className="stat-value" style={{ color }}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function RegionBar({ region, prezentatsii, domovilenist, vidmova, total, maxTotal }) {
  const pct = (v) => maxTotal > 0 ? (v / maxTotal) * 100 : 0;
  return (
    <div className="region-row">
      <div className="region-name">{region}</div>
      <div className="region-bar-wrap">
        <div className="region-bar" style={{ width: `${pct(prezentatsii)}%`, background: '#6366f1' }} title={`Презентації: ${prezentatsii}`} />
        <div className="region-bar" style={{ width: `${pct(domovilenist)}%`, background: '#22c55e' }} title={`Домовленості: ${domovilenist}`} />
        <div className="region-bar" style={{ width: `${pct(vidmova)}%`, background: '#ef4444' }} title={`Відмова: ${vidmova}`} />
      </div>
      <div className="region-total">{total}</div>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const stats = await fetchDashboardStats();
      setData(stats);
      setLastUpdated(new Date().toLocaleString('uk-UA'));
    } catch (e) {
      setError('Помилка завантаження даних: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // Auto-refresh every 5 minutes
    const interval = setInterval(loadData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const maxTotal = data ? Math.max(...data.regional.map(r => r.total)) : 1;

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <span className="logo">📊</span>
          <div>
            <h1>Аналітика Шкіл України</h1>
            <p className="subtitle">Платформа для відстеження роботи менеджерів по школах України</p>
          </div>
        </div>
        <div className="header-right">
          {lastUpdated && <span className="updated">🔄 Оновлено: {lastUpdated}</span>}
          <button className="refresh-btn" onClick={loadData} disabled={loading}>
            {loading ? '⏳' : '🔄'} Оновити
          </button>
        </div>
      </header>

      <nav className="tabs">
        {[
          { id: 'dashboard', label: '📊 Дашборд' },
          { id: 'regions', label: '🗺️ Регіони' },
          { id: 'managers', label: '👥 Менеджери' },
        ].map(tab => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="main">
        {loading && (
          <div className="loading">
            <div className="spinner" />
            <p>Завантаження даних з Google Sheets...</p>
          </div>
        )}

        {error && (
          <div className="error">
            <p>⚠️ {error}</p>
            <button onClick={loadData}>Спробувати знову</button>
          </div>
        )}

        {!loading && !error && data && (
          <>
            {activeTab === 'dashboard' && (
              <div className="dashboard">
                <div className="stats-grid">
                  <StatCard value={data.totalSchools} label="ВСЬОГО ШКІЛ" color="#6366f1" />
                  <StatCard value={data.totalPresentations} label="ПРЕЗЕНТАЦІЙ ПРОВЕДЕНО" color="#3b82f6" />
                  <StatCard value={data.totalAgreements} label="ДОМОВЛЕНОСТЕЙ" color="#22c55e" />
                  <StatCard value={`${data.conversion}%`} label="КОНВЕРСІЯ" color="#f59e0b" />
                </div>

                <div className="cards-row">
                  <div className="card">
                    <h3>📊 Розподіл по статусах</h3>
                    <div className="pie-legend">
                      <div className="legend-item">
                        <span className="dot" style={{ background: '#6366f1' }} />
                        Презентації: <b>{data.totalPresentations}</b>
                      </div>
                      <div className="legend-item">
                        <span className="dot" style={{ background: '#22c55e' }} />
                        Домовленості: <b>{data.totalAgreements}</b>
                      </div>
                      <div className="legend-item">
                        <span className="dot" style={{ background: '#ef4444' }} />
                        Відмови: <b>{data.totalRefusals}</b>
                      </div>
                    </div>
                    <div className="bar-visual">
                      {[
                        { v: data.totalPresentations, c: '#6366f1' },
                        { v: data.totalAgreements, c: '#22c55e' },
                        { v: data.totalRefusals, c: '#ef4444' },
                      ].map(({ v, c }, i) => (
                        <div key={i} style={{
                          height: `${Math.max(10, (v / data.totalSchools) * 200)}px`,
                          background: c, borderRadius: 8, flex: 1, margin: '0 4px',
                          display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
                          paddingBottom: 8, color: '#fff', fontWeight: 700
                        }}>{v}</div>
                      ))}
                    </div>
                  </div>

                  <div className="card">
                    <h3>🏆 Топ менеджери</h3>
                    <div className="manager-list">
                      {[...data.managerStats]
                        .sort((a, b) => b.agreements - a.agreements)
                        .slice(0, 5)
                        .map((m, i) => (
                          <div key={m.name} className="manager-row">
                            <span className="rank">#{i + 1}</span>
                            <span className="mgr-name">{m.name.split(' ')[0]}</span>
                            <span className="mgr-agreements" style={{ color: '#22c55e' }}>✅ {m.agreements}</span>
                            <span className="mgr-total">/ {m.total}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'regions' && (
              <div className="card">
                <h3>📍 Результати по регіонах</h3>
                <div className="legend-row">
                  <span><span className="dot" style={{ background: '#6366f1' }} /> Презентації</span>
                  <span><span className="dot" style={{ background: '#22c55e' }} /> Домовленості</span>
                  <span><span className="dot" style={{ background: '#ef4444' }} /> Відмови</span>
                </div>
                <div className="regions-list">
                  {[...data.regional]
                    .sort((a, b) => b.total - a.total)
                    .map(r => (
                      <RegionBar key={r.region} {...r} maxTotal={maxTotal} />
                    ))}
                </div>
              </div>
            )}

            {activeTab === 'managers' && (
              <div className="card">
                <h3>👥 Статистика менеджерів</h3>
                <table className="managers-table">
                  <thead>
                    <tr>
                      <th>Менеджер</th>
                      <th>Всього</th>
                      <th style={{ color: '#6366f1' }}>Презентації</th>
                      <th style={{ color: '#22c55e' }}>Домовленості</th>
                      <th style={{ color: '#ef4444' }}>Відмови</th>
                      <th style={{ color: '#f59e0b' }}>Конверсія</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...data.managerStats]
                      .sort((a, b) => b.agreements - a.agreements)
                      .map(m => (
                        <tr key={m.name}>
                          <td>{m.name}</td>
                          <td><b>{m.total}</b></td>
                          <td>{m.presentations}</td>
                          <td><b style={{ color: '#22c55e' }}>{m.agreements}</b></td>
                          <td style={{ color: '#ef4444' }}>{m.refusals}</td>
                          <td>
                            {m.presentations > 0
                              ? `${((m.agreements / m.presentations) * 100).toFixed(1)}%`
                              : '—'}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
