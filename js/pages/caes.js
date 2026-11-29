/* ============ Módulo 2: Gestão de Alunos (Cães) e Tutores ============ */
window.PAGES = window.PAGES || {};
PAGES.caes = {
  tab:'caes',
  render(){
    const D = DB.get();
    if(this.tab === 'tutores') return this.renderTutores(D);
    const T = U.todayISO();
    const alertaCao = c => {
      const venc = (c.vacinas||[]).some(v => U.diffDays(T, v.validaAte) <= 30);
      const verm = c.vermifugo && U.diffDays(T, c.vermifugo.proxima) <= 0;
      return venc || verm;
    };
    return `
    <div class="page-head"><div><h2>🐕 Alunos (Cães)</h2><div class="page-sub">${D.caes.length} alunos matriculados — clique para abrir o prontuário completo</div></div>
      <button class="btn" data-action="caoNovo">+ Novo Aluno</button></div>
    <div class="filters"><input id="f-caes" placeholder="🔎 Buscar por nome, raça ou tutor…" data-input="filtroCaes" value="${U.esc(this.filtro||'')}">
      <select data-input="filtroCaes" id="f-porte"><option value="">Todos os portes</option>${['Pequeno','Médio','Grande'].map(p=>`<option ${this.fPorte===p?'selected':''}>${p}</option>`).join('')}</select></div>
    <div class="card tbl-wrap"><table class="tbl"><thead><tr>
      <th>Aluno</th><th>Tutor</th><th>Raça</th><th>Idade</th><th>Porte</th><th>Temperamento</th><th>Patente</th><th>Alertas</th></tr></thead><tbody>
      ${D.caes.filter(c => this.matchCao(c)).map(c => {
        const pat = DB.patente(c.xp||0);
        return `<tr class="click" data-action="caoAbrir:${c.id}">
          <td>${c.foto?`<img src="${c.foto}" style="width:34px;height:34px;border-radius:9px;object-fit:cover;vertical-align:middle"> `:''}<b>${U.esc(c.nome)}</b></td><td>${U.esc(DB.nomeTutor(c.tutorId))}</td><td>${U.esc(c.raca)}</td>
          <td>${U.age(c.nascimento)}</td><td>${c.porte}</td><td><span class="badge ${c.temperamento==='Sociável'?'b-green':c.temperamento==='Reativo'?'b-red':c.temperamento==='Medroso'?'b-blue':'b-amber'}">${c.temperamento}</span></td>
          <td>${pat.atual.ico} ${pat.atual.nome}</td>
          <td>${alertaCao(c) ? '<span class="badge b-red">⚠️ Vacinas/vermífugo</span>' : '<span class="badge b-green">Em dia</span>'}</td></tr>`;
      }).join('')}</tbody></table></div>`;
  },
  matchCao(c){
    const f = (this.filtro||'').toLowerCase();
    if(this.fPorte && c.porte !== this.fPorte) return false;
    return !f || (c.nome + ' ' + c.raca + ' ' + DB.nomeTutor(c.tutorId)).toLowerCase().includes(f);
  },
  renderTutores(D){
    return `
    <div class="page-head"><div><h2>👤 Tutores</h2><div class="page-sub">Cadastro completo, contato de emergência e histórico financeiro</div></div>
      <button class="btn" data-action="tutorNovo">+ Novo Tutor</button></div>
    <div class="grid g-2">
      ${D.tutores.map(t => {
        const fin = DB.get().lancamentos.filter(l => l.tutorId === t.id);
        const pago = U.sum(fin.filter(l=>l.status==='Pago'), l=>l.valor);
        const aberto = U.sum(fin.filter(l=>l.status!=='Pago' && l.tipo==='receita'), l=>l.valor);
        return `<div class="card">
          <div style="display:flex;gap:14px;align-items:center;margin-bottom:12px">
            <div class="avatar" style="width:48px;height:48px;font-size:16px">${U.initials(t.nome)}</div>
            <div style="flex:1"><b style="font-size:15px">${U.esc(t.nome)}</b>
              <div style="font-size:12px;color:var(--text-2)">CPF ${t.cpf}</div></div>
            <button class="btn sm ghost" data-action="tutorEditar:${t.id}">Editar</button></div>
          <div style="font-size:13px;color:var(--text-2);margin-bottom:6px">📍 ${U.esc(t.endereco)}</div>
          <div style="font-size:13px;margin-bottom:6px">📞 ${U.esc(t.telefone)} <a href="${U.waLink(t.telefone)}" target="_blank" class="badge b-green" style="margin-left:6px">WhatsApp →</a></div>
          <div style="font-size:13px;color:var(--text-2);margin-bottom:6px">✉️ ${U.esc(t.email)}</div>
          <div style="font-size:13px;color:var(--text-2);margin-bottom:12px">🚨 Emergência: ${U.esc(t.contatoEmergencia)}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
            ${DB.get().caes.filter(c=>c.tutorId===t.id).map(c=>`<span class="chip">🐾 ${U.esc(c.nome)}</span>`).join('')}</div>
          <div style="display:flex;gap:8px;align-items:center;border-top:1px solid var(--border);padding-top:11px">
            <span class="badge b-green">Pago: ${U.fmtMoney(pago)}</span>
            ${aberto>0?`<span class="badge b-red">Em aberto: ${U.fmtMoney(aberto)}</span>`:`<span class="badge b-gray">Sem pendências</span>`}
            <button class="btn sm ghost" style="margin-left:auto" data-action="tutorFin:${t.id}">Histórico</button></div>
        </div>`;
      }).join('')}
    </div>`;
  },

  /* ---- Prontuário ---- */
  abrir(id){
    const c = DB.cao(id), t = DB.tutor(c.tutorId), pat = DB.patente(c.xp||0);
    const aulas = DB.get().aulas.filter(a => a.caoId === id).sort((a,b)=>b.data.localeCompare(a.data));
    const T = U.todayISO();
    U.modal(`Prontuário — ${U.esc(c.nome)} ${pat.atual.ico}`, `
      <div class="dog-hero">
        ${c.foto?`<img src="${c.foto}" class="dog-avatar" style="object-fit:cover">`:'<div class="dog-avatar">🐶</div>'}
        <div style="flex:1;min-width:220px">
          <b style="font-size:18px">${U.esc(c.nome)}</b>
          <div style="color:var(--text-2)">${U.esc(c.raca)} · ${U.age(c.nascimento)} · ${c.sexo==='F'?'Fêmea':'Macho'} · ${c.peso} kg</div>
          <div class="info-row">
            <span class="chip">Porte: ${c.porte}</span>
            <span class="chip">${c.castrado?'Castrado(a)':'Não castrado(a)'}</span>
            <span class="chip">Microchip: ${c.microchip||'—'}</span>
            <span class="chip ${c.temperamento==='Reativo'?'': ''}" style="${c.temperamento==='Reativo'?'border-color:var(--red);color:var(--red)':''}">Temperamento: ${c.temperamento}</span>
          </div>
        </div>
        <a class="btn ghost sm" href="${U.waLink(t.telefone)}" target="_blank">WhatsApp do tutor</a>
      </div>

      <div class="section-title">🎖️ Gamificação — ${pat.atual.nome}</div>
      <div class="xp-bar" style="margin-bottom:6px"><div style="width:${pat.progresso}%"></div></div>
      <div style="font-size:12.5px;color:var(--text-2);margin-bottom:12px">${c.xp||0} XP ${pat.proxima?`· faltam ${pat.falta} XP para ${pat.proxima.nome}`:'· patente máxima atingida!'}</div>
      <div style="display:flex;gap:9px;flex-wrap:wrap">
        ${DB.MEDALHAS_DISPONIVEIS.map(m => `<div class="medal ${(c.medalhas||[]).includes(m)?'':'locked'}" style="cursor:pointer" data-action="medalhaToggle:${id}:${m}"><span class="m-ico">🏅</span>${m}</div>`).join('')}
      </div>
      <div style="margin-top:10px"><button class="btn sm ghost" data-action="certificado:${id}">📜 Emitir certificado de módulo</button></div>

      <div class="section-title">🩺 Saúde e vacinas</div>
      <table class="tbl"><thead><tr><th>Vacina</th><th>Aplicada em</th><th>Válida até</th><th>Status</th></tr></thead><tbody>
        ${(c.vacinas||[]).map(v => {
          const dias = U.diffDays(T, v.validaAte);
          return `<tr><td>${v.tipo}</td><td>${U.fmtBR(v.data)}</td><td>${U.fmtBR(v.validaAte)}</td>
            <td>${dias<0?'<span class="badge b-red">Vencida</span>':dias<=30?'<span class="badge b-amber">Vence em '+dias+'d</span>':'<span class="badge b-green">Válida</span>'}</td></tr>`;
        }).join('')}
        <tr><td>Vermífugo</td><td>${U.fmtBR(c.vermifugo.data)}</td><td>${U.fmtBR(c.vermifugo.proxima)}</td>
          <td>${U.diffDays(T,c.vermifugo.proxima)<=0?'<span class="badge b-red">Vencido</span>':'<span class="badge b-green">Válido</span>'}</td></tr>
      </tbody></table>
      <button class="btn sm ghost" data-action="vacinaNova:${id}">+ Registrar vacina/vermífugo</button>

      <div class="section-title">🍎 Restrições e alergias</div>
      <div class="info-row"><span class="chip">🚫 ${U.esc(c.restricoes)}</span><span class="chip" style="border-color:var(--red);color:var(--red)">⚠️ Alergias: ${U.esc(c.alergias)}</span></div>
      ${c.obs?`<div class="info-row"><span class="chip">📝 ${U.esc(c.obs)}</span></div>`:''}

      <div class="section-title">🎓 Histórico de aulas (${aulas.length})</div>
      ${aulas.length ? `<div class="timeline">${aulas.slice(0,6).map(a => `
        <div class="tl-item"><b style="font-size:13px">${U.fmtBR(a.data)} — ${U.esc(DB.planoAula(a.planoId)?.titulo||'')}</b>
        <div style="font-size:12.5px;color:var(--text-2)">Média ${(U.avg([a.notas.foco,a.notas.execucao,a.notas.distracao,a.notas.motivacao,a.notas.autocontrole])).toFixed(1)}/10 · ${a.duracao} min</div></div>`).join('')}</div>`
        : '<div class="page-sub">Nenhuma aula registrada ainda.</div>'}

      <div class="section-title">👤 Tutor</div>
      <div style="font-size:13.5px"><b>${U.esc(t.nome)}</b> · ${U.esc(t.telefone)}<div style="color:var(--text-2);font-size:12.5px">🚨 Emergência: ${U.esc(t.contatoEmergencia)}</div></div>
    `, `<button class="btn ghost" data-action="caoEditar:${id}">✏️ Editar prontuário</button><button class="btn" data-action="aulaNova:${id}">+ Registrar aula</button>`, 'lg');
  },
  formCao(id){
    const c = id ? DB.cao(id) : {tutorId:DB.get().tutores[0]?.id};
    const tutores = DB.get().tutores;
    U.modal(id ? 'Editar aluno' : 'Novo aluno', `
      <form id="frm-cao" data-form="salvarCao" data-id="${id||''}">
        <div class="frm-grid">
          <div><label>Nome *</label><input name="nome" required value="${U.esc(c.nome||'')}"></div>
          <div><label>Tutor *</label><select name="tutorId" required>${U.selectOptions(tutores,'id',t=>t.nome,c.tutorId)}</select></div>
          <div><label>Raça</label><input name="raca" value="${U.esc(c.raca||'')}"></div>
          <div><label>Data de nascimento</label><input type="date" name="nascimento" value="${c.nascimento||''}"></div>
          <div><label>Sexo</label><select name="sexo"><option value="M" ${c.sexo==='M'?'selected':''}>Macho</option><option value="F" ${c.sexo==='F'?'selected':''}>Fêmea</option></select></div>
          <div><label>Peso (kg)</label><input type="number" step="0.1" name="peso" value="${c.peso||''}"></div>
          <div><label>Porte</label><select name="porte">${['Pequeno','Médio','Grande'].map(p=>`<option ${c.porte===p?'selected':''}>${p}</option>`).join('')}</select></div>
          <div><label>Temperamento</label><select name="temperamento">${['Sociável','Reativo','Medroso','Dominante'].map(p=>`<option ${c.temperamento===p?'selected':''}>${p}</option>`).join('')}</select></div>
          <div><label>Castrado</label><select name="castrado"><option value="true" ${c.castrado?'selected':''}>Sim</option><option value="false" ${!c.castrado?'selected':''}>Não</option></select></div>
          <div><label>Microchip</label><input name="microchip" value="${U.esc(c.microchip||'')}"></div>
          <div class="full"><label>Restrições alimentares</label><input name="restricoes" value="${U.esc(c.restricoes||'')}"></div>
          <div class="full"><label>Alergias</label><input name="alergias" value="${U.esc(c.alergias||'')}"></div>
          <div class="full"><label>Observações</label><textarea name="obs" rows="2">${U.esc(c.obs||'')}</textarea></div>
          <div class="full"><label>Foto do aluno</label>
            <div style="display:flex;gap:12px;align-items:center">
              ${c.foto?`<img src="${c.foto}" id="foto-preview" style="width:56px;height:56px;border-radius:14px;object-fit:cover">`:'<div id="foto-preview" class="dog-avatar" style="width:56px;height:56px;font-size:24px;border-radius:14px">🐶</div>'}
              <input type="file" id="foto-input" accept="image/*" data-input="fotoCao" style="flex:1">
            </div></div>
        </div>
      </form>`,
      `<button class="btn ghost" data-action="closeModal">Cancelar</button><button class="btn" data-action="submitForm:frm-cao">Salvar</button>`);
  },
  formTutor(id){
    const t = id ? DB.tutor(id) : {};
    U.modal(id ? 'Editar tutor' : 'Novo tutor', `
      <form id="frm-tutor" data-form="salvarTutor" data-id="${id||''}">
        <div class="frm-grid">
          <div class="full"><label>Nome completo *</label><input name="nome" required value="${U.esc(t.nome||'')}"></div>
          <div><label>CPF</label><input name="cpf" value="${U.esc(t.cpf||'')}"></div>
          <div><label>Telefone (WhatsApp)</label><input name="telefone" value="${U.esc(t.telefone||'')}"></div>
          <div><label>E-mail</label><input type="email" name="email" value="${U.esc(t.email||'')}"></div>
          <div><label>Contato de emergência</label><input name="contatoEmergencia" value="${U.esc(t.contatoEmergencia||'')}"></div>
          <div class="full"><label>Endereço completo</label><input name="endereco" value="${U.esc(t.endereco||'')}"></div>
        </div>
      </form>`,
      `<button class="btn ghost" data-action="closeModal">Cancelar</button><button class="btn" data-action="submitForm:frm-tutor">Salvar</button>`);
  },
  formVacina(caoId){
    U.modal('Registrar vacina / vermífugo', `
      <form id="frm-vac" data-form="salvarVacina" data-id="${caoId}">
        <div class="frm-grid">
          <div><label>Tipo</label><select name="tipo">${['V8 (Polivalente)','V10 (Polivalente)','Antirrábica','Gripe Canina','Vermífugo','Valor 4 (Giárdia)'].map(t=>`<option>${t}</option>`).join('')}</select></div>
          <div><label>Data de aplicação</label><input type="date" name="data" value="${U.todayISO()}" required></div>
          <div class="full"><label>Válida até</label><input type="date" name="validaAte" required></div>
        </div>
      </form>`,
      `<button class="btn ghost" data-action="closeModal">Cancelar</button><button class="btn" data-action="submitForm:frm-vac">Salvar</button>`);
  },
  finTutor(id){
    const lanc = DB.get().lancamentos.filter(l => l.tutorId === id).sort((a,b)=>b.data.localeCompare(a.data));
    U.modal('Histórico financeiro — ' + U.esc(DB.nomeTutor(id)), `
      <table class="tbl"><thead><tr><th>Data</th><th>Descrição</th><th>Valor</th><th>Status</th></tr></thead><tbody>
      ${lanc.map(l => `<tr><td>${U.fmtBR(l.data)}</td><td>${U.esc(l.descricao)}</td><td><b>${U.fmtMoney(l.valor)}</b></td>
        <td><span class="badge ${l.status==='Pago'?'b-green':l.status==='Atrasado'?'b-red':'b-amber'}">${l.status}</span></td></tr>`).join('') || '<tr><td colspan="4" class="empty">Sem lançamentos.</td></tr>'}
      </tbody></table>`);
  },
  certificado(caoId){
    const c = DB.cao(caoId), pat = DB.patente(c.xp||0);
    const ultimoPlano = DB.get().aulas.filter(a=>a.caoId===caoId).sort((a,b)=>b.data.localeCompare(a.data))[0];
    U.modal('Certificado de conclusão de módulo', `
      <div class="print-area" id="cert-area">
        <h1>🎓 Certificado de Conclusão de Módulo</h1>
        <p style="color:#555">Escola Canina PatAmiga — Centro de Adestramento e Bem-Estar Animal</p>
        <p style="margin:18px 0">Certificamos que o aluno canino</p>
        <p style="font-size:24px;font-weight:800;color:#0d5c63">${U.esc(c.nome)}</p>
        <p style="margin:10px 0">(${U.esc(c.raca)}, tutor(a) ${U.esc(DB.nomeTutor(c.tutorId))})</p>
        <p style="margin:18px 0">concluiu com aprovação o módulo de</p>
        <p style="font-size:17px;font-weight:700">${U.esc(DB.planoAula(ultimoPlano?.planoId)?.titulo || 'Programa de Adaptação')}</p>
        <p style="margin:18px 0">atingindo a patente <b>${pat.atual.ico} ${pat.atual.nome}</b> com ${(c.xp||0)} pontos de experiência.</p>
        <div style="display:flex;justify-content:space-between;margin-top:46px">
          <div style="border-top:1.5px solid #333;padding-top:6px;width:220px;text-align:center;font-size:12px">${U.esc(DB.nomeProf('pro1'))}<br>Adestradora responsável</div>
          <div style="border-top:1.5px solid #333;padding-top:6px;width:220px;text-align:center;font-size:12px">São Paulo, ${U.fmtBR(U.todayISO())}<br>Data de emissão</div>
        </div>
      </div>`,
      `<button class="btn ghost" data-action="closeModal">Fechar</button><button class="btn" onclick="window.print()">🖨️ Imprimir / Salvar PDF</button>`);
  }
};
