/* ============ Módulo 3: Adestramento, Planos de Aula e Registro ============ */
window.PAGES = window.PAGES || {};
PAGES.treinamento = {
  tab:'planos',
  render(){
    const D = DB.get();
    const tabs = `<div class="tabs">
      <button class="tab ${this.tab==='planos'?'active':''}" data-action="treinTab:planos">📚 Planos de Aula</button>
      <button class="tab ${this.tab==='registro'?'active':''}" data-action="treinTab:registro">📝 Registro de Aulas</button>
      <button class="tab ${this.tab==='aulas'?'active':''}" data-action="treinTab:aulas">🗂️ Histórico</button></div>`;

    if(this.tab === 'planos') return tabs + `
      <div class="page-head"><div><h2>📚 Biblioteca de Planos de Aula</h2><div class="page-sub">Do nível filhote à obediência avançada — prontos para aplicação em campo</div></div></div>
      <div class="grid g-2">${D.planosAula.map(p => this.cardPlano(p)).join('')}</div>`;

    if(this.tab === 'registro') return tabs + `
      <div class="page-head"><div><h2>📝 Registro de Aula Estruturada</h2><div class="page-sub">Avaliação técnica com controles deslizantes + relatório para o tutor</div></div></div>
      <div class="card"><form id="frm-aula" data-form="salvarAula">
        <div class="frm-grid">
          <div><label>Aluno *</label><select name="caoId" required>${U.selectOptions(D.caes,'id',c=>c.nome,this.aulaDraft?.caoId)}</select></div>
          <div><label>Adestrador responsável *</label><select name="profId" required>${U.selectOptions(D.profissionais.filter(p=>p.cargo.includes('Adestrador')||p.cargo.includes('Monitor')),'id',p=>`${p.nome} — ${p.cargo}`,this.aulaDraft?.profId||'pro1')}</select></div>
          <div><label>Data *</label><input type="date" name="data" value="${this.aulaDraft?.data||U.todayISO()}" required></div>
          <div><label>Duração (min)</label><input type="number" name="duracao" value="${this.aulaDraft?.duracao||50}" min="15" step="5"></div>
          <div class="full"><label>Plano de aula aplicado *</label><select name="planoId" required>${U.selectOptions(D.planosAula,'id',p=>`${p.titulo} (${p.nivel})`,this.aulaDraft?.planoId||'pl2')}</select></div>
        </div>
        <div class="section-title">Avaliação técnica (0 a 10)</div>
        ${[['foco','Foco e Atenção'],['execucao','Execução do Comando'],['distracao','Resposta sob Distração'],['motivacao','Motivação / Energia'],['autocontrole','Autocontrole / Calma']]
          .map(([k,l]) => `<div class="slider-row"><div class="sr-head"><span>${l}</span><span id="sv-${k}">${this.aulaDraft?.notas?.[k] ?? 7}</span></div>
          <input type="range" name="nota-${k}" min="0" max="10" value="${this.aulaDraft?.notas?.[k] ?? 7}" data-input="slider"></div>`).join('')}
        <div class="frm-grid" style="margin-top:8px">
          <div class="full"><label>Observações técnicas do treinador</label><textarea name="obs" rows="2">${U.esc(this.aulaDraft?.obs||'')}</textarea></div>
          <div class="full"><label>Dificuldades encontradas</label><textarea name="dificuldades" rows="2">${U.esc(this.aulaDraft?.dificuldades||'')}</textarea></div>
          <div><label>Lição de casa para o tutor</label><textarea name="licao" rows="2">${U.esc(this.aulaDraft?.licao||'')}</textarea></div>
          <div><label>Feedback positivo</label><textarea name="feedback" rows="2">${U.esc(this.aulaDraft?.feedback||'')}</textarea></div>
        </div>
      </form>
      <div style="display:flex;gap:10px;margin-top:16px">
        <button class="btn" data-action="submitForm:frm-aula">💾 Salvar aula</button>
        <button class="btn warn" data-action="relatorioAula">📄 Gerar relatório para o tutor</button>
      </div></div>`;

    /* histórico */
    return tabs + `
      <div class="page-head"><div><h2>🗂️ Histórico de aulas</h2><div class="page-sub">${D.aulas.length} aulas registradas</div></div></div>
      <div class="card tbl-wrap"><table class="tbl"><thead><tr><th>Data</th><th>Aluno</th><th>Plano aplicado</th><th>Adestrador</th><th>Média</th><th></th></tr></thead><tbody>
      ${[...D.aulas].sort((a,b)=>b.data.localeCompare(a.data)).map(a => {
        const m = U.avg([a.notas.foco,a.notas.execucao,a.notas.distracao,a.notas.motivacao,a.notas.autocontrole]).toFixed(1);
        return `<tr><td>${U.fmtBR(a.data)}</td><td><b>${DB.nomeCao(a.caoId)}</b></td><td>${U.esc(DB.planoAula(a.planoId)?.titulo||'—')}</td>
        <td>${U.esc(DB.nomeProf(a.profId))}</td><td><span class="badge ${m>=7?'b-green':m>=5?'b-amber':'b-red'}">${m}/10</span></td>
        <td><button class="btn sm ghost" data-action="relatorioAula:${a.id}">📄 Relatório</button></td></tr>`;
      }).join('')}</tbody></table></div>`;
  },
  cardPlano(p){
    return `<div class="card">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
        <span class="badge ${p.nivel.includes('Filhote')?'b-teal':p.nivel.includes('Básica')?'b-blue':'b-purple'}">${p.nivel}</span>
        <span class="badge b-gray">⏱️ ${p.duracao} min</span>
        <button class="btn sm ghost" style="margin-left:auto" data-action="planoVer:${p.id}">Detalhes →</button></div>
      <b style="font-size:15.5px">${U.esc(p.titulo)}</b>
      <p style="color:var(--text-2);font-size:13px;margin-top:7px">${U.esc(p.objetivo)}</p>
      <div class="info-row"><span class="chip">🎯 ${p.criterios.length} critérios de aprovação</span><span class="chip">🧰 ${p.materiais.length} materiais</span></div>
    </div>`;
  },
  verPlano(id){
    const p = DB.planoAula(id);
    U.modal(`${U.esc(p.titulo)}`, `
      <span class="badge b-blue">${p.nivel}</span> <span class="badge b-gray">⏱️ ${p.duracao} minutos</span>
      <div class="section-title">🎯 Objetivo pedagógico</div><p style="font-size:13.5px">${U.esc(p.objetivo)}</p>
      <div class="section-title">🧰 Materiais necessários</div>
      <div class="info-row">${p.materiais.map(m=>`<span class="chip">${U.esc(m)}</span>`).join('')}</div>
      <div class="section-title">📋 Passo a passo da execução</div>
      <div class="timeline">${p.passos.map((s,i)=>`<div class="tl-item"><b style="font-size:13px">Etapa ${i+1}</b><div style="font-size:13px;color:var(--text-2)">${U.esc(s)}</div></div>`).join('')}</div>
      <div class="section-title">✅ Critérios de aprovação</div>
      ${p.criterios.map(c=>`<div class="chk" style="cursor:default"><span class="cb"></span><span style="font-size:13px">${U.esc(c)}</span></div>`).join('')}
      <div class="section-title">💡 Dicas para o tutor</div><p style="font-size:13.5px;background:var(--accent-soft);padding:12px;border-radius:10px">💡 ${U.esc(p.dicas)}</p>
    `, `<button class="btn ghost" data-action="closeModal">Fechar</button><button class="btn" data-action="treinTab:registro">Aplicar em aula →</button>`, 'lg');
  },
  /* relatório pronto para envio */
  relatorio(aulaId){
    const D = DB.get();
    let a;
    if(aulaId){ a = D.aulas.find(x => x.id === aulaId); }
    else {
      const f = document.getElementById('frm-aula');
      if(!f){ U.toast('Preencha o registro de aula primeiro.', true); return; }
      const fd = new FormData(f);
      a = {data:fd.get('data'), duracao:fd.get('duracao'), caoId:fd.get('caoId'), profId:fd.get('profId'), planoId:fd.get('planoId'),
        notas:{foco:+fd.get('nota-foco'), execucao:+fd.get('nota-execucao'), distracao:+fd.get('nota-distracao'), motivacao:+fd.get('nota-motivacao'), autocontrole:+fd.get('nota-autocontrole')},
        obs:fd.get('obs'), dificuldades:fd.get('dificuldades'), licao:fd.get('licao'), feedback:fd.get('feedback')};
    }
    if(!a){ U.toast('Aula não encontrada.', true); return; }
    const c = DB.cao(a.caoId), t = DB.tutor(c.tutorId), p = DB.planoAula(a.planoId);
    const N = [['Foco e Atenção',a.notas.foco],['Execução do Comando',a.notas.execucao],['Resposta sob Distração',a.notas.distracao],['Motivação / Energia',a.notas.motivacao],['Autocontrole / Calma',a.notas.autocontrole]];
    const media = U.avg(N.map(n=>n[1])).toFixed(1);
    U.modal('Relatório de aula — pronto para envio', `
      <div class="print-area" id="rel-area">
        <h1>📋 Relatório de Aula — Escola Canina PatAmiga</h1>
        <p style="color:#555">Aluno: <b>${U.esc(c.nome)}</b> (${U.esc(c.raca)}) · Tutor(a): ${U.esc(t.nome)}</p>
        <table><tr><th>Data</th><td>${U.fmtBR(a.data)} · ${a.duracao} min</td><th>Plano aplicado</th><td>${U.esc(p?.titulo||'—')}</td></tr>
        <tr><th>Adestrador(a)</th><td colspan="3">${U.esc(DB.nomeProf(a.profId))}</td></tr></table>
        <h3 style="margin:14px 0 8px">Avaliação técnica</h3>
        <table><tr>${N.map(n=>`<th>${n[0]}</th>`).join('')}<th>Média</th></tr>
        <tr>${N.map(n=>`<td>${n[1]}/10</td>`).join('')}<td><b>${media}/10</b></td></tr></table>
        ${a.obs?`<p><b>Observações técnicas:</b> ${U.esc(a.obs)}</p>`:''}
        ${a.dificuldades?`<p><b>Dificuldades encontradas:</b> ${U.esc(a.dificuldades)}</p>`:''}
        ${a.licao?`<p><b>Lição de casa:</b> ${U.esc(a.licao)}</p>`:''}
        ${a.feedback?`<p><b>Feedback positivo:</b> ${U.esc(a.feedback)}</p>`:''}
        <p style="margin-top:22px;color:#555;font-size:12px">Dúvidas? Fale com a equipe pelo WhatsApp ${U.esc(DB.prof(a.profId)?.telefone||'')}.</p>
      </div>`,
      `<button class="btn ghost" data-action="closeModal">Fechar</button>
       <button class="btn ghost" data-action="waRelatorio:${encodeURIComponent((t?U.waLink(t.telefone):''))}">📲 Enviar por WhatsApp</button>
       <button class="btn" onclick="window.print()">🖨️ Imprimir / PDF</button>`, 'lg');
  }
};
