import React from 'react';
import './ManagerRatings.css';

function ManagerRatings({ managers }) {
  if (!managers || managers.length === 0) {
    return <div className="empty-state">Немає даних менеджерів</div>;
  }

  // Сортуємо по кількості презентацій
  const sorted = [...managers].sort((a, b) => 
    b['Проведено презентацію'] - a['Проведено презентацію']
  );

  return (
    <div className="manager-ratings">
      <h2>👥 Рейтинг менеджерів</h2>
      
      <div className="managers-list">
        {sorted.map((manager, index) => (
          <div key={manager.manager} className="manager-card">
            <div className="manager-rank">#{index + 1}</div>
            
            <div className="manager-header">
              <h3>{manager.manager}</h3>
              <div className="manager-badges">
                <span className="badge success">{manager['Проведено презентацію']} презентацій</span>
                <span className="badge info">{manager.total} контактів</span>
              </div>
            </div>

            <div className="manager-metrics">
              <div className="metric">
                <div className="label">Презентацій</div>
                <div className="value">{manager['Проведено презентацію']}</div>
                <div className="bar">
                  <div 
                    className="fill success" 
                    style={{width: `${(manager['Проведено презентацію'] / manager.total) * 100}%`}}
                  ></div>
                </div>
              </div>

              <div className="metric">
                <div className="label">Домовленостей</div>
                <div className="value">{manager['Домовленість']}</div>
                <div className="bar">
                  <div 
                    className="fill info" 
                    style={{width: `${(manager['Домовленість'] / manager.total) * 100}%`}}
                  ></div>
                </div>
              </div>

              <div className="metric">
                <div className="label">Відмов</div>
                <div className="value">{manager['Відмова']}</div>
                <div className="bar">
                  <div 
                    className="fill danger" 
                    style={{width: `${(manager['Відмова'] / manager.total) * 100}%`}}
                  ></div>
                </div>
              </div>
            </div>

            <div className="manager-stats">
              <div className="stat">
                <span className="stat-label">Конверсія</span>
                <span className="stat-value">{manager.conversionRate}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Домовленості</span>
                <span className="stat-value">{manager.agreementRate}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Всього контактів</span>
                <span className="stat-value">{manager.total}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="summary">
        <h3>📊 Загальна статистика</h3>
        <div className="summary-grid">
          <div className="summary-item">
            <div className="summary-label">Всього менеджерів</div>
            <div className="summary-value">{managers.length}</div>
          </div>
          <div className="summary-item">
            <div className="summary-label">Загальних контактів</div>
            <div className="summary-value">
              {managers.reduce((sum, m) => sum + m.total, 0)}
            </div>
          </div>
          <div className="summary-item">
            <div className="summary-label">Середня конверсія</div>
            <div className="summary-value">
              {(
                managers.reduce((sum, m) => sum + parseFloat(m.conversionRate), 0) / 
                managers.length
              ).toFixed(1)}%
            </div>
          </div>
          <div className="summary-item">
            <div className="summary-label">Топ менеджер</div>
            <div className="summary-value">
              {sorted[0].manager.split(' ')[0]}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ManagerRatings;
