/* ============ Gráficos SVG (linha, barras, radar, rosca) ============ */
window.CH = (() => {
  function lineChart(series, opts={}){
    const W = opts.w || 640, H = opts.h || 240, P = 36;
    const labels = series[0].data.map(p => p.label);
    const vals = series.flatMap(s => s.data.map(p => p.v));
    const max = Math.max(1, ...vals) * 1.15;
    const stepX = (W - P*2) / Math.max(1, labels.length - 1);
    const y = v => H - P - (v / max) * (H - P*2);
    const pt = (i, v) => `${P + i*stepX},${y(v).toFixed(1)}`;
    let grid = '', lbls = '';
    for(let i=0;i<=4;i++){
      const gy = P + i*(H-P*2)/4;
      grid += `<line x1="${P}" y1="${gy}" x2="${W-P}" y2="${gy}" stroke="var(--border)" stroke-dasharray="3,4"/>`;
      lbls += `<text x="${P-6}" y="${gy+4}" text-anchor="end" font-size="10" fill="var(--text-2)">${Math.round(max - i*max/4)}</text>`;
    }
    labels.forEach((l,i) => { if(labels.length<=8 || i%Math.ceil(labels.length/8)===0)
      lbls += `<text x="${P+i*stepX}" y="${H-10}" text-anchor="middle" font-size="10" fill="var(--text-2)">${l}</text>`; });
    const paths = series.map(s => {
      const d = s.data.map((p,i) => (i?'L':'M') + pt(i, p.v)).join(' ');
      const dots = s.data.map((p,i)=>`<circle cx="${P+i*stepX}" cy="${y(p.v).toFixed(1)}" r="3.5" fill="${s.cor}"/>`).join('');
      return `<path d="${d}" fill="none" stroke="${s.cor}" stroke-width="2.5" stroke-linejoin="round"/>${dots}`;
    }).join('');
    const leg = series.map(s => `<span style="display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--text-2)"><i style="width:12px;height:3px;background:${s.cor};border-radius:2px"></i>${s.nome}</span>`).join(' ');
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%">${grid}${lbls}${paths}</svg><div style="display:flex;gap:16px;margin-top:4px">${leg}</div>`;
  }

  function barChart(data, opts={}){
    const W = opts.w || 640, H = opts.h || 240, P = 40;
    const max = Math.max(1, ...data.map(d=>d.v)) * 1.15;
    const bw = (W - P*2) / data.length;
    let bars = '', lbls = '', grid = '';
    for(let i=0;i<=4;i++){
      const gy = P + i*(H-P*2)/4;
      grid += `<line x1="${P}" y1="${gy}" x2="${W-P}" y2="${gy}" stroke="var(--border)" stroke-dasharray="3,4"/>`;
      lbls += `<text x="${P-6}" y="${gy+4}" text-anchor="end" font-size="10" fill="var(--text-2)">${Math.round(max - i*max/4)}</text>`;
    }
    data.forEach((d,i) => {
      const h = (d.v/max)*(H-P*2);
      bars += `<rect x="${P+i*bw+bw*0.18}" y="${H-P-h}" width="${bw*0.64}" height="${Math.max(2,h)}" rx="5" fill="${d.cor||'var(--primary)'}"><title>${d.label}: ${d.v}</title></rect>`;
      lbls += `<text x="${P+i*bw+bw/2}" y="${H-12}" text-anchor="middle" font-size="9.5" fill="var(--text-2)">${d.label.length>12?d.label.slice(0,11)+'…':d.label}</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%">${grid}${lbls}${bars}</svg>`;
  }

  function radarChart(eixos, opts={}){
    const cx = opts.cx||150, cy = opts.cy||140, R = opts.r||95, N = eixos.length;
    const ang = i => (Math.PI*2*i/N) - Math.PI/2;
    const pt = (i,f) => `${cx + Math.cos(ang(i))*R*f},${cy + Math.sin(ang(i))*R*f}`;
    let rings = '';
    [0.25,0.5,0.75,1].forEach(f => {
      const pts = eixos.map((_,i)=>pt(i,f)).join(' ');
      rings += `<polygon points="${pts}" fill="none" stroke="var(--border)"/>`;
    });
    let axes = '', labels = '';
    eixos.forEach((e,i) => {
      axes += `<line x1="${cx}" y1="${cy}" x2="${pt(i,1).split(',')[0]}" y2="${pt(i,1).split(',')[1]}" stroke="var(--border)"/>`;
      const [lx,ly] = pt(i,1.22).split(',');
      labels += `<text x="${lx}" y="${ly}" text-anchor="middle" font-size="9.5" font-weight="600" fill="var(--text-2)">${e.label}</text>`;
    });
    const valPts = eixos.map((e,i)=>pt(i, U.clamp(e.v/10,0,1))).join(' ');
    const valDots = eixos.map((e,i)=>{const [x,y]=pt(i,U.clamp(e.v/10,0,1)).split(',');return `<circle cx="${x}" cy="${y}" r="3.5" fill="var(--accent)"/>`;}).join('');
    return `<svg viewBox="0 0 ${cx*2} ${cy*2+30}" style="width:100%;max-width:${(cx*2)}px">${rings}${axes}${labels}
      <polygon points="${valPts}" fill="rgba(245,158,11,.25)" stroke="var(--accent)" stroke-width="2"/>${valDots}</svg>`;
  }

  function donutChart(itens, opts={}){
    const total = Math.max(0.01, U.sum(itens, i=>i.v));
    const cx=90, cy=90, R=70, r=44;
    let a0 = -Math.PI/2, paths = '';
    itens.forEach(it => {
      const a1 = a0 + (it.v/total)*Math.PI*2;
      if(it.v/total > 0.999){
        paths += `<circle cx="${cx}" cy="${cy}" r="${(R+r)/2}" fill="none" stroke="${it.cor}" stroke-width="${R-r}"/>`;
      } else {
        const x0=cx+Math.cos(a0)*R, y0=cy+Math.sin(a0)*R, x1=cx+Math.cos(a1)*R, y1=cy+Math.sin(a1)*R;
        const xi=cx+Math.cos(a1)*r, yi=cy+Math.sin(a1)*r, xj=cx+Math.cos(a0)*r, yj=cy+Math.sin(a0)*r;
        paths += `<path d="M${x0},${y0} A${R},${R} 0 0 1 ${x1},${y1} L${xi},${yi} A${r},${r} 0 0 0 ${xj},${yj} Z" fill="${it.cor}"><title>${it.label}</title></path>`;
      }
      a0 = a1;
    });
    const leg = itens.map(i => `<div style="display:flex;align-items:center;gap:8px;font-size:12.5px;margin-bottom:6px"><i style="width:11px;height:11px;border-radius:3px;background:${i.cor}"></i>${i.label}<b style="margin-left:auto">${U.fmtMoney(i.v)}</b></div>`).join('');
    return `<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><svg viewBox="0 0 180 180" style="width:160px;flex-shrink:0">${paths}<text x="90" y="88" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text)">${U.fmtMoney(total)}</text><text x="90" y="104" text-anchor="middle" font-size="9" fill="var(--text-2)">TOTAL</text></svg><div style="flex:1;min-width:190px">${leg}</div></div>`;
  }

  return {lineChart, barChart, radarChart, donutChart};
})();
