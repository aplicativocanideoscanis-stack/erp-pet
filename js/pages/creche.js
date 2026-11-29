/* ============ Módulo 5: Daycare, Rotina, Manejo e Biossegurança ============ */
window.PAGES = window.PAGES || {};
PAGES.creche = {
  tab:'patio',
  filtroGrupo:'',
  render(){
    const D = DB.get(), cd = DB.crecheHoje();
    const GRUPOS = ['Pequeno porte','Médio/Grande','Calmos','Alta energia'];
    const tabs = `<div class="tabs">
      <button class="tab ${this.tab==='patio'?'active':''}" data-action="crecheTab:patio">🐾 Pátio & Check-in</button>
      <button class="tab ${this.tab==='manejo'?'active':''}" data-action="crecheTab:manejo">🧼 Rotina & Manejo</button>
      <button class="tab ${this.tab==='limpeza'?'active':''}" data-action="crecheTab:limpeza">🧹 Limpeza & Biossegurança</button></div>`;

    if(this.tab === 'patio'){
      const ausentes = D.caes.filter(c => !cd.presencas.some(p => p.caoId === c.id && p.checkin && !p.checkout));
      return tabs + `
      <div class="page-head"><div><h2>🐾 Cães no pátio — ${U.fmtBR(cd.data)}</h2>
        <div class="page-sub">${DB.presentes().length} cães com check-in ativo · ocupação ${Math.round(DB.presentes().length/Math.max(1,D.caes.length)*100)}%</div></div>
        <button class="btn" data-action="checkinNovo">＋ Check-in de aluno</button></div>
      <div class="filters"><select data-input="filtroGrupo"><option value="">Todos os grupos</option>${GRUPOS.map(g=>`<option ${this.filtroGrupo===g?'selected':''}>${g}</option>`).join('')}</select></div>
      <div class="grid g-2">
        ${cd.presencas.filter(p => p.checkin && (!p.checkout || p.checkout === '—') && (!this.filtroGrupo || p.grupo === this.filtroGrupo)).map(p => {
          const c = DB.cao(p.caoId); if(!c) return '';
          const total = p.rotina.alimentacao.length, feitas = p.rotina.alimentacao.filter(a=>a.feito).length;
          return `<div class="card">
            <div style="display:flex;gap:13px;align-items:center">
              <div class="dog-avatar" style="width:52px;height:52px;font-size:24px;border-radius:14px">🐕</div>
              <div style="flex:1"><b style="font-size:15.5px">${U.esc(c.nome)}</b>
                <div style="font-size:12px;color:var(--text-2)">${U.esc(c.raca)} · ${c.porte} · entrada ${p.checkin}</div></div>
              <span class="badge b-teal">${p.grupo}</span></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0">
              <span class="badge ${feitas===total?'b-green':'b-amber'}">🍖 ${feitas}/${total} refeições</span>
              <span class="badge ${p.rotina.hidratacao?'b-green':'b-gray'}">💧 ${p.rotina.hidratacao?'Hidratado':'Hidratação pendente'}</span>
              <span class="badge ${p.rotina.descanso?'b-green':'b-gray'}">😴 ${p.rotina.descanso?'Descansou':'Sem descanso'}</span>
              <span class="badge ${p.rotina.fezes==='Normal'?'b-green':'b-amber'}">💩 ${p.rotina.fezes}</span></div>
            <div style="display:flex;gap:9px">
              <button class="btn sm ghost" data-action="rotinaAbrir:${p.caoId}">📋 Manejo do dia</button>
              <button class="btn sm warn" data-action="checkout:${p.caoId}">🏁 Check-out</button></div>
          </div>`;
        }).join('') || '<div class="empty" style="grid-column:1/-1"><span class="e-ico">🌤️</span>Nenhum cão no pátio neste grupo.</div>'}
      </div>
      <div class="section-title">Aguardando check-in hoje</div>
      <div style="display:flex;gap:9px;flex-wrap:wrap">
        ${ausentes.map(c => `<button class="btn ghost sm" data-action="checkin:${c.id}">＋ ${U.esc(c.nome)} (${c.porte})</button>`).join('') || '<span class="page-sub">Todos os alunos já estão em casa ou no pátio. 😊</span>'}
      </div>`;
    }

    if(this.tab === 'manejo'){
      return tabs + `
      <div class="page-head"><div><h2>🧼 Rotina e manejo por cão</h2><div class="page-sub">Alimentação, hidratação, medicação, descanso e registro fisiológico</div></div></div>
      <div class="grid g-2">
      ${cd.presencas.map(p => { const c = DB.cao(p.caoId); if(!c) return '';
        const total = p.rotina.alimentacao.length, feitas = p.rotina.alimentacao.filter(a=>a.feito).length;
        return `<div class="card">
          <b style="font-size:15px">🐕 ${U.esc(c.nome)}</b> <span class="badge b-gray">${p.grupo}</span>
          ${p.checkout?`<span class="badge b-gray" style="float:right">Saiu às ${p.checkout}</span>`:`<span class="badge b-teal" style="float:right">Presente</span>`}
          <div class="section-title" style="margin-top:12px">Refeições</div>
          ${p.rotina.alimentacao.map((a,i) => `<div class="chk ${a.feito?'done':''}" data-action="rotinaToggle:${p.caoId}:alim:${i}">
            <span class="cb">${a.feito?'✓':''}</span>
            <span style="flex:1;font-size:13px"><b>${a.hora}</b> — ${U.esc(a.tipo)} · ${a.gramas||0} g ${a.apetite?`· apetite: ${a.apetite}`:''}</span></div>`).join('')}
          <div class="chk ${p.rotina.hidratacao?'done':''}" data-action="rotinaToggle:${p.caoId}:hidratacao"><span class="cb">${p.rotina.hidratacao?'✓':''}</span><span style="font-size:13px">💧 Água fresca verificada / trocada</span></div>
          <div class="chk ${p.rotina.descanso?'done':''}" data-action="rotinaToggle:${p.caoId}:descanso"><span class="cb">${p.rotina.descanso?'✓':''}</span><span style="font-size:13px">😴 Período de descanso realizado</span></div>
          <div class="chk ${p.rotina.enriquecimento?'done':''}" data-action="rotinaToggle:${p.caoId}:enriquecimento"><span class="cb">${p.rotina.enriquecimento?'✓':''}</span><span style="font-size:13px">🧩 Enriquecimento ambiental (brinquedo interativo)</span></div>
          <div class="info-row" style="margin-top:10px">
            <span class="chip">💊 Medicação: ${U.esc(p.rotina.medicacao)}</span>
            <span class="chip">💧 Urina: ${p.rotina.urina}</span><span class="chip">💩 Fezes: ${p.rotina.fezes}</span></div>
          <button class="btn sm ghost" style="margin-top:10px" data-action="rotinaAbrir:${p.caoId}">Editar manejo completo →</button>
        </div>`;
      }).join('') || '<div class="empty" style="grid-column:1/-1">Nenhum check-in realizado hoje.</div>'}
      </div>`;
    }

    /* limpeza */
    const setores = [...new Set(DB.get().limpeza.map(l => l.setor))];
    return tabs + `
    <div class="page-head"><div><h2>🧹 Cronograma de higienização</h2><div class="page-sub">Setores: ${setores.join(' · ')}</div></div>
      <button class="btn" data-action="limpezaNova">＋ Nova tarefa</button></div>
    <div class="card tbl-wrap"><table class="tbl"><thead><tr><th>Setor</th><th>Tarefa</th><th>Frequência</th><th>Responsável</th><th>Horário</th><th>Produto</th><th>Status de inspeção</th><th></th></tr></thead><tbody>
      ${DB.get().limpeza.map(l => `<tr>
        <td><b>${U.esc(l.setor)}</b></td><td>${U.esc(l.tarefa)}</td><td>${l.frequencia}</td><td>${U.esc(l.responsavel)}</td>
        <td>${l.horario}</td><td>${U.esc(l.produto)}</td>
        <td><span class="badge ${l.status==='Concluído'?'b-green':l.status==='Pendente'?'b-amber':'b-blue'}">${l.status}</span></td>
        <td><button class="btn sm ghost" data-action="limpezaCiclo:${l.id}">⏭️ Avançar status</button></td></tr>`).join('')}
    </tbody></table></div>`;
  },

  checkin(caoId, hora){
    const c = DB.cao(caoId);
    const GRUPOS = ['Pequeno porte','Médio/Grande','Calmos','Alta energia'];
    const sug = c.porte==='Pequeno' ? 'Pequeno porte' : c.temperamento==='Sociável' ? 'Médio/Grande' : 'Alta energia';
    U.modal(`Check-in — ${U.esc(c.nome)}`, `
      <form id="frm-checkin" data-form="salvarCheckin" data-id="${caoId}">
        <div class="frm-grid">
          <div><label>Horário de entrada</label><input name="checkin" value="${hora||U.nowHM()}" required></div>
          <div><label>Matilha / grupo</label><select name="grupo">${GRUPOS.map(g=>`<option ${g===sug?'selected':''}>${g}</option>`).join('')}</select></div>
          <div class="full"><label>Refeição 1 — tipo</label><select name="tipoRacao"><option>Ração da escola</option><option>Ração da casa (tutor)</option></select></div>
          <div><label>Gramas</label><input type="number" name="gramas" value="${c.restricoes.includes('gramas')?110:100}"></div>
          <div><label>Medicação do dia</label><input name="medicacao" placeholder="Ex.: antibiótico 12h — ou 'Não'"></div>
        </div>
      </form>`,
      `<button class="btn ghost" data-action="closeModal">Cancelar</button><button class="btn green" data-action="submitForm:frm-checkin">✅ Confirmar check-in</button>`);
  },
  rotina(caoId){
    const p = DB.presenca(caoId), c = DB.cao(caoId);
    U.modal(`Manejo do dia — ${U.esc(c.nome)}`, `
      <form id="frm-rotina" data-form="salvarRotina" data-id="${caoId}">
        <div class="section-title" style="margin-top:0">🍖 Alimentação</div>
        <div id="alim-list">${p.rotina.alimentacao.map((a,i) => `
          <div class="frm-grid" style="grid-template-columns:80px 1.4fr 90px 1fr auto;align-items:end;margin-bottom:8px">
            <div><label>Hora</label><input name="alim-hora-${i}" value="${a.hora}"></div>
            <div><label>Tipo</label><input name="alim-tipo-${i}" value="${U.esc(a.tipo)}"></div>
            <div><label>Gramas</label><input type="number" name="alim-g-${i}" value="${a.gramas||0}"></div>
            <div><label>Apetite</label><select name="alim-ap-${i}">${['','Bom','Baixo','Recusou'].map(o=>`<option ${a.apetite===o?'selected':''}>${o}</option>`).join('')}</select></div>
            <div><label>Feita</label><select name="alim-f-${i}"><option value="true" ${a.feito?'selected':''}>Sim</option><option value="false" ${!a.feito?'selected':''}>Não</option></select></div>
          </div>`).join('')}</div>
        <button class="btn sm ghost" type="button" data-action="rotinaAddRefeicao">＋ Adicionar refeição</button>
        <div class="frm-grid" style="margin-top:14px">
          <div><label>Medicação</label><input name="medicacao" value="${U.esc(p.rotina.medicacao)}"></div>
          <div><label>Hidratação verificada</label><select name="hidratacao"><option value="true" ${p.rotina.hidratacao?'selected':''}>Sim</option><option value="false" ${!p.rotina.hidratacao?'selected':''}>Não</option></select></div>
          <div><label>Descanso realizado</label><select name="descanso"><option value="true" ${p.rotina.descanso?'selected':''}>Sim</option><option value="false" ${!p.rotina.descanso?'selected':''}>Não</option></select></div>
          <div><label>Enriquecimento ambiental</label><select name="enriquecimento"><option value="true" ${p.rotina.enriquecimento?'selected':''}>Sim</option><option value="false" ${!p.rotina.enriquecimento?'selected':''}>Não</option></select></div>
          <div><label>Urina</label><select name="urina">${['—','Normal','Alterada'].map(o=>`<option ${p.rotina.urina===o?'selected':''}>${o}</option>`).join('')}</select></div>
          <div><label>Fezes</label><select name="fezes">${['—','Normal','Alterada'].map(o=>`<option ${p.rotina.fezes===o?'selected':''}>${o}</option>`).join('')}</select></div>
          <div class="full"><label>Observações de manejo</label><textarea name="obs" rows="2">${U.esc(p.rotina.obs)}</textarea></div>
        </div>
      </form>`,
      `<button class="btn ghost" data-action="closeModal">Fechar</button><button class="btn" data-action="submitForm:frm-rotina">💾 Salvar manejo</button>`, 'lg');
  },
  formLimpeza(){
    U.modal('Nova tarefa de higienização', `
      <form id="frm-lim" data-form="salvarLimpeza">
        <div class="frm-grid">
          <div><label>Setor</label><select name="setor">${['Pátio A','Pátio B','Baias','Sala de Aula','Área de Banho','Recepção'].map(s=>`<option>${s}</option>`).join('')}</select></div>
          <div><label>Frequência</label><select name="frequencia">${['Diária','Semanal','Quinzenal','Mensal'].map(s=>`<option>${s}</option>`).join('')}</select></div>
          <div class="full"><label>Tarefa</label><input name="tarefa" required placeholder="Ex.: Desinfecção de bebedouros"></div>
          <div><label>Responsável</label><input name="responsavel" value="Lucas Ferreira"></div>
          <div><label>Horário</label><input name="horario" value="08:00"></div>
          <div class="full"><label>Produto utilizado</label><input name="produto" value="Amônia quaternária 2%"></div>
        </div>
      </form>`,
      `<button class="btn ghost" data-action="closeModal">Cancelar</button><button class="btn" data-action="submitForm:frm-lim">Salvar</button>`);
  }
};
