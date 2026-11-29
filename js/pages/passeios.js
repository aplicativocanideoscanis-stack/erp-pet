/* ============ Módulo 6: Dog Walker — Passeios com mapa e GPS simulado ============ */
window.PAGES = window.PAGES || {};
PAGES.passeios = {
  sim:{ativo:false},
  render(){
    const D = DB.get(), T = U.todayISO();
    if(this.sim.ativo) return this.renderSimulador();

    const agendados = D.passeios.filter(p => p.status === 'Agendado' || p.status === 'Agendando');
    const andamento = D.passeios.filter(p => p.status === 'Em andamento');
    const concluidos = [...D.passeios].filter(p => p.status === 'Concluído').sort((a,b)=>b.data.localeCompare(a.data));

    return `
    <div class="page-head"><div><h2>🚶 Dog Walker</h2><div class="page-sub">Agendamento, rastreamento de rota e relatório geolocalizado</div></div>
      <button class="btn" data-action="passeioNovo">＋ Agendar passeio</button></div>
    <div class="grid g-kpi" style="margin-bottom:16px">
      <div class="card kpi"><div class="k-ico" style="background:#fef3c7">🕐</div><div><div class="k-val">${agendados.length}</div><div class="k-lab">Agendados</div></div></div>
      <div class="card kpi"><div class="k-ico" style="background:#ccfbf1">▶️</div><div><div class="k-val">${andamento.length}</div><div class="k-lab">Em andamento</div></div></div>
      <div class="card kpi"><div class="k-ico" style="background:#dbeafe">📍</div><div><div class="k-val">${U.sum(concluidos,p=>p.km).toFixed(1)} km</div><div class="k-lab">Distância acumulada</div></div></div>
    </div>
    ${andamento.length ? `<div class="card" style="margin-bottom:16px;border:2px solid var(--accent)">
      <h3>▶️ Passeio em andamento</h3>
      ${andamento.map(p => `<div style="display:flex;align-items:center;gap:12px">
        <b>🐕 ${DB.nomeCao(p.caoId)}</b><span class="badge b-amber">iniciado às ${p.inicio}</span>
        <button class="btn warn" style="margin-left:auto" data-action="passeioRetomar:${p.id}">Abrir simulador de rota →</button></div>`).join('')}</div>`:''}
    <div class="section-title">Agenda de passeios</div>
    <div class="card tbl-wrap"><table class="tbl"><thead><tr><th>Data</th><th>Horário</th><th>Aluno</th><th>Walker</th><th>Duração prev.</th><th>Status</th><th>Ações</th></tr></thead><tbody>
      ${[...D.passeios].sort((a,b)=>(a.data+a.horaPrev).localeCompare(b.data+b.horaPrev)).map(p => `<tr>
        <td>${U.fmtBR(p.data)} ${p.data===T?'<span class="badge b-amber">hoje</span>':''}</td><td>${p.horaPrev}</td>
        <td><b>${DB.nomeCao(p.caoId)}</b></td><td>${U.esc(DB.nomeProf(p.profId))}</td><td>${p.duracaoPrev} min</td>
        <td><span class="badge ${p.status==='Concluído'?'b-green':p.status==='Em andamento'?'b-amber':'b-blue'}">${p.status}</span></td>
        <td>${p.status==='Agendado'||p.status==='Agendando'?`<button class="btn sm green" data-action="passeioIniciar:${p.id}">▶ Iniciar passeio</button>`:''}
            ${p.status==='Concluído'?`<button class="btn sm ghost" data-action="passeioResumo:${p.id}">📄 Resumo</button>`:''}</td></tr>`).join('')}
    </tbody></table></div>
    <div class="section-title">Últimos resumos</div>
    <div class="grid g-2">
      ${concluidos.slice(0,4).map(p => `<div class="card">
        <b>🐕 ${DB.nomeCao(p.caoId)} — ${U.fmtBR(p.data)}</b>
        <div class="info-row" style="margin-top:8px">
          <span class="chip">📏 ${p.km.toFixed(1)} km</span><span class="chip">⏱️ ${p.duracao} min</span>
          <span class="chip">⚡ ${p.velMedia?.toFixed(1)||'—'} km/h</span><span class="chip">📍 ${p.pontos.length} pontos marcados</span></div>
      </div>`).join('') || '<div class="empty" style="grid-column:1/-1">Nenhum passeio concluído ainda.</div>'}
    </div>`;
  },

  formNovo(){
    const D = DB.get();
    U.modal('Agendar passeio', `
      <form id="frm-pas" data-form="salvarPasseio">
        <div class="frm-grid">
          <div><label>Aluno *</label><select name="caoId" required>${U.selectOptions(D.caes,'id',c=>c.nome)}</select></div>
          <div><label>Dog walker</label><select name="profId">${U.selectOptions(D.profissionais,'id',p=>p.nome,'pro2')}</select></div>
          <div><label>Data *</label><input type="date" name="data" value="${U.todayISO()}" required></div>
          <div><label>Horário previsto</label><input name="horaPrev" value="16:00" required></div>
          <div><label>Duração prevista (min)</label><select name="duracaoPrev"><option>20</option><option selected>30</option><option>40</option><option>60</option></select></div>
          <div><label>Tipo</label><select name="modo"><option>Individual</option><option>Em grupo</option></select></div>
        </div>
      </form>`,
      `<button class="btn ghost" data-action="closeModal">Cancelar</button><button class="btn" data-action="submitForm:frm-pas">Agendar</button>`);
  },

  iniciar(id){
    const p = DB.get().passeios.find(x => x.id === id);
    if(!p) return;
    p.status = 'Em andamento'; p.inicio = U.nowHM(); p.pontos = p.pontos||[]; p.km = p.km||0;
    DB.save();
    this.sim = {ativo:true, id, t0:Date.now(), segBase:0, idxRota:0, pontos:[]};
    App.go('passeios');
    U.toast('Passeio iniciado — bom passeio! 🐾');
  },
  retomar(id){
    const p = DB.get().passeios.find(x => x.id === id);
    this.sim = {ativo:true, id, t0:Date.now(), segBase:(p.duracao||0)*60, idxRota:0, pontos:p.pontos||[]};
    App.go('passeios');
  },

  renderSimulador(){
    const p = DB.get().passeios.find(x => x.id === this.sim.id);
    const c = DB.cao(p.caoId);
    const min = Math.floor(this.sim.seg/60), seg = this.sim.seg%60;
    const km = this.sim.dist/1000;
    const vel = this.sim.seg>5 ? (km/(this.sim.seg/3600)) : 0;
    return `
    <div class="page-head"><div><h2>▶️ Passeio em andamento — ${U.esc(c.nome)}</h2><div class="page-sub">Rastreamento de rota simulada (GPS de demonstração) · iniciado às ${p.inicio}</div></div>
      <button class="btn ghost sm" data-action="passeioMinimizar">← Voltar à lista</button></div>
    <div class="grid g-32">
      <div class="walk-map card" style="padding:0">
        <svg id="map-svg" viewBox="0 0 420 300">
          <rect width="420" height="300" fill="var(--surface-2)"/>
          <path d="M0,80 Q105,40 210,80 T420,80" stroke="var(--border)" stroke-width="14" fill="none"/>
          <path d="M0,210 Q105,250 210,210 T420,210" stroke="var(--border)" stroke-width="14" fill="none"/>
          <path d="M70,0 Q90,150 70,300" stroke="var(--border)" stroke-width="12" fill="none"/>
          <path d="M330,0 Q310,150 330,300" stroke="var(--border)" stroke-width="12" fill="none"/>
          <circle cx="120" cy="150" r="34" fill="#d1f2e0"/><text x="120" y="155" text-anchor="middle" font-size="11" fill="#166534">Praça</text>
          <circle cx="300" cy="140" r="40" fill="#dbeafe"/><text x="300" y="145" text-anchor="middle" font-size="11" fill="#1e40af">Lago</text>
          <text x="210" y="20" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-2)">🌳 Parque Canino Municipal (rota simulada)</text>
          <g id="rota"></g><g id="pois"></g>
          <g id="walker"><circle cx="70" cy="70" r="9" fill="var(--accent)"/><text x="70" y="4" text-anchor="middle" font-size="13">🐕</text></g>
        </svg>
      </div>
      <div class="card">
        <h3>⏱️ Cronômetro e métricas</h3>
        <div class="walk-stats">
          <div class="walk-stat"><b id="w-tempo">--:--</b><span>Tempo</span></div>
          <div class="walk-stat"><b id="w-km">0.00</b><span>Distância (km)</span></div>
          <div class="walk-stat"><b id="w-vel">0.0</b><span>Vel. média (km/h)</span></div>
          <div class="walk-stat"><b id="w-pontos">0</b><span>Pontos de interesse</span></div>
        </div>
        <div class="section-title" style="margin-top:6px">📍 Marcar ponto de interesse</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <button class="btn sm ghost" data-action="poi:Xixi">🚩 Xixi</button>
          <button class="btn sm ghost" data-action="poi:Cocô">💩 Cocô</button>
          <button class="btn sm ghost" data-action="poi:Pausa para água">💧 Pausa p/ água</button>
          <button class="btn sm ghost" data-action="poi:Encontro com cão">🐾 Encontro c/ cão</button>
        </div>
        <div class="section-title">Pontos registrados</div>
        <div id="poi-list" style="font-size:12.5px;color:var(--text-2)">Nenhum ponto ainda.</div>
        <button class="btn green block" style="margin-top:16px" data-action="passeioFinalizar">🏁 Finalizar passeio</button>
      </div>
    </div>`;
  },

  tick(){
    const s = this.sim; if(!s.ativo) return;
    s.seg = Math.round((Date.now() - s.t0)/1000) + (s.segBase||0);
    s.idxRota = (s.idxRota + 1) % ROTA.length;
    const cur = ROTA[(ROTA.length + s.idxRota - 1) % ROTA.length];
    s.dist = s.seg * (4/3600) * 1000 * (1 + 0.12*Math.sin(s.seg/40));
    const el = document.getElementById('walker');
    if(el){ el.setAttribute('transform', `translate(${cur[0]-70},${cur[1]-70})`); }
    const rotaG = document.getElementById('rota');
    if(rotaG && s.idxRota % 2 === 0){
      const pt = document.createElementNS('http://www.w3.org/2000/svg','circle');
      pt.setAttribute('cx', cur[0]); pt.setAttribute('cy', cur[1]); pt.setAttribute('r','2.5'); pt.setAttribute('fill','var(--accent)');
      rotaG.appendChild(pt);
    }
    const min = Math.floor(s.seg/60), seg = s.seg%60, km = s.dist/1000;
    const vel = s.seg > 10 ? km/(s.seg/3600) : 0;
    const t = document.getElementById('w-tempo'); if(t) t.textContent = `${String(min).padStart(2,'0')}:${String(seg).padStart(2,'0')}`;
    const k = document.getElementById('w-km'); if(k) k.textContent = km.toFixed(2);
    const v = document.getElementById('w-vel'); if(v) v.textContent = U.clamp(vel,0,20).toFixed(1);
  },
  addPOI(tipo){
    const s = this.sim; if(!s.ativo) return;
    const pos = ROTA[(s.idxRota - 1 + ROTA.length) % ROTA.length];
    s.pontos.push({tipo, x:pos[0], y:pos[1], hora:U.nowHM()});
    const g = document.getElementById('pois');
    if(g){
      const t = document.createElementNS('http://www.w3.org/2000/svg','text');
      t.setAttribute('x', pos[0]-6); t.setAttribute('y', pos[1]-10); t.setAttribute('font-size','13');
      t.textContent = {Xixi:'🚩', 'Cocô':'💩', 'Pausa para água':'💧', 'Encontro com cão':'🐾'}[tipo] || '📍';
      g.appendChild(t);
    }
    const list = document.getElementById('poi-list');
    if(list) list.innerHTML = s.pontos.map(p=>`<div>• ${p.hora} — ${U.esc(p.tipo)}</div>`).join('');
    const n = document.getElementById('w-pontos'); if(n) n.textContent = s.pontos.length;
    U.toast('Ponto marcado: ' + tipo);
  },
  finalizar(){
    const s = this.sim; if(!s.ativo) return;
    const p = DB.get().passeios.find(x => x.id === s.id);
    const km = s.dist/1000, min = Math.max(1, Math.round(s.seg/60));
    p.status = 'Concluído'; p.fim = U.nowHM(); p.km = km; p.duracao = min;
    p.velMedia = min ? (km/(min/60)) : 0; p.pontos = s.pontos;
    s.ativo = false;
    clearInterval(this._timer); this._timer = null;
    DB.save();
    const c = DB.cao(p.caoId);
    DB.addXP(c.id, 15);
    if(p.velMedia <= 4.2) DB.addMedalha(c.id, 'Passeio Zen');
    this.resumo(p.id, true);
  },
  resumo(id, toast){
    const p = DB.get().passeios.find(x => x.id === id); if(!p) return;
    const c = DB.cao(p.caoId), t = DB.tutor(c.tutorId);
    U.modal('Resumo da rota — ' + U.esc(c.nome), `
      <div class="print-area" id="res-area">
        <h1>🚶 Relatório de Passeio</h1>
        <p style="color:#555">Escola Canina PatAmiga — Serviço de Dog Walker</p>
        <table><tr><th>Aluno</th><td>${U.esc(c.nome)}</td><th>Tutor(a)</th><td>${U.esc(t.nome)}</td></tr>
        <tr><th>Data</th><td>${U.fmtBR(p.data)}</td><th>Walker</th><td>${U.esc(DB.nomeProf(p.profId))}</td></tr>
        <tr><th>Início / Fim</th><td>${p.inicio} → ${p.fim}</td><th>Duração</th><td>${p.duracao} min</td></tr>
        <tr><th>Distância</th><td><b>${p.km.toFixed(2)} km</b></td><th>Velocidade média</th><td>${(p.velMedia||0).toFixed(1)} km/h</td></tr></table>
        <b>Pontos de interesse registrados:</b>
        ${p.pontos.length ? `<ul style="margin:8px 0 0 20px">${p.pontos.map(x=>`<li style="font-size:13px">${x.hora} — ${U.esc(x.tipo)}</li>`).join('')}</ul>` : '<p style="color:#777;font-size:13px">Nenhum ponto registrado.</p>'}
      </div>`,
      `<button class="btn ghost" data-action="closeModal">Fechar</button><button class="btn" onclick="window.print()">🖨️ Imprimir / PDF</button>`);
    if(toast) U.toast(`Passeio concluído: ${p.km.toFixed(2)} km em ${p.duracao} min · +15 XP`);
  }
};
const ROTA = [[70,70],[110,62],[155,70],[190,95],[210,150],[230,200],[260,225],[300,215],[335,190],[345,150],[330,110],[295,85],[250,72],[200,60],[150,55],[100,58]];
