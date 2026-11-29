/* ============ Gestão de Equipe (profissionais) ============ */
window.PAGES = window.PAGES || {};
PAGES.equipe = {
  render(){
    const D = DB.get();
    const carga = p => ({
      aulas: D.aulas.filter(a => a.profId === p.id).length,
      passeios: D.passeios.filter(x => x.profId === p.id).length,
      banhos: D.banhos.filter(x => x.profId === p.id).length,
      agenda: D.agenda.filter(x => x.profId === p.id).length
    });
    return `
    <div class="page-head"><div><h2>🧑‍🏫 Equipe</h2><div class="page-sub">Adestradores, monitores e profissionais de estética — cargas de trabalho em tempo real</div></div>
      <button class="btn" data-action="equipeNovo">＋ Novo profissional</button></div>
    <div class="grid g-2">
      ${D.profissionais.map(p => { const c = carga(p); return `
        <div class="card">
          <div style="display:flex;gap:14px;align-items:center;margin-bottom:12px">
            <div class="avatar" style="background:${p.cor};width:48px;height:48px;font-size:16px">${U.initials(p.nome)}</div>
            <div style="flex:1"><b style="font-size:15px">${U.esc(p.nome)}</b>
              <div style="font-size:12px;color:var(--text-2)">${U.esc(p.cargo)}</div></div>
            <button class="btn sm ghost" data-action="equipeEditar:${p.id}">Editar</button>
            <button class="btn sm ghost" style="color:var(--red)" data-action="equipeExcluir:${p.id}">🗑</button></div>
          <div style="font-size:13px;margin-bottom:10px">📞 ${U.esc(p.telefone)} <a href="${U.waLink(p.telefone)}" target="_blank" class="badge b-green" style="margin-left:6px">WhatsApp →</a></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <span class="badge b-blue">🎓 ${c.aulas} aulas</span>
            <span class="badge b-teal">🏡 ${c.agenda} agendamentos</span>
            <span class="badge b-amber">🚶 ${c.passeios} passeios</span>
            <span class="badge b-purple">🛁 ${c.banhos} atendimentos estéticos</span></div>
        </div>`;
      }).join('')}
    </div>`;
  },
  form(id){
    const p = id ? DB.prof(id) : {cor:'#0d5c63'};
    U.modal(id ? 'Editar profissional' : 'Novo profissional', `
      <form id="frm-prof" data-form="salvarProfissional" data-id="${id||''}">
        <div class="frm-grid">
          <div class="full"><label>Nome completo *</label><input name="nome" required value="${U.esc(p.nome||'')}"></div>
          <div><label>Cargo</label><select name="cargo">${['Adestrador Sênior','Adestrador','Monitor de Creche','Tosadora & Banhista','Dog Walker','Recepção'].map(c=>`<option ${p.cargo===c?'selected':''}>${c}</option>`).join('')}</select></div>
          <div><label>Telefone (WhatsApp)</label><input name="telefone" value="${U.esc(p.telefone||'')}"></div>
          <div class="full"><label>Cor no calendário</label><input type="color" name="cor" value="${p.cor||'#0d5c63'}" style="height:42px;padding:4px"></div>
        </div>
      </form>`,
      `<button class="btn ghost" data-action="closeModal">Cancelar</button><button class="btn" data-action="submitForm:frm-prof">Salvar</button>`);
  }
};
