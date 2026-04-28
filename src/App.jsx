import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import UkraineMap from './components/UkraineMap';
import ManagerRatings from './components/ManagerRatings';
import RegionalStats from './components/RegionalStats';
import axios from 'axios';
import './App.css';

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Читаємо дані з Google Sheets
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3600000); // Оновлюємо щогодини
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // URL вашої публічної Google Sheets (експортована як CSV)
      const SPREADSHEET_ID = '1xUe-SaUFlFA3mRkcRJBZS7pkZN_MPD5OyAoao7T4wDk';
      const SHEET_ID = 'DASHBOARD_DATA';
      
      // Альтернативно читаємо з GitHub або локального JSON
      // На Vercel можна використати GitHub API для читання файлу
      
      // Для тестування використовуємо mock дані
      const mockData = generateMockData();
      setData(mockData);
      setLastUpdate(new Date());
      
    } catch (err) {
      console.error('Помилка при завантаженні даних:', err);
      setError(err.message);
      // Використовуємо mock дані при помилці
      setData(generateMockData());
    } finally {
      setLoading(false);
    }
  };

  // Mock дані для демонстрації
  const generateMockData = () => ({
    timestamp: new Date().toISOString(),
    regions: [
      { oblast: 'Дніпропетровська', 'Проведено презентацію': 74, 'Домовленість': 12, 'Відмова': 8, total: 94 },
      { oblast: 'Київська', 'Проведено презентацію': 67, 'Домовленість': 15, 'Відмова': 10, total: 92 },
      { oblast: 'Львівська', 'Проведено презентацію': 34, 'Домовленість': 8, 'Відмова': 6, total: 48 },
      { oblast: 'Харківська', 'Проведено презентацію': 21, 'Домовленість': 5, 'Відмова': 4, total: 30 },
      { oblast: 'Чернівецька', 'Проведено презентацію': 42, 'Домовленість': 10, 'Відмова': 5, total: 57 },
      { oblast: 'Чернігівська', 'Проведено презентацію': 32, 'Домовленість': 8, 'Відмова': 3, total: 43 },
      { oblast: 'Тернопільська', 'Проведено презентацію': 25, 'Домовленість': 6, 'Відмова': 2, total: 33 },
      { oblast: 'Волинська', 'Проведено презентацію': 24, 'Домовленість': 5, 'Відмова': 3, total: 32 },
    ],
    managers: [
      { manager: 'Арсен Рудавський', 'Проведено презентацію': 45, 'Домовленість': 12, 'Відмова': 5, total: 62, conversionRate: '72.6%', agreementRate: '19.4%' },
      { manager: 'Марія Гусєва', 'Проведено презентацію': 38, 'Домовленість': 10, 'Відмова': 6, total: 54, conversionRate: '70.4%', agreementRate: '18.5%' },
      { manager: 'Марія Лукій', 'Проведено презентацію': 35, 'Домовленість': 9, 'Відмова': 4, total: 48, conversionRate: '72.9%', agreementRate: '18.8%' },
      { manager: 'Єлизавета Андрієнко', 'Проведено презентацію': 28, 'Домовленість': 8, 'Відмова': 5, total: 41, conversionRate: '68.3%', agreementRate: '19.5%' },
      { manager: 'Богдана Меженська', 'Проведено презентацію': 32, 'Домовленість': 7, 'Відмова': 6, total: 45, conversionRate: '71.1%', agreementRate: '15.6%' },
      { manager: 'Діана Тивонюк', 'Проведено презентацію': 30, 'Домовленість': 8, 'Відмова': 4, total: 42, conversionRate: '71.4%', agreementRate: '19.0%' },
      { manager: 'Юлія Каптановська', 'Проведено презентацію': 27, 'Домовленість': 6, 'Відмова': 3, total: 36, conversionRate: '75.0%', agreementRate: '16.7%' },
    ]
  });

  if (loading && !data) {
    return (
      <div className="app loading">
        <div className="spinner"></div>
        <p>Завантаження даних...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="app error">
        <h2>⚠️ Помилка</h2>
        <p>{error}</p>
        <button onClick={fetchData}>Спробувати знову</button>
      </div>
    );
  }

  const totalSchools = data?.regions.reduce((sum, r) => sum + r.total, 0) || 0;
  const totalPresentations = data?.regions.reduce((sum, r) => sum + r['Проведено презентацію'], 0) || 0;
  const totalAgreements = data?.regions.reduce((sum, r) => sum + r['Домовленість'], 0) || 0;
  const conversionRate = totalSchools > 0 ? ((totalPresentations / totalSchools) * 100).toFixed(1) : 0;

  const pieData = [
    { name: 'Презентації', value: totalPresentations, color: '#10b981' },
    { name: 'Домовленості', value: totalAgreements, color: '#3b82f6' },
    { name: 'Відмови', value: totalSchools - totalPresentations - totalAgreements, color: '#ef4444' },
  ];

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>📊 Аналітика Шкіл України</h1>
          <p>Платформа для відстеження роботи менеджерів</p>
        </div>
        <div className="header-meta">
          <span className="last-update">
            🔄 Оновлено: {lastUpdate.toLocaleString('uk-UA')}
          </span>
        </div>
      </header>

      <nav className="tabs">
        <button 
          className={`tab ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          📈 Дашборд
        </button>
        <button 
          className={`tab ${activeTab === 'map' ? 'active' : ''}`}
          onClick={() => setActiveTab('map')}
        >
          🗺️ Карта
        </button>
        <button 
          className={`tab ${activeTab === 'managers' ? 'active' : ''}`}
          onClick={() => setActiveTab('managers')}
        >
          👥 Менеджери
        </button>
        <button 
          className={`tab ${activeTab === 'regions' ? 'active' : ''}`}
          onClick={() => setActiveTab('regions')}
        >
          🏛️ Регіони
        </button>
      </nav>

      <main className="content">
        {/* ===== ДАШБОРД ===== */}
        {activeTab === 'dashboard' && (
          <section className="dashboard">
            <div className="metrics">
              <div className="metric-card primary">
                <div className="metric-value">{totalSchools}</div>
                <div className="metric-label">Всього шкіл</div>
              </div>
              <div className="metric-card success">
                <div className="metric-value">{totalPresentations}</div>
                <div className="metric-label">Презентацій проведено</div>
              </div>
              <div className="metric-card info">
                <div className="metric-value">{totalAgreements}</div>
                <div className="metric-label">Домовленостей</div>
              </div>
              <div className="metric-card highlight">
                <div className="metric-value">{conversionRate}%</div>
                <div className="metric-label">Конверсія</div>
              </div>
            </div>

            <div className="charts-grid">
              <div className="chart-card">
                <h3>📊 Розподіл по статусам</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value, percent }) => 
                        `${name}: ${value} (${(percent * 100).toFixed(0)}%)`
                      }
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-card">
                <h3>📈 По топ-5 регіонам</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={data?.regions.sort((a, b) => b.total - a.total).slice(0, 5) || []}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="oblast" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Проведено презентацію" fill="#10b981" name="Презентації" />
                    <Bar dataKey="Домовленість" fill="#3b82f6" name="Домовленості" />
                    <Bar dataKey="Відмова" fill="#ef4444" name="Відмови" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        )}

        {/* ===== КАРТА ===== */}
        {activeTab === 'map' && (
          <section className="map-section">
            <UkraineMap regionData={data?.regions} />
          </section>
        )}

        {/* ===== МЕНЕДЖЕРИ ===== */}
        {activeTab === 'managers' && (
          <section className="managers-section">
            <ManagerRatings managers={data?.managers} />
          </section>
        )}

        {/* ===== РЕГІОНИ ===== */}
        {activeTab === 'regions' && (
          <section className="regions-section">
            <RegionalStats regions={data?.regions} />
          </section>
        )}
      </main>

      <footer className="footer">
        <p>© 2026 Аналітика Шкіл України • Синхронізація кожну годину</p>
      </footer>
    </div>
  );
}

export default App;
