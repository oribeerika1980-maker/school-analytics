import React, { useState } from 'react';
import './UkraineMap.css';

function UkraineMap({ regionData }) {
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [hoveredRegion, setHoveredRegion] = useState(null);

  // Нормалізуємо дані для легкого пошуку
  const regionMap = {};
  if (regionData) {
    regionData.forEach(region => {
      regionMap[region.oblast] = region;
    });
  }

  // Функція для отримання кольору на основі відсотка успіху
  const getRegionColor = (oblast) => {
    const data = regionMap[oblast];
    if (!data) return '#E5E7EB';
    
    const successCount = data['Проведено презентацію'] + data['Домовленість'];
    const successPercent = (successCount / data.total) * 100;
    
    if (successPercent >= 80) return '#065F46'; // Темно-зелений
    if (successPercent >= 60) return '#10B981'; // Зелений
    if (successPercent >= 40) return '#F59E0B'; // Жовтий
    if (successPercent >= 20) return '#F97316'; // Оранжевий
    return '#EF4444'; // Червоний
  };

  const getRegionStats = (oblast) => {
    return regionMap[oblast] || null;
  };

  return (
    <div className="ukraine-map">
      <div className="map-container">
        <svg viewBox="0 0 1000 800" className="map-svg">
          {/* КАРТА України - спрощена версія з регіонами */}
          
          {/* Волинська */}
          <path
            d="M 150 100 L 180 80 L 200 90 L 190 130 L 160 140 Z"
            fill={getRegionColor('Волинська')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Волинська')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Волинська')}
          />
          
          {/* Рівненська */}
          <path
            d="M 180 80 L 220 60 L 240 80 L 220 120 L 200 90 Z"
            fill={getRegionColor('Рівненська')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Рівненська')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Рівненська')}
          />
          
          {/* Житомирська */}
          <path
            d="M 220 60 L 280 50 L 310 80 L 280 130 L 240 80 Z"
            fill={getRegionColor('Житомирська')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Житомирська')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Житомирська')}
          />
          
          {/* Київська область */}
          <path
            d="M 310 80 L 360 60 L 400 90 L 380 150 L 340 140 L 280 130 Z"
            fill={getRegionColor('Київська')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Київська')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Київська')}
          />
          
          {/* м.Київ */}
          <circle
            cx="390"
            cy="110"
            r="15"
            fill={getRegionColor('м. Київ')}
            stroke="white"
            strokeWidth="2"
            className="region-path city"
            onMouseEnter={() => setHoveredRegion('м. Київ')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('м. Київ')}
          />
          
          {/* Чернігівська */}
          <path
            d="M 360 60 L 420 40 L 460 80 L 420 120 L 400 90 Z"
            fill={getRegionColor('Чернігівська')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Чернігівська')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Чернігівська')}
          />
          
          {/* Сумська */}
          <path
            d="M 420 40 L 500 30 L 540 80 L 480 120 L 460 80 Z"
            fill={getRegionColor('Сумська')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Сумська')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Сумська')}
          />
          
          {/* Харківська */}
          <path
            d="M 500 30 L 580 40 L 600 120 L 540 100 L 540 80 Z"
            fill={getRegionColor('Харківська')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Харківська')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Харківська')}
          />
          
          {/* Луганська */}
          <path
            d="M 580 40 L 650 50 L 660 130 L 600 120 Z"
            fill={getRegionColor('Луганська')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Луганська')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Луганська')}
          />
          
          {/* Донецька */}
          <path
            d="M 600 120 L 660 130 L 680 200 L 620 190 Z"
            fill={getRegionColor('Донецька')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Донецька')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Донецька')}
          />
          
          {/* Кіровоградська */}
          <path
            d="M 380 150 L 450 140 L 500 200 L 420 230 L 380 180 Z"
            fill={getRegionColor('Кіровоградська')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Кіровоградська')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Кіровоградська')}
          />
          
          {/* Полтавська */}
          <path
            d="M 450 140 L 540 100 L 560 180 L 500 200 Z"
            fill={getRegionColor('Полтавська')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Полтавська')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Полтавська')}
          />
          
          {/* Дніпропетровська */}
          <path
            d="M 500 200 L 560 180 L 600 240 L 540 260 Z"
            fill={getRegionColor('Дніпропетровська')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Дніпропетровська')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Дніпропетровська')}
          />
          
          {/* Запорізька */}
          <path
            d="M 600 240 L 680 200 L 720 280 L 620 290 Z"
            fill={getRegionColor('Запорізька')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Запорізька')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Запорізька')}
          />
          
          {/* Одеська */}
          <path
            d="M 320 250 L 420 230 L 500 320 L 380 360 Z"
            fill={getRegionColor('Одеська')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Одеська')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Одеська')}
          />
          
          {/* Миколаївська */}
          <path
            d="M 420 230 L 500 200 L 540 260 L 500 320 Z"
            fill={getRegionColor('Миколаївська')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Миколаївська')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Миколаївська')}
          />
          
          {/* Херсонська */}
          <path
            d="M 540 260 L 620 290 L 680 380 L 580 400 Z"
            fill={getRegionColor('Херсонська')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Херсонська')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Херсонська')}
          />
          
          {/* Черкаська */}
          <path
            d="M 420 180 L 500 200 L 500 260 L 420 230 Z"
            fill={getRegionColor('Черкаська')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Черкаська')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Черкаська')}
          />
          
          {/* Тернопільська */}
          <path
            d="M 240 80 L 310 80 L 340 140 L 280 130 Z"
            fill={getRegionColor('Тернопільська')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Тернопільська')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Тернопільська')}
          />
          
          {/* Львівська */}
          <path
            d="M 150 100 L 240 80 L 280 130 L 190 130 Z"
            fill={getRegionColor('Львівська')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Львівська')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Львівська')}
          />
          
          {/* Закарпатська */}
          <path
            d="M 120 130 L 150 100 L 190 130 L 160 160 Z"
            fill={getRegionColor('Закарпатська')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Закарпатська')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Закарпатська')}
          />
          
          {/* Івано-Франківська */}
          <path
            d="M 160 160 L 190 130 L 280 130 L 220 200 Z"
            fill={getRegionColor('Івано-Франківська')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Івано-Франківська')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Івано-Франківська')}
          />
          
          {/* Чернівецька */}
          <path
            d="M 220 200 L 280 130 L 340 140 L 300 220 Z"
            fill={getRegionColor('Чернівецька')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Чернівецька')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Чернівецька')}
          />
          
          {/* Хмельницька */}
          <path
            d="M 280 130 L 380 150 L 340 140 Z"
            fill={getRegionColor('Хмельницька')}
            stroke="white"
            strokeWidth="2"
            className="region-path"
            onMouseEnter={() => setHoveredRegion('Хмельницька')}
            onMouseLeave={() => setHoveredRegion(null)}
            onClick={() => setSelectedRegion('Хмельницька')}
          />
        </svg>
      </div>

      {/* Легенда */}
      <div className="map-legend">
        <h3>Легенда:</h3>
        <div className="legend-items">
          <div className="legend-item">
            <div className="legend-color" style={{backgroundColor: '#065F46'}}></div>
            <span>80%+ успіху</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{backgroundColor: '#10B981'}}></div>
            <span>60-80% успіху</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{backgroundColor: '#F59E0B'}}></div>
            <span>40-60% успіху</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{backgroundColor: '#F97316'}}></div>
            <span>20-40% успіху</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{backgroundColor: '#EF4444'}}></div>
            <span>&lt;20% успіху</span>
          </div>
        </div>
      </div>

      {/* Деталі регіону */}
      {selectedRegion && getRegionStats(selectedRegion) && (
        <div className="region-details">
          <button className="close-btn" onClick={() => setSelectedRegion(null)}>✕</button>
          
          <h2>{selectedRegion}</h2>
          
          <div className="details-grid">
            <div className="detail-card">
              <div className="detail-label">Всього шкіл</div>
              <div className="detail-value">{getRegionStats(selectedRegion).total}</div>
            </div>
            
            <div className="detail-card success">
              <div className="detail-label">Презентацій</div>
              <div className="detail-value">
                {getRegionStats(selectedRegion)['Проведено презентацію']}
              </div>
              <div className="detail-percent">
                {((getRegionStats(selectedRegion)['Проведено презентацію'] / getRegionStats(selectedRegion).total) * 100).toFixed(1)}%
              </div>
            </div>
            
            <div className="detail-card info">
              <div className="detail-label">Домовленостей</div>
              <div className="detail-value">
                {getRegionStats(selectedRegion)['Домовленість']}
              </div>
              <div className="detail-percent">
                {((getRegionStats(selectedRegion)['Домовленість'] / getRegionStats(selectedRegion).total) * 100).toFixed(1)}%
              </div>
            </div>
            
            <div className="detail-card danger">
              <div className="detail-label">Відмов</div>
              <div className="detail-value">
                {getRegionStats(selectedRegion)['Відмова']}
              </div>
              <div className="detail-percent">
                {((getRegionStats(selectedRegion)['Відмова'] / getRegionStats(selectedRegion).total) * 100).toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Підказка при наведенні */}
      {hoveredRegion && (
        <div className="region-tooltip">
          <strong>{hoveredRegion}</strong>
          {getRegionStats(hoveredRegion) && (
            <>
              <div>Всього: {getRegionStats(hoveredRegion).total}</div>
              <div>✅ Презентацій: {getRegionStats(hoveredRegion)['Проведено презентацію']}</div>
              <div>🤝 Домовленостей: {getRegionStats(hoveredRegion)['Домовленість']}</div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default UkraineMap;
