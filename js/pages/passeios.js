/* ============ Módulo 6: Dog Walker — GPS real, mapa interativo e modo simulado ============ */
window.PAGES = window.PAGES || {};
PAGES.passeios = {
  sim:{ativo:false},
  gps:{watchId:null},
  render(){
    const D = DB.get(), T = U.todayISO();
    if(this.sim.ativo) return this.renderTelaPasseio();

    const agendados = D.passeios.filter(p => p.status === 'Agendado');
    const andamento = D.passeios.filter(p => p.status === 'Em andamento');
    const concluidos = [...D.passeios].filter(p => p.status === 'Concluído').sort((a,b)=>b.data.localeCompare(a.data));
    const temGPS = 'geolocation' in navigator;
    const temMapa = !!window.L;

    return `
    <div class="page-head"><div><h2>🚶 Dog Walker</h2><div class="page-sub">Agendamento, GPS em tempo real e relatório geolocalizado</div></div>
      <button class="btn" data-action="passeioNovo">＋ Agendar passeio</button></div>
    <div class="grid g-kpi" style="margin-bottom:16px">
      <div class="card kpi"><div class="k-ico" style="background:#fef3c7">🕐</div><div><div class="k-val">${agendados.length}</div><div class="k-lab">Agendados</div></div></div>
      <div class="card kpi"><div class="k-ico" style="background:#ccfbf1">▶️</div><div><div class="k-val">${andamento.length}</div><div class="k-lab">Em andamento</div></div></div>
      <div class="card kpi"><div class="k-ico" style="background:#dbeafe">📍</div><div><div class="k-val">${U.sum(concluidos,p=>p.km).toFixed(1)} km</div><div class="k-lab">Distância acumulada</div></div></div>
      <div class="card kpi"><div class="k-ico" style="background:${temGPS?'#dcfce7':'#fee2e2'}">📡</div><div><div class="k-val" style="font-size:15px">${temGPS?'Disponível':'Indisponível'}</div><div class="k-lab">GPS do dispositivo</div></div></div>
    </div>
    ${andamento.length ? `<div class="card" style="margin-bottom:16px;border:2px solid var(--accent)">
      <h3>▶️ Passeio em andamento</h3>
      ${andamento.map(p => `<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
        <b>🐕 ${DB.nomeCao(p.caoId)}</b><span class="badge b-amber">iniciado às ${p.inicio}</span>
        <span class="badge ${p.modo==='gps'?'b-green':'b-blue'}">${p.modo==='gps'?'📡 GPS real':'🗺️ Simulado'}</span>
        <button class="btn warn" style="margin-left:auto" data-action="passeioRetomar:${p.id}">Abrir rastreamento →</button></div>`).join('')}</div>`:''}
    <div class="section-title">Agenda de passeios</div>
    <div class="card tbl-wrap"><table class="tbl"><thead><tr><th>Data</th><th>Horário</th><th>Aluno</th><th>Walker</th><th>Duração prev.</th><th>Status</th><th>Ações</th></tr></thead><tbody>
      ${[...D.passeios].sort((a,b)=>(a.data+a.horaPrev).localeCompare(b.data+b.horaPrev)).map(p => `<tr>
        <td>${U.fmtBR(p.data)} ${p.data===T?'<span class="badge b-amber">hoje</span>':''}</td><td>${p.horaPrev}</td>
        <td><b>${DB.nomeCao(p.caoId)}</b></td><td>${U.esc(DB.nomeProf(p.profId))}</td><td>${p.duracaoPrev} min</td>
        <td><span class="badge ${p.status==='Concluído'?'b-green':p.status==='Em andamento'?'b-amber':'b-blue'}">${p.status}</span></td>
        <td>${p.status==='Agendado'?`<button class="btn sm green" data-action="passeioIniciar:${p.id}">▶ Iniciar passeio</button>`:''}
            ${p.status==='Concluído'?`<button class="btn sm ghost" data-action="passeioResumo:${p.id}">📄 Resumo</button>`:''}</td></tr>`).join('')}
    </tbody></table></div>
    <div class="section-title">Últimos resumos</div>
    <div class="grid g-2">
      ${concluidos.slice(0,4).map(p => `<div class="card">
        <b>🐕 ${DB.nomeCao(p.caoId)} — ${U.fmtBR(p.data)}</b> <span class="badge ${p.modo==='gps'?'b-green':'b-blue'}">${p.modo==='gps'?'📡 GPS':'🗺️ Simulado'}</span>
        <div class="info-row" style="margin-top:8px">
          <span class="chip">📏 ${p.km.toFixed(1)} km</span><span class="chip">⏱️ ${p.duracao} min</span>
          <span class="chip">⚡ ${p.velMedia?.toFixed(1)||'—'} km/h</span><span class="chip">📍 ${p.pontos.length} pontos</span></div>
      </div>`).join('') || '<div class="empty" style="grid-column:1/-1">Nenhum passeio concluído ainda.</div>'}
    </div>
    ${!temMapa ? '<div class="page-sub" style="margin-top:14px">ℹ️ Sem conexão com o serviço de mapas — o GPS real continua funcionando; a rota será exibida como lista de coordenadas.</div>' : ''}`;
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

  /* ---- Seleção do modo de rastreamento ---- */
  escolherModo(id){
    const temGPS = 'geolocation' in navigator;
    U.modal('Modo de rastreamento', `
      <p style="font-size:13.5px;color:var(--text-2);margin-bottom:14px">Escolha como registrar a rota do passeio de <b>${DB.nomeCao(DB.get().passeios.find(x=>x.id===id).caoId)}</b>:</p>
      <div class="grid g-2">
        <button class="card" style="text-align:left;cursor:pointer;border:2px solid ${temGPS?'var(--green)':'var(--border)'}" data-action="passeioIniciarModo:${id}:gps" ${temGPS?'':'disabled style="opacity:.5"'}>
          <b style="font-size:15px">📡 GPS real</b>
          <p style="font-size:12.5px;color:var(--text-2);margin-top:6px">Usa a localização do dispositivo (ideal no celular em campo). Rota gravada em coordenadas no mapa.</p>
        </button>
        <button class="card" style="text-align:left;cursor:pointer;border:2px solid var(--primary)" data-action="passeioIniciarModo:${id}:sim">
          <b style="font-size:15px">🗺️ Simulado</b>
          <p style="font-size:12.5px;color:var(--text-2);margin-top:6px">Rota de demonstração pelo Parque Canino — perfeito para apresentações em desktop.</p>
        </button>
      </div>`);
  },

  iniciar(id, modo){
    const p = DB.get().passeios.find(x => x.id === id);
    if(!p) return;
    p.status = 'Em andamento'; p.inicio = U.nowHM(); p.pontos = p.pontos||[]; p.km = p.km||0; p.modo = modo;
    DB.save();
    this.sim = {ativo:true, id, t0:Date.now(), segBase:0, idxRota:0, dist:0, pontos:[], track:[], fix:null, modo};
    if(modo === 'gps') this.iniciarGPS();
    U.closeModal();
    App.go('passeios');
    U.toast(modo==='gps' ? 'Passeio iniciado — aguardando sinal de GPS… 📡' : 'Passeio iniciado — bom passeio! 🐾');
  },
  retomar(id){
    const p = DB.get().passeios.find(x => x.id === id);
    const modo = p.modo || 'sim';
    this.sim = {ativo:true, id, t0:Date.now(), segBase:(p.duracao||0)*60, idxRota:0,
      dist: p.modo==='gps' ? (p.km*1000)||0 : 0, pontos:p.pontos||[], track:p.track||[], fix:null, modo};
    if(modo === 'gps') this.iniciarGPS();
    App.go('passeios');
  },

  /* ---- GPS real (Geolocation API) ---- */
  iniciarGPS(){
    if(!('geolocation' in navigator)){ U.toast('GPS indisponível neste dispositivo — usando modo simulado.', true); return this.mudarParaSim(); }
    this.pararGPS();
    this.gps.watchId = navigator.geolocation.watchPosition(
      pos => this.onFix(pos),
      err => this.onGPSErro(err),
      {enableHighAccuracy:true, maximumAge:2000, timeout:15000}
    );
  },
  pararGPS(){
    if(this.gps.watchId !== null){ navigator.geolocation.clearWatch(this.gps.watchId); this.gps.watchId = null; }
  },
  mudarParaSim(){
    this.sim.modo = 'sim';
    const p = DB.get().passeios.find(x => x.id === this.sim.id);
    if(p) p.modo = 'sim';
    DB.save();
    App.go('passeios', true); App.render();
  },
  onGPSErro(err){
    if(err.code === 1){ U.toast('Permissão de GPS negada — alternando para modo simulado.', true); this.pararGPS(); this.mudarParaSim(); }
    else if(this.sim.ativo){ U.toast('Sinal de GPS instável (' + (err.message||'sem sinal') + ') — tentando novamente…', true); }
  },
  onFix(pos){
    const s = this.sim; if(!s.ativo) return;
    const lat = +pos.coords.latitude.toFixed(6), lng = +pos.coords.longitude.toFixed(6);
    const novo = {lat, lng, t: this.segundos()};
    const anterior = s.track[s.track.length-1];
    if(anterior){
      const d = this.haversine(anterior, novo);
      if(d < 3) { this.atualizarInfoGPS(pos); return; }
      s.dist += d;
    }
    s.track.push(novo);
    s.fix = {lat, lng, precisao: Math.round(pos.coords.accuracy||0)};
    this.desenharNoMapa(novo, anterior);
    this.atualizarInfoGPS(pos);
    this.atualizarStats();
  },
  haversine(a, b){
    const R = 6371000, rad = Math.PI/180;
    const dLat = (b.lat-a.lat)*rad, dLng = (b.lng-a.lng)*rad;
    const h = Math.sin(dLat/2)**2 + Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dLng/2)**2;
    return 2*R*Math.asin(Math.sqrt(h));
  },
  segundos(){ const s = this.sim; return Math.round((Date.now()-s.t0)/1000) + (s.segBase||0); },

  /* ---- Tela de rastreamento ---- */
  renderTelaPasseio(){
    const s = this.sim;
    const p = DB.get().passeios.find(x => x.id === s.id);
    const c = DB.cao(p.caoId);
    const min = Math.floor(this.segundos()/60), seg = this.segundos()%60;
    const km = s.dist/1000;
    const vel = this.segundos()>5 ? (km/(this.segundos()/3600)) : 0;
    const ehGPS = s.modo === 'gps';
    const area = ehGPS ? `
      <div id="map-walk"></div>
      <div id="gps-info" class="page-sub" style="margin-top:8px">📡 Aguardando primeiro sinal de GPS… (em campo, mantenha o aplicativo aberto)</div>
      ${!window.L ? '<div class="page-sub" style="margin-top:6px">ℹ️ Serviço de mapas offline — a rota será exibida como lista de coordenadas no resumo.</div>' : ''}
      ${s.track.length ? `<div id="coord-list" style="max-height:120px;overflow:auto;font-size:11.5px;color:var(--text-2);margin-top:8px;font-family:monospace">
        ${s.track.slice(-30).map(t=>`${t.lat}, ${t.lng}`).join('<br>')}</div>` : ''}`
    : `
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
      </svg>`;

    return `
    <div class="page-head"><div><h2>▶️ Passeio em andamento — ${U.esc(c.nome)}</h2>
      <div class="page-sub">${ehGPS?'📡 GPS real do dispositivo':'🗺️ Rota simulada (GPS de demonstração)'} · iniciado às ${p.inicio}</div></div>
      <button class="btn ghost sm" data-action="passeioMinimizar">← Voltar à lista (rastreio continua)</button></div>
    <div class="grid g-32">
      <div class="walk-map card" style="padding:0">${area}</div>
      <div class="card">
        <h3>⏱️ Cronômetro e métricas</h3>
        <div class="walk-stats">
          <div class="walk-stat"><b id="w-tempo">${String(min).padStart(2,'0')}:${String(seg).padStart(2,'0')}</b><span>Tempo</span></div>
          <div class="walk-stat"><b id="w-km">${km.toFixed(2)}</b><span>Distância (km)</span></div>
          <div class="walk-stat"><b id="w-vel">${U.clamp(vel,0,20).toFixed(1)}</b><span>Vel. média (km/h)</span></div>
          <div class="walk-stat"><b id="w-pontos">${s.pontos.length}</b><span>Pontos de interesse</span></div>
        </div>
        <div class="section-title" style="margin-top:6px">📍 Marcar ponto de interesse</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <button class="btn sm ghost" data-action="poi:Xixi">🚩 Xixi</button>
          <button class="btn sm ghost" data-action="poi:Cocô">💩 Cocô</button>
          <button class="btn sm ghost" data-action="poi:Pausa para água">💧 Pausa p/ água</button>
          <button class="btn sm ghost" data-action="poi:Encontro com cão">🐾 Encontro c/ cão</button>
        </div>
        <div class="section-title">Pontos registrados</div>
        <div id="poi-list" style="font-size:12.5px;color:var(--text-2)">${s.pontos.length?s.pontos.map(x=>`<div>• ${x.hora} — ${U.esc(x.tipo)}</div>`).join(''):'Nenhum ponto ainda.'}</div>
        ${ehGPS?'<button class="btn sm ghost block" style="margin-top:10px" data-action="passeioModoSim">🔄 Trocar para rota simulada</button>':''}
        <button class="btn green block" style="margin-top:16px" data-action="passeioFinalizar">🏁 Finalizar passeio</button>
      </div>
    </div>`;
  },

  /* ---- Desenho no mapa ---- */
  garantirMapa(lat, lng){
    if(!window.L || this.gps.mapa) return;
    this.gps.mapa = L.map('map-walk').setView([lat, lng], 17);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '© OpenStreetMap'
    }).addTo(this.gps.mapa);
    this.gps.linha = L.polyline([], {color:'var(--accent)', weight:4, opacity:.9}).addTo(this.gps.mapa);
  },
  desenharNoMapa(novo, anterior){
    if(!window.L || !document.getElementById('map-walk')) return;
    this.garantirMapa(novo.lat, novo.lng);
    this.gps.linha.addLatLng([novo.lat, novo.lng]);
    if(!this.gps.marcador){
      this.gps.marcador = L.circleMarker([novo.lat, novo.lng], {radius:8, color:'#fff', weight:2, fillColor:'#f59e0b', fillOpacity:1}).addTo(this.gps.mapa);
    } else this.gps.marcador.setLatLng([novo.lat, novo.lng]);
    this.gps.mapa.panTo([novo.lat, novo.lng]);
  },
  atualizarInfoGPS(pos){
    const el = document.getElementById('gps-info');
    if(el) el.innerHTML = `📡 Sinal ativo · precisão ±${Math.round(pos.coords.accuracy||0)} m · ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)} · ${pos.coords.speed ? (pos.coords.speed*3.6).toFixed(1)+' km/h instantânea' : 'parado ou velocidade indisponível'}`;
  },
  atualizarStats(){
    const s = this.sim;
    const min = Math.floor(this.segundos()/60), seg = this.segundos()%60, km = s.dist/1000;
    const vel = this.segundos() > 10 ? km/(this.segundos()/3600) : 0;
    const t = document.getElementById('w-tempo'); if(t) t.textContent = `${String(min).padStart(2,'0')}:${String(seg).padStart(2,'0')}`;
    const k = document.getElementById('w-km'); if(k) k.textContent = km.toFixed(2);
    const v = document.getElementById('w-vel'); if(v) v.textContent = U.clamp(vel,0,20).toFixed(1);
    const n = document.getElementById('w-pontos'); if(n) n.textContent = s.pontos.length;
  },

  tick(){
    const s = this.sim; if(!s.ativo) return;
    const seg = this.segundos();
    if(s.modo !== 'gps'){
      s.idxRota = (s.idxRota + 1) % ROTA.length;
      const prev = ROTA[(ROTA.length + s.idxRota - 2) % ROTA.length], cur = ROTA[(ROTA.length + s.idxRota - 1) % ROTA.length];
      s.dist += Math.hypot(cur[0]-prev[0], cur[1]-prev[1]) * 0.9;
      const el = document.getElementById('walker');
      if(el) el.setAttribute('transform', `translate(${cur[0]-70},${cur[1]-70})`);
      const rotaG = document.getElementById('rota');
      if(rotaG && s.idxRota % 2 === 0){
        const pt = document.createElementNS('http://www.w3.org/2000/svg','circle');
        pt.setAttribute('cx', cur[0]); pt.setAttribute('cy', cur[1]); pt.setAttribute('r','2.5'); pt.setAttribute('fill','var(--accent)');
        rotaG.appendChild(pt);
      }
    }
    const min = Math.floor(seg/60), segr = seg%60, km = s.dist/1000;
    const vel = seg > 10 ? km/(seg/3600) : 0;
    const t = document.getElementById('w-tempo'); if(t) t.textContent = `${String(min).padStart(2,'0')}:${String(segr).padStart(2,'0')}`;
    const k = document.getElementById('w-km'); if(k) k.textContent = km.toFixed(2);
    const v = document.getElementById('w-vel'); if(v) v.textContent = U.clamp(vel,0,20).toFixed(1);
  },

  addPOI(tipo){
    const s = this.sim; if(!s.ativo) return;
    let pos, icoMap = {Xixi:'🚩', 'Cocô':'💩', 'Pausa para água':'💧', 'Encontro com cão':'🐾'};
    if(s.modo === 'gps' && s.fix){
      pos = {lat:s.fix.lat, lng:s.fix.lng};
      if(window.L && this.gps.mapa){
        L.marker([pos.lat, pos.lng]).addTo(this.gps.mapa).bindPopup(`${icoMap[tipo]} ${tipo} · ${U.nowHM()}`).openPopup();
      }
    } else if(s.modo !== 'gps'){
      const px = ROTA[(s.idxRota - 1 + ROTA.length) % ROTA.length];
      pos = {x:px[0], y:px[1]};
      const g = document.getElementById('pois');
      if(g){
        const t = document.createElementNS('http://www.w3.org/2000/svg','text');
        t.setAttribute('x', pos.x-6); t.setAttribute('y', pos.y-10); t.setAttribute('font-size','13');
        t.textContent = icoMap[tipo] || '📍';
        g.appendChild(t);
      }
    } else { U.toast('Aguardando sinal de GPS para marcar o ponto…', true); return; }
    s.pontos.push({tipo, hora:U.nowHM(), ...(pos.lat!==undefined?{lat:pos.lat,lng:pos.lng}:{x:pos.x,y:pos.y})});
    const list = document.getElementById('poi-list');
    if(list) list.innerHTML = s.pontos.map(p=>`<div>• ${p.hora} — ${U.esc(p.tipo)}</div>`).join('');
    const n = document.getElementById('w-pontos'); if(n) n.textContent = s.pontos.length;
    U.toast('Ponto marcado: ' + tipo);
  },

  finalizar(){
    const s = this.sim; if(!s.ativo) return;
    const p = DB.get().passeios.find(x => x.id === s.id);
    const km = s.dist/1000, min = Math.max(1, Math.round(this.segundos()/60));
    p.status = 'Concluído'; p.fim = U.nowHM(); p.km = km; p.duracao = min;
    p.velMedia = min ? (km/(min/60)) : 0; p.pontos = s.pontos;
    if(s.modo === 'gps') p.track = s.track;
    s.ativo = false;
    this.pararGPS();
    this.limparMapa();
    clearInterval(this._timer); this._timer = null;
    DB.save();
    const c = DB.cao(p.caoId);
    DB.addXP(c.id, 15);
    if(p.velMedia <= 4.2) DB.addMedalha(c.id, 'Passeio Zen');
    this.resumo(p.id, true);
  },
  minimizar(){
    if(this._timer){ clearInterval(this._timer); this._timer = null; }
    this.limparMapa();
    this.sim.ativo = false;
    App.go('passeios');
  },
  limparMapa(){
    if(this.gps.mapa){ try{ this.gps.mapa.remove(); }catch(e){} }
    this.gps.mapa = null; this.gps.linha = null; this.gps.marcador = null;
  },

  resumo(id, toast){
    const p = DB.get().passeios.find(x => x.id === id); if(!p) return;
    const c = DB.cao(p.caoId), t = DB.tutor(c.tutorId);
    U.modal('Resumo da rota — ' + U.esc(c.nome), `
      ${p.track && p.track.length > 1 && window.L ? '<div id="map-resumo" style="height:260px;border-radius:12px;margin-bottom:14px"></div>' : ''}
      <div class="print-area" id="res-area">
        <h1>🚶 Relatório de Passeio</h1>
        <p style="color:#555">Escola Canina PatAmiga — Serviço de Dog Walker</p>
        <table><tr><th>Aluno</th><td>${U.esc(c.nome)}</td><th>Tutor(a)</th><td>${U.esc(t.nome)}</td></tr>
        <tr><th>Data</th><td>${U.fmtBR(p.data)}</td><th>Walker</th><td>${U.esc(DB.nomeProf(p.profId))}</td></tr>
        <tr><th>Início / Fim</th><td>${p.inicio} → ${p.fim}</td><th>Modo</th><td>${p.modo==='gps'?'📡 GPS real':'🗺️ Simulado'}</td></tr>
        <tr><th>Distância</th><td><b>${p.km.toFixed(2)} km</b></td><th>Velocidade média</th><td>${(p.velMedia||0).toFixed(1)} km/h</td></tr></table>
        <b>Pontos de interesse registrados:</b>
        ${p.pontos.length ? `<ul style="margin:8px 0 0 20px">${p.pontos.map(x=>`<li style="font-size:13px">${x.hora} — ${U.esc(x.tipo)}${x.lat?` <span style="color:#888">(${x.lat}, ${x.lng})</span>`:''}</li>`).join('')}</ul>` : '<p style="color:#777;font-size:13px">Nenhum ponto registrado.</p>'}
        ${p.track && p.track.length ? `<p style="margin-top:10px;font-size:12px;color:#555">Trajeto GPS: ${p.track.length} coordenadas registradas (disponíveis para integração futura com APIs de logística).</p>` : ''}
      </div>`,
      `<button class="btn ghost" data-action="closeModal">Fechar</button>
       ${!p.cobrado?`<button class="btn ghost" data-action="passeioCobrar:${p.id}">💰 Gerar cobrança (${U.fmtMoney(35)})</button>`:'<span class="badge b-green">💰 Cobrado</span>'}
       <button class="btn" onclick="window.print()">🖨️ Imprimir / PDF</button>`);
    if(p.track && p.track.length > 1 && window.L && document.getElementById('map-resumo')){
      const m = L.map('map-resumo');
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom:19, attribution:'© OpenStreetMap'}).addTo(m);
      const linha = L.polyline(p.track.map(t=>[t.lat,t.lng]), {color:'#0d5c63', weight:4}).addTo(m);
      m.fitBounds(linha.getBounds(), {padding:[20,20]});
    }
    if(toast) U.toast(`Passeio concluído: ${p.km.toFixed(2)} km em ${p.duracao} min · +15 XP`);
  }
};
const ROTA = [[70,70],[110,62],[155,70],[190,95],[210,150],[230,200],[260,225],[300,215],[335,190],[345,150],[330,110],[295,85],[250,72],[200,60],[150,55],[100,58]];
