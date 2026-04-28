import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import './UkraineMap.css';

const NAME_MAP = {
  'Volyn': 'Волинська', 'Rivne': 'Рівненська', 'Zhytomyr': 'Житомирська',
  'Kyiv': 'Київська', 'Chernihiv': 'Чернігівська', 'Sumy': 'Сумська',
  'Lviv': 'Львівська', 'Ternopil': 'Тернопільська', 'Khmelnytskyi': 'Хмельницька',
  'Vinnytsia': 'Вінницька', 'Cherkasy': 'Черкаська', 'Poltava': 'Полтавська',
  'Kharkiv': 'Харківська', 'Luhansk': 'Луганська', 'Donetsk': 'Донецька',
  'Zaporizhzhia': 'Запорізька', 'Dnipropetrovsk': 'Дніпропетровська',
  'Kirovohrad': 'Кіровоградська', 'Mykolaiv': 'Миколаївська',
  'Kherson': 'Херсонська', 'Odessa': 'Одеська', 'Chernivtsi': 'Чернівецька',
  'Ivano-Frankivsk': 'Івано-Франківська', 'Zakarpattia': 'Закарпатська',
  'Crimea': 'Крим',
};

export default function UkraineMap({ regional }) {
  const svgRef = useRef();
  const [tooltip, setTooltip] = useState(null);
  const [geoData, setGeoData] = useState(null);

  const regionMap = {};
  (regional || []).forEach(r => { regionMap[r.region] = r; });
  const maxVal = Math.max(...(regional || []).map(r => r.total), 1);

  useEffect(() => {
    fetch('/ukraine.json')
      .then(r => r.json())
      .then(setGeoData)
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!geoData || !svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const w = svgRef.current.clientWidth || 700;
    const h = 420;

    const proj = d3.geoMercator().fitSize([w, h], geoData);
    const path = d3.geoPath().projection(proj);

    const colorScale = d3.scaleLinear()
      .domain([0, maxVal])
      .range(['rgba(109,40,217,0.08)', 'rgba(109,40,217,0.95)']);

    const strokeScale = d3.scaleLinear()
      .domain([0, maxVal])
      .range(['rgba(255,255,255,0.08)', 'rgba(167,139,250,0.8)']);

    svg.attr('viewBox', `0 0 ${w} ${h}`);

    svg.selectAll('path')
      .data(geoData.features)
      .enter()
      .append('path')
      .attr('d', path)
      .attr('fill', d => {
        const ua = NAME_MAP[d.properties.name];
        const r = ua ? regionMap[ua] : null;
        return r && r.total > 0 ? colorScale(r.total) : 'rgba(255,255,255,0.04)';
      })
      .attr('stroke', d => {
        const ua = NAME_MAP[d.properties.name];
        const r = ua ? regionMap[ua] : null;
        return r && r.total > 0 ? strokeScale(r.total) : 'rgba(255,255,255,0.1)';
      })
      .attr('stroke-width', d => {
        const ua = NAME_MAP[d.properties.name];
        const r = ua ? regionMap[ua] : null;
        return r && r.total > 0 ? 1.2 : 0.5;
      })
      .attr('class', 'oblast')
      .on('mousemove', (event, d) => {
        const ua = NAME_MAP[d.properties.name];
        const r = ua ? regionMap[ua] : null;
        const rect = svgRef.current.getBoundingClientRect();
        setTooltip({
          x: event.clientX - rect.left + 12,
          y: event.clientY - rect.top - 70,
          name: ua || d.properties.name,
          data: r || null,
        });
      })
      .on('mouseleave', () => setTooltip(null));

    // Add dots for active regions
    geoData.features.forEach(f => {
      const ua = NAME_MAP[f.properties.name];
      const r = ua ? regionMap[ua] : null;
      if (!r || r.total === 0) return;
      const centroid = path.centroid(f);
      if (!centroid || isNaN(centroid[0])) return;
      const size = 3 + (r.total / maxVal) * 8;
      svg.append('circle')
        .attr('cx', centroid[0])
        .attr('cy', centroid[1])
        .attr('r', size * 1.8)
        .attr('fill', 'rgba(167,139,250,0.15)')
        .attr('pointer-events', 'none');
      svg.append('circle')
        .attr('cx', centroid[0])
        .attr('cy', centroid[1])
        .attr('r', size)
        .attr('fill', 'rgba(167,139,250,0.9)')
        .attr('pointer-events', 'none');
      svg.append('text')
        .attr('x', centroid[0])
        .attr('y', centroid[1] + 4)
        .attr('text-anchor', 'middle')
        .attr('font-size', r.total > 9 ? 9 : 8)
        .attr('font-weight', '700')
        .attr('fill', '#fff')
        .attr('pointer-events', 'none')
        .text(r.total);
    });
  }, [geoData, regional]);

  return (
    <div className="ukraine-map-wrap">
      <svg ref={svgRef} className="ukraine-svg" />
      {tooltip && (
        <div className="map-tooltip" style={{ left: tooltip.x, top: tooltip.y }}>
          <div className="tt-name">{tooltip.name}</div>
          {tooltip.data ? (
            <>
              <div className="tt-row"><span>Презентацій</span><span className="tt-val blue">{tooltip.data.prezentatsii}</span></div>
              <div className="tt-row"><span>Домовленостей</span><span className="tt-val green">{tooltip.data.domovilenist}</span></div>
              <div className="tt-row"><span>Відмов</span><span className="tt-val red">{tooltip.data.vidmova}</span></div>
              <div className="tt-divider"/>
              <div className="tt-row"><span>Всього шкіл</span><span className="tt-total">{tooltip.data.total}</span></div>
            </>
          ) : (
            <div className="tt-empty">Немає даних</div>
          )}
        </div>
      )}
      <div className="map-legend">
        <span>0 шкіл</span>
        <div className="legend-grad"/>
        <span>{maxVal} шкіл</span>
      </div>
    </div>
  );
}
