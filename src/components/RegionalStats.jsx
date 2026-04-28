import React, { useState } from 'react';
import './RegionalStats.css';

function RegionalStats({ regions }) {
  const [sortBy, setSortBy] = useState('total');
  const [searchTerm, setSearchTerm] = useState('');

  if (!regions || regions.length === 0) {
    return <div className="empty-state">Немає даних регіонів</div>;
  }

  // Фільтруємо та сортуємо
  let filtered = regions.filter(r => 
    r.oblast.toLowerCase().includes(searchTerm.toLowerCase())
  );

  filtered.sort((a, b) => {
    switch (sortBy) {
      case 'total':
        return b.total - a.total;
      case 'presentations':
        return b['Проведено презентацію'] - a['Проведено презентацію'];
      case 'agreements':
        return b['Домовленість'] - a['Домовленість'];
      case 'refusals':
        return b['Відмова'] - a['Відмова'];
      default:
        return 0;
    }
  });

  const totalSchools = regions.reduce((sum, r) => sum + r.total, 0);
  const totalPresentations = regions.reduce((sum, r) => sum + r['Проведено презентацію'], 0);
  const totalAgreements = regions.reduce((sum, r) => sum + r['Домовленість'], 0);
  const totalRefusals = regions.reduce((sum, r) => sum + r['Відмова'], 0);

  return (
    <div className="regional-stats">
      <div className="header-section">
        <h2>🏛️ Статистика по регіонам</h2>
        
        <div className="controls">
          <input
            type="text"
            placeholder="Пошук регіону..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="sort-select">
            <option value="total">Всього шкіл</option>
            <option value="presentations">Презентації</option>
            <option value="agreements">Домовленості</option>
            <option value="refusals">Відмови</option>
          </select>
        </div>
      </div>

      <div className="summary-cards">
        <div className="summary-card">
          <div className="summary-number">{totalSchools}</div>
          <div className="summary-label">Всього шкіл</div>
        </div>
        <div className="summary-card success">
          <div className="summary-number">{totalPresentations}</div>
          <div className="summary-label">Презентацій</div>
        </div>
        <div className="summary-card info">
          <div className="summary-number">{totalAgreements}</div>
          <div className="summary-label">Домовленостей</div>
        </div>
        <div className="summary-card danger">
          <div className="summary-number">{totalRefusals}</div>
          <div className="summary-label">Відмов</div>
        </div>
      </div>

      <div className="regions-table-container">
        <table className="regions-table">
          <thead>
            <tr>
              <th>Регіон</th>
              <th className="number">Презентацій</th>
              <th className="number">Домовленостей</th>
              <th className="number">Відмов</th>
              <th className="number">Всього</th>
              <th className="number">% Успішних</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((region) => {
              const successPercent = region.total > 0 
                ? (((region['Проведено презентацію'] + region['Домовленість']) / region.total) * 100).toFixed(1)
                : 0;
              
              return (
                <tr key={region.oblast} className="region-row">
                  <td className="region-name">{region.oblast}</td>
                  <td className="number success-cell">
                    <span className="badge">{region['Проведено презентацію']}</span>
                  </td>
                  <td className="number info-cell">
                    <span className="badge">{region['Домовленість']}</span>
                  </td>
                  <td className="number danger-cell">
                    <span className="badge">{region['Відмова']}</span>
                  </td>
                  <td className="number total-cell">
                    <span className="badge total">{region.total}</span>
                  </td>
                  <td className="number">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{width: `${successPercent}%`}}
                      ></div>
                      <span className="progress-label">{successPercent}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {filtered.length === 0 && (
        <div className="no-results">
          Нічого не знайдено за запитом "{searchTerm}"
        </div>
      )}

      <div className="regions-grid">
        {filtered.map((region) => (
          <div key={region.oblast} className="region-card">
            <h3>{region.oblast}</h3>
            
            <div className="card-metrics">
              <div className="card-metric">
                <div className="metric-icon">📊</div>
                <div className="metric-info">
                  <div className="metric-label">Всього</div>
                  <div className="metric-value">{region.total}</div>
                </div>
              </div>

              <div className="card-metric">
                <div className="metric-icon">✅</div>
                <div className="metric-info">
                  <div className="metric-label">Презентацій</div>
                  <div className="metric-value">{region['Проведено презентацію']}</div>
                </div>
              </div>

              <div className="card-metric">
                <div className="metric-icon">🤝</div>
                <div className="metric-info">
                  <div className="metric-label">Домовленостей</div>
                  <div className="metric-value">{region['Домовленість']}</div>
                </div>
              </div>

              <div className="card-metric">
                <div className="metric-icon">❌</div>
                <div className="metric-info">
                  <div className="metric-label">Відмов</div>
                  <div className="metric-value">{region['Відмова']}</div>
                </div>
              </div>
            </div>

            <div className="card-bars">
              <div className="bar-item">
                <div className="bar-label">Розподіл</div>
                <div className="bar-container">
                  {region['Проведено презентацію'] > 0 && (
                    <div 
                      className="bar-segment success"
                      style={{width: `${(region['Проведено презентацію'] / region.total) * 100}%`}}
                      title={`Презентації: ${region['Проведено презентацію']}`}
                    ></div>
                  )}
                  {region['Домовленість'] > 0 && (
                    <div 
                      className="bar-segment info"
                      style={{width: `${(region['Домовленість'] / region.total) * 100}%`}}
                      title={`Домовленості: ${region['Домовленість']}`}
                    ></div>
                  )}
                  {region['Відмова'] > 0 && (
                    <div 
                      className="bar-segment danger"
                      style={{width: `${(region['Відмова'] / region.total) * 100}%`}}
                      title={`Відмови: ${region['Відмова']}`}
                    ></div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RegionalStats;
