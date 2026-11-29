/* ============ Módulo 8: Agenda Inteligente Unificada ============ */
window.PAGES = window.PAGES || {};
PAGES.agenda = {
  visao:'mes', refISO:U.todayISO(), fTipo:'', fProf:'',
  CORES:{'Aula':'#2563eb','Creche':'#0d9488','Dog Walker':'#f59e0b','Banho & Tosa':'#7c3aed'},
  render(){
    const D = DB.get();
    const evs = D.agenda.filter(a => (!this.fTipo || a.tipo === this.fTipo) && (!this.fProf || a.profId === this.fProf));
    const ref = new Date(this.refISO + 'T12:00:00');
    const nav = `<div class="cal-head">
      <button class="btn sm ghost" data-action="agendaNav:-1">‹</button>
      <h3 style="text-align:center">${ref.toLocaleDateString('pt-BR',{month:'long',year:'numeric',...(this.visao==='dia'?{day:'numeric'}:{})})}${this.visao!=='mes'?' — '+ref.toLocaleDateString('pt-BR',{month:'long'}):''}</h3>
      <button class="btn sm ghost" data-action="agendaNav:1">›</button>
      <button class="btn sm ghost" data-action="agendaHoje">Hoje</button></div>`;

    let body = '';
    if(this.visao === 'mes'){
      const primeiro = new Date(ref.getFullYear(), ref.getMonth(), 1);
      const offset = primeiro.getDay();
      const inicio = U.addDays(this.refISO.slice(0,8)+'01', -offset);
      const dows = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
      body = `<div class="cal-grid">${dows.map(d=>`<div class="dow">${d}</div>`).join('')}`;
      for(let i=0;i<42;i++){
        const iso = U.addDays(inicio, i);
        const inMes = iso.slice(0,7) === this.refISO.slice(0,7);
        const doDia = evs.filter(e => e.data === iso);
        body += `<div class="cal-day ${inMes?'':'other'} ${iso===U.todayISO()?'today':''}" data-action="agendaDia:${iso}">
          <div class="dnum">${+iso.slice(8,10)}</div>
          ${doDia.slice(0,3).map(e=>`<div class="cal-ev" style="background:${this.CORES[e.tipo]}" title="${U.esc(e.titulo)} ${e.hora}">${e.hora} ${U.esc(e.titulo)}</div>`).join('')}
          ${doDia.length>3?`<div style="color:var(--text-2)">+${doDia.length-3} mais</div>`:''}
        </div>`;
      }
      body += '</div>';
    } else if(this.visao === 'semana'){
      const dow = new Date(this.refISO+'T12:00:00').getDay();
      const seg = U.addDays(this.refISO, -dow);
      body = `<div class="grid" style="grid-template-columns:repeat(7,1fr);gap:8px">
        ${['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map((d,i) => {
          const iso = U.addDays(seg, i);
          const doDia = evs.filter(e => e.data === iso).sort((a,b)=>a.hora.localeCompare(b.hora));
          return `<div><div style="text-align:center;font-weight:700;font-size:12px;margin-bottom:6px">${d}<br>${iso===U.todayISO()?'<span class="badge b-amber">hoje</span>':iso.slice(8,10)}</div>
          ${doDia.map(e=>`<div class="cal-ev" style="background:${this.CORES[e.tipo]};margin-bottom:5px;padding:5px 7px" title="${U.esc(e.titulo)}">${e.hora} ${U.esc(e.titulo)}</div>`).join('') || '<div style="text-align:center;color:var(--text-2);font-size:11px">—</div>'}</div>`;
        }).join('')}</div>`;
    } else {
      const doDia = evs.filter(e => e.data === this.refISO).sort((a,b)=>a.hora.localeCompare(b.hora));
      body = `<div class="day-list">${doDia.map(e => `
        <div class="day-item"><span class="hora">${e.hora}</span>
          <div style="flex:1"><b>${U.esc(e.titulo)}</b>
          <div style="font-size:12px;color:var(--text-2)">${e.tipo} · ${U.esc(DB.nomeCao(e.caoId))} · ${U.esc(DB.nomeProf(e.profId))} · ${e.duracao} min ${e.recorrente?'· 🔁 recorrente':''}</div></div>
          <button class="btn sm ghost" data-action="agendaEditar:${e.id}">Editar</button></div>`).join('')
        || '<div class="empty"><span class="e-ico">🌙</span>Nenhum compromisso neste dia.</div>'}</div>`;
    }

    return `
    <div class="page-head"><div><h2>📅 Agenda Unificada</h2><div class="page-sub">Aulas, creche, passeios e estética em um só lugar — com prevenção de conflitos</div></div>
      <button class="btn" data-action="agendaNovo">＋ Novo agendamento</button></div>
    <div class="filters">
      <select data-input="agFiltroTipo"><option value="">Todas as categorias</option>${Object.keys(this.CORES).map(t=>`<option ${this.fTipo===t?'selected':''}>${t}</option>`).join('')}</select>
      <select data-input="agFiltroProf"><option value="">Todos os profissionais</option>${U.selectOptions(D.profissionais,'id',p=>p.nome,this.fProf)}</select>
      <div class="tabs" style="margin:0"><button class="tab ${this.visao==='dia'?'active':''}" data-action="agendaVisao:dia">Diária</button>
        <button class="tab ${this.visao==='semana'?'active':''}" data-action="agendaVisao:semana">Semanal</button>
        <button class="tab ${this.visao==='mes'?'active':''}" data-action="agendaVisao:mes">Mensal</button></div>
    </div>
    <div class="card">${nav}${body}</div>
    <div style="display:flex;gap:14px;margin-top:12px;font-size:12px;color:var(--text-2)">
      ${Object.entries(this.CORES).map(([t,c])=>`<span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${c};margin-right:5px"></i>${t}</span>`).join('')}
    </div>`;
  },

  formNovo(evId){
    const D = DB.get();
    const ev = evId ? D.agenda.find(a => a.id === evId) : {data:this.refISO, hora:'09:00', duracao:50, tipo:'Aula', recorrente:false};
    U.modal(evId ? 'Editar agendamento' : 'Novo agendamento', `
      <form id="frm-ag" data-form="salvarAgenda" data-id="${evId||''}">
        <div class="frm-grid">
          <div><label>Categoria</label><select name="tipo">${Object.keys(this.CORES).map(t=>`<option ${ev.tipo===t?'selected':''}>${t}</option>`).join('')}</select></div>
          <div><label>Aluno</label><select name="caoId">${U.selectOptions(D.caes,'id',c=>c.nome,ev.caoId)}</select></div>
          <div class="full"><label>Título *</label><input name="titulo" required value="${U.esc(ev.titulo||'')}"></div>
          <div><label>Data *</label><input type="date" name="data" value="${ev.data}" required></div>
          <div><label>Horário *</label><input name="hora" value="${ev.hora}" required></div>
          <div><label>Duração (min)</label><input type="number" name="duracao" value="${ev.duracao||50}"></div>
          <div><label>Profissional</label><select name="profId">${U.selectOptions(D.profissionais,'id',p=>p.nome,ev.profId||'pro1')}</select></div>
          <div class="full"><label>Recorrência</label><select name="recorrente"><option value="false">Único</option><option value="true" ${ev.recorrente?'selected':''}>Recorrente semanal (pacote mensal)</option></select></div>
        </div>
        <div id="ag-conflicto" style="margin-top:10px"></div>
      </form>`,
      `<button class="btn ghost" data-action="closeModal">Cancelar</button><button class="btn" data-action="submitForm:frm-ag">💾 Salvar</button>`);
  },
  conflito(tipo, data, hora, dur, profId, ignoreId){
    const toMin = t => (+t.slice(0,2))*60 + (+t.slice(3,5));
    const inicio = toMin(hora), fim = inicio + dur;
    return DB.get().agenda.find(a => a.data === data && a.id !== ignoreId && a.profId === profId && (() => {
      const ai = toMin(a.hora), af = ai + a.duracao;
      return inicio < af && ai < fim;
    })());
  }
};
