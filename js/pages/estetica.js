/* ============ Módulo 7: Banho, Tosa e Estética Animal ============ */
window.PAGES = window.PAGES || {};
PAGES.estetica = {
  STAGES: ['Aguardando','No Banho','Secagem/Tosa','Pronto para Retirada'],
  SERVICOS: ['Banho simples','Banho terapêutico','Hidratação','Tosa higiênica','Tosa na máquina','Tosa na tesoura','Corte de unhas','Limpeza de ouvidos'],
  PRECOS: {'Banho simples':75,'Banho terapêutico':110,'Hidratação':45,'Tosa higiênica':60,'Tosa na máquina':70,'Tosa na tesoura':90,'Corte de unhas':25,'Limpeza de ouvidos':20},
  total(b){ return U.sum(b.servicos, s => this.PRECOS[s]||0); },
  render(){
    const D = DB.get(), T = U.todayISO();
    const doDia = D.banhos.filter(b => b.data === T).concat(D.banhos.filter(b => b.data !== T && b.status !== 'Pronto para Retirada'));
    const cols = this.STAGES.map((st, si) => {
      const cards = doDia.filter(b => b.status === st);
      return `<div class="kb-col"><h4><span>${si===0?'🕐':si===1?'🛁':si===2?'💨':'✅'} ${st}</span><span>${cards.length}</span></h4>
        ${cards.map(b => {
          const c = DB.cao(b.caoId); if(!c) return '';
          const sig = this.STAGES[si+1];
          return `<div class="kb-card">
            <div style="display:flex;align-items:center;gap:8px">
              <b style="flex:1">🐕 ${U.esc(c.nome)}</b><span class="badge b-gray">${b.hora}</span></div>
            <div style="font-size:12px;color:var(--text-2);margin:6px 0">${b.servicos.map(U.esc).join(' · ')}</div>
            <div style="font-size:11.5px;color:var(--text-2)">✂️ ${U.esc(DB.nomeProf(b.profId))} · <b style="color:var(--text)">${U.fmtMoney(this.total(b))}</b></div>
            ${b.cobrado?'<span class="badge b-green" style="margin-top:6px">💰 Cobrado</span>':''}
            ${b.status==='Aguardando'?'<button class="btn sm ghost" style="margin-top:8px" data-action="banhoChecklist:'+b.id+':entrada">📋 Checklist de entrada</button>':''}
            ${b.status==='Pronto para Retirada'?'<button class="btn sm ghost" style="margin-top:8px" data-action="banhoChecklist:'+b.id+':saida">📋 Checklist de saída</button>':''}
            ${b.status==='Pronto para Retirada'&&!b.cobrado?`<button class="btn sm green" style="margin-top:8px" data-action="banhoCobrar:${b.id}">💰 Gerar cobrança (${U.fmtMoney(this.total(b))})</button>`:''}
            ${sig?`<button class="btn sm" style="margin-top:8px" data-action="banhoAvancar:${b.id}">→ ${sig}</button>`:'<button class="btn sm green" style="margin-top:8px" data-action="closeModal">🏁 Retirada concluída</button>'}
          </div>`;
        }).join('') || '<div class="page-sub" style="text-align:center;padding:14px">—</div>'}
      </div>`;
    }).join('');
    return `
    <div class="page-head"><div><h2>🛁 Banho, Tosa & Estética</h2><div class="page-sub">Centro estético integrado à creche e à escola · ${U.fmtBR(T)}</div></div>
      <button class="btn" data-action="banhoNovo">＋ Novo agendamento</button></div>
    <div class="kanban">${cols}</div>
    <div class="section-title">Serviços configurados</div>
    <div class="card"><div class="info-row">${this.SERVICOS.map(s=>`<span class="chip">✂️ ${s}</span>`).join('')}</div></div>`;
  },

  formNovo(){
    const D = DB.get();
    U.modal('Agendar banho / tosa', `
      <form id="frm-ban" data-form="salvarBanho">
        <div class="frm-grid">
          <div><label>Aluno *</label><select name="caoId" required>${U.selectOptions(D.caes,'id',c=>c.nome)}</select></div>
          <div><label>Profissional</label><select name="profId">${U.selectOptions(D.profissionais,'id',p=>p.nome,'pro3')}</select></div>
          <div><label>Data *</label><input type="date" name="data" value="${U.todayISO()}" required></div>
          <div><label>Horário *</label><input name="hora" value="10:00" required></div>
          <div class="full"><label>Serviços (Ctrl+clique para múltiplos)</label>
            <select name="servicos" multiple size="6">${this.SERVICOS.map(s=>`<option>${s}</option>`).join('')}</select></div>
          <div class="full"><label>Observações</label><input name="obs" placeholder="Ex.: usar shampoo terapêutico prescrito"></div>
        </div>
      </form>`,
      `<button class="btn ghost" data-action="closeModal">Cancelar</button><button class="btn" data-action="submitForm:frm-ban">Agendar</button>`);
  },

  checklist(id, fase){
    const b = DB.get().banhos.find(x => x.id === id); if(!b) return;
    const ITENS = {
      entrada:['Sem nós aparentes no pelo','Sem parasitas (pulgas/carrapatos)','Sem lesões na pele','Ouvidos sem odor forte'],
      saida:['Pelos alinhados e secos','Unhas cortadas e limadas','Ouvidos limpos e secos','Sem irritações pós-procedimento']
    };
    U.modal(`Checklist de ${fase} — ${DB.nomeCao(b.caoId)}`, `
      <form id="frm-chkban" data-form="salvarChecklistBanho" data-id="${id}" data-fase="${fase}">
        ${ITENS[fase].map((t,i) => {
          const saved = (b.checklist[fase]||[]).find(x=>x.t===t);
          return `<div class="chk ${saved?.ok?'done':''}" data-toggle-chk><span class="cb">${saved?.ok?'✓':''}</span>
            <span style="flex:1;font-size:13px">${t}</span>
            <input type="hidden" name="chk-${i}" value="${saved?.ok?'on':''}" data-chkinput></div>`;
        }).join('')}
        <div style="margin-top:10px"><label>Observações</label><textarea name="obs" rows="2">${U.esc(b.obs||'')}</textarea></div>
      </form>`,
      `<button class="btn ghost" data-action="closeModal">Fechar</button><button class="btn" data-action="submitForm:frm-chkban">💾 Salvar checklist</button>`);
  }
};
