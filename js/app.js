/* ============ App Shell: router, topbar, busca global, ações ============ */
window.App = (() => {
  const NAV = [
    {grupo:'Geral', itens:[['dashboard','📊','Dashboard']]},
    {grupo:'Alunos', itens:[['caes','🐕','Cães & Prontuários'],['tutores','👤','Tutores']]},
    {grupo:'Escola', itens:[['treinamento','🎓','Adestramento'],['evolucao','📈','Evolução & Gamificação']]},
    {grupo:'Operação', itens:[['creche',' daycare','Creche & Manejo'],['passeios','🚶','Dog Walker'],['estetica','🛁','Banho & Tosa'],['agenda','📅','Agenda']]},
    {grupo:'Gestão', itens:[['financeiro','💰','Financeiro'],['equipe','🧑‍🏫','Equipe']]}
  ];
  NAV[3].itens[0] = ['creche','🏡','Creche & Manejo'];
  let pagina = 'dashboard';
  let timerWalk = null;

  function sidebar(){
    const atual = pagina === 'tutores' ? 'tutores' : pagina;
    return `<div class="brand"><span class="paw">🐾</span> PatAmiga <span style="color:var(--accent)">ERP</span></div>
      <nav class="nav">${NAV.map(g => `<div class="nav-group">${g.grupo}</div>` +
        g.itens.map(([id,ico,lab]) => `<a href="#/${id}" class="${atual===id?'active':''}"><span class="ico">${ico}</span>${lab}</a>`).join('')
      ).join('')}</nav>
      <div class="side-foot">Escola Canina PatAmiga<br>v2.0 · dados locais (localStorage)<br>
        <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
          <button class="btn sm ghost" style="color:#cfe6e6;border-color:rgba(255,255,255,.3)" data-action="backupExportar" title="Baixar cópia de segurança em JSON">⬇ Backup</button>
          <button class="btn sm ghost" style="color:#cfe6e6;border-color:rgba(255,255,255,.3)" data-action="backupImportar" title="Restaurar cópia de segurança">⬆ Restaurar</button>
          <button class="btn sm ghost" style="color:#cfe6e6;border-color:rgba(255,255,255,.3)" data-action="resetDemo">↺ Demo</button>
        </div>
        <input type="file" id="import-file" accept="application/json,.json" style="display:none">
      </div>`;
  }
  function topbar(){
    return `<button class="burger" data-action="toggleMenu">☰</button>
      <div class="search-wrap">
        <span class="s-ico">🔎</span>
        <input id="busca" placeholder="Buscar cães, tutores… (Ctrl+K)" data-input="buscaGlobal" autocomplete="off">
        <div class="search-results" id="busca-result"></div>
      </div>
      <div class="topbar-right">
        <button class="icon-btn" data-action="toggleTema" title="Alternar tema">${DB.get().config.tema==='dark'?'☀️':'🌙'}</button>
        <button class="icon-btn" data-action="toggleNotif" title="Notificações">🔔${DB.alertas().length?'<span class="dot"></span>':''}</button>
        <div class="avatar">PA</div>
      </div>
      <div class="notif-panel" id="notif-panel">
        <div style="padding:13px 16px;font-weight:700;border-bottom:1px solid var(--border)">🔔 Alertas e notificações</div>
        ${DB.alertas().map(a=>`<div class="np-item" style="cursor:pointer" data-action="notifAbrir:${a.pagina}"><b>${a.ico} ${U.esc(a.tipo)}</b>${U.esc(a.txt)}</div>`).join('') || '<div class="np-item">✅ Nenhum alerta no momento.</div>'}
      </div>`;
  }

  function go(p, silent){
    pagina = p;
    if(!silent) location.hash = '/' + p;
    render();
  }
  function render(){
    if(pagina === 'tutores') pagina = 'caes', PAGES.caes.tab = 'tutores';
    else if(pagina === 'caes') PAGES.caes.tab = 'caes';
    const P = PAGES[pagina] || PAGES.dashboard;
    document.getElementById('sidebar').innerHTML = sidebar();
    document.getElementById('topbar').innerHTML = topbar();
    document.getElementById('content').innerHTML = P.render();
    document.querySelector('.sidebar')?.classList.remove('open');
    if(pagina === 'passeios' && PAGES.passeios.sim.ativo && !timerWalk){
      timerWalk = setInterval(() => PAGES.passeios.tick(), 400);
    }
  }

  /* ---- Registro central de ações ---- */
  const A = {};
  A.closeModal = () => U.closeModal();
  A.toggleMenu = () => document.querySelector('.sidebar').classList.toggle('open');
  A.toggleTema = () => {
    const d = DB.get();
    d.config.tema = d.config.tema === 'dark' ? 'light' : 'dark';
    DB.save();
    document.documentElement.setAttribute('data-theme', d.config.tema);
    render();
  };
  A.toggleNotif = () => document.getElementById('notif-panel').classList.toggle('open');
  A.notifAbrir = (el, pag) => { document.getElementById('notif-panel').classList.remove('open'); go(pag); };
  A.resetDemo = () => { if(confirm('Restaurar todos os dados de demonstração? Suas alterações serão perdidas.')){ DB.reset(); go(pagina, true); render(); U.toast('Demonstração restaurada.'); } };
  A.submitForm = (el, id) => document.getElementById(id)?.requestSubmit();

  /* Cães e tutores */
  A.caoNovo = () => PAGES.caes.formCao(null);
  A.caoAbrir = (el, id) => PAGES.caes.abrir(id);
  A.caoEditar = (el, id) => { U.closeModal(); PAGES.caes.formCao(id); };
  A.tutorNovo = () => PAGES.caes.formTutor(null);
  A.tutorEditar = (el, id) => PAGES.caes.formTutor(id);
  A.tutorFin = (el, id) => PAGES.caes.finTutor(id);
  A.vacinaNova = (el, id) => PAGES.caes.formVacina(id);
  A.certificado = (el, id) => PAGES.caes.certificado(id);
  A.medalhaToggle = (el, id, m) => {
    const ok = DB.addMedalha(id, m);
    U.toast(ok ? 'Medalha desbloqueada! 🏅' : 'Medalha removida.');
    PAGES.caes.abrir(id);
  };
  /* Backup / restauração */
  A.backupExportar = () => {
    U.download(`patamiga-backup-${U.todayISO()}.json`, JSON.stringify(DB.get(), null, 2));
    U.toast('Backup exportado. 💾');
  };
  A.backupImportar = () => {
    const inp = document.getElementById('import-file');
    inp.onchange = () => {
      const f = inp.files[0]; if(!f) return;
      const r = new FileReader();
      r.onload = () => {
        try{
          const dados = JSON.parse(r.result);
          if(!Array.isArray(dados.caes) || !Array.isArray(dados.tutores) || !Array.isArray(dados.lancamentos)) throw new Error('estrutura inválida');
          if(!confirm('Restaurar este backup? Os dados atuais serão substituídos.')) return;
          localStorage.setItem('patamiga_erp_v1', JSON.stringify(dados));
          location.reload();
        }catch(e){ U.toast('Arquivo de backup inválido.', true); }
      };
      r.readAsText(f); inp.value = '';
    };
    inp.click();
  };

  /* Equipe */
  A.equipeNovo = () => PAGES.equipe.form(null);
  A.equipeEditar = (el, id) => PAGES.equipe.form(id);
  A.equipeExcluir = (el, id) => {
    if(!confirm(`Excluir ${DB.nomeProf(id)} do quadro da equipe?`)) return;
    const d = DB.get();
    d.profissionais = d.profissionais.filter(p => p.id !== id);
    DB.save(); render(); U.toast('Profissional removido.');
  };

  /* Treinamento */
  A.treinTab = (el, t) => { PAGES.treinamento.tab = t; render(); };
  A.planoVer = (el, id) => PAGES.treinamento.verPlano(id);
  A.aulaNova = (el, caoId) => {
    U.closeModal();
    PAGES.treinamento.tab = 'registro';
    PAGES.treinamento.aulaDraft = {caoId, data:U.todayISO(), notas:{foco:7,execucao:7,distracao:7,motivacao:7,autocontrole:7}};
    go('treinamento');
  };
  A.relatorioAula = (el, id) => PAGES.treinamento.relatorio(id || null);
  A.waRelatorio = (el, url) => window.open(decodeURIComponent(url), '_blank');

  /* Evolução */
  A.evolucaoCao = v => { PAGES.evolucao.caoSel = v; render(); };

  /* Creche */
  A.crecheTab = (el, t) => { PAGES.creche.tab = t; render(); };
  A.checkinNovo = () => {
    const D = DB.get(), cd = DB.crecheHoje();
    const livres = D.caes.filter(c => !cd.presencas.some(p => p.caoId === c.id && p.checkin && !p.checkout));
    if(!livres.length){ U.toast('Todos os alunos já estão no pátio ou em casa.'); return; }
    U.modal('Check-in de aluno', `
      <div class="frm-grid" style="grid-template-columns:1fr">
        ${livres.map(c => `<button class="btn ghost block" data-action="checkin:${c.id}">🐾 ${U.esc(c.nome)} — ${U.esc(c.raca)} (${c.porte})</button>`).join('')}
      </div>`);
  };
  A.checkin = (el, id) => { U.closeModal(); PAGES.creche.checkin(id); };
  A.checkout = (el, id) => {
    const p = DB.presenca(id);
    p.checkout = U.nowHM();
    const total = p.rotina.alimentacao.length, feitas = p.rotina.alimentacao.filter(a=>a.feito).length;
    DB.save(); render();
    U.toast(`Check-out de ${DB.nomeCao(id)} registrado às ${p.checkout}.` + (feitas<total?` ⚠️ ${total-feitas} refeição(ões) sem registro.`:''));
  };
  A.rotinaAbrir = (el, id) => PAGES.creche.rotina(id);
  A.rotinaToggle = (el, caoId, campo, idx) => {
    const p = DB.presenca(caoId);
    if(campo === 'alim') p.rotina.alimentacao[+idx].feito = !p.rotina.alimentacao[+idx].feito;
    else p.rotina[campo] = !p.rotina[campo];
    DB.save(); render();
  };
  A.rotinaAddRefeicao = () => {
    const caoId = document.getElementById('frm-rotina').dataset.id;
    DB.presenca(caoId).rotina.alimentacao.push({hora:'12:00', tipo:'Ração da escola', gramas:0, apetite:'', feito:false});
    DB.save(); U.closeModal(); PAGES.creche.rotina(caoId);
  };
  A.limpezaNova = () => PAGES.creche.formLimpeza();
  A.limpezaCiclo = (el, id) => {
    const l = DB.get().limpeza.find(x => x.id === id);
    const ordem = ['Programado','Pendente','Concluído'];
    l.status = ordem[(ordem.indexOf(l.status)+1) % ordem.length];
    DB.save(); render();
  };

  /* Passeios */
  A.passeioNovo = () => PAGES.passeios.formNovo();
  A.passeioIniciar = (el, id) => PAGES.passeios.escolherModo(id);
  A.passeioIniciarModo = (el, id, modo) => PAGES.passeios.iniciar(id, modo);
  A.passeioModoSim = () => { PAGES.passeios.pararGPS(); PAGES.passeios.mudarParaSim(); };
  A.passeioRetomar = (el, id) => PAGES.passeios.retomar(id);
  A.passeioMinimizar = () => PAGES.passeios.minimizar();
  A.poi = (el, tipo) => PAGES.passeios.addPOI(decodeURIComponent(tipo));
  A.passeioFinalizar = () => PAGES.passeios.finalizar();
  A.passeioResumo = (el, id) => PAGES.passeios.resumo(id);

  /* Estética */
  A.banhoNovo = () => PAGES.estetica.formNovo();
  A.banhoAvancar = (el, id) => {
    const b = DB.get().banhos.find(x => x.id === id);
    b.status = PAGES.estetica.STAGES[PAGES.estetica.STAGES.indexOf(b.status)+1];
    if(b.status === 'Pronto para Retirada'){
      const c = DB.cao(b.caoId); DB.addXP(c.id, 10);
    }
    DB.save(); render(); U.toast('Status atualizado: ' + b.status);
  };
  A.banhoChecklist = (el, id, fase) => PAGES.estetica.checklist(id, fase);
  A.banhoCobrar = (el, id) => {
    const b = DB.get().banhos.find(x => x.id === id);
    const c = DB.cao(b.caoId);
    const valor = PAGES.estetica.total(b);
    DB.get().lancamentos.push({id:U.uid('fin'), tipo:'receita', categoria:'Banho/Tosa',
      descricao:`Serviços estéticos — ${c.nome} (${DB.nomeTutor(c.tutorId)})`, valor, data:U.todayISO(),
      status:'Pendente', tutorId:c.tutorId});
    b.cobrado = true;
    DB.save(); render(); U.toast(`Cobrança de ${U.fmtMoney(valor)} gerada no financeiro. 💰`);
  };
  A.passeioCobrar = (el, id) => {
    const p = DB.get().passeios.find(x => x.id === id);
    const c = DB.cao(p.caoId);
    const valor = 35;
    DB.get().lancamentos.push({id:U.uid('fin'), tipo:'receita', categoria:'Passeios',
      descricao:`Passeio avulso — ${c.nome} (${DB.nomeTutor(c.tutorId)})`, valor, data:U.todayISO(),
      status:'Pendente', tutorId:c.tutorId});
    p.cobrado = true;
    DB.save(); U.closeModal(); render(); U.toast(`Cobrança de ${U.fmtMoney(valor)} gerada no financeiro. 💰`);
  };

  /* Agenda */
  A.agendaNovo = () => PAGES.agenda.formNovo();
  A.agendaEditar = (el, id) => PAGES.agenda.formNovo(id);
  A.agendaVisao = (el, v) => { PAGES.agenda.visao = v; render(); };
  A.agendaNav = (el, dir) => {
    const n = +dir * (PAGES.agenda.visao==='mes'?30:PAGES.agenda.visao==='semana'?7:1);
    PAGES.agenda.refISO = U.addDays(PAGES.agenda.refISO, n); render();
  };
  A.agendaHoje = () => { PAGES.agenda.refISO = U.todayISO(); render(); };
  A.agendaDia = (el, iso) => { PAGES.agenda.refISO = iso; PAGES.agenda.visao = 'dia'; render(); };

  /* Financeiro */
  A.finTab = (el, t) => { PAGES.financeiro.tab = t; render(); };
  A.lancNovo = () => PAGES.financeiro.formNovo();
  A.lancPagar = (el, id) => {
    const l = DB.get().lancamentos.find(x => x.id === id);
    l.status = 'Pago'; DB.save(); render(); U.toast('Lançamento marcado como pago. ✔');
  };
  A.lancExcluir = (el, id) => {
    const d = DB.get();
    d.lancamentos = d.lancamentos.filter(x => x.id !== id);
    DB.save(); render(); U.toast('Lançamento excluído.');
  };
  A.recibo = (el, id) => PAGES.financeiro.recibo(id);
  A.finCSV = () => {
    const linhas = [['Data','Tipo','Categoria','Descrição','Tutor','Valor (R$)','Status']];
    [...DB.get().lancamentos].sort((a,b)=>a.data.localeCompare(b.data)).forEach(l => {
      linhas.push([U.fmtBR(l.data), l.tipo, l.categoria, l.descricao, l.tutorId?DB.nomeTutor(l.tutorId):'', String(l.valor).replace('.',','), l.status]);
    });
    const csv = '\uFEFF' + linhas.map(l => l.map(c => `"${String(c).replace(/"/g,'""')}"`).join(';')).join('\r\n');
    U.download(`patamiga-financeiro-${U.todayISO()}.csv`, csv, 'text/csv;charset=utf-8');
    U.toast('Relatório CSV exportado. 📥');
  };
  A.planoComercialNovo = () => {
    U.modal('Novo plano / pacote', `
      <form id="frm-pc" data-form="salvarPlanoComercial">
        <div class="frm-grid">
          <div><label>Nome *</label><input name="nome" required></div>
          <div><label>Categoria</label><select name="tipo">${['Creche','Adestramento','Passeios','Banho/Tosa'].map(t=>`<option>${t}</option>`).join('')}</select></div>
          <div><label>Preço (R$) *</label><input type="number" step="0.01" name="preco" required></div>
          <div><label>Descrição</label><input name="descricao"></div>
        </div>
      </form>`,
      `<button class="btn ghost" data-action="closeModal">Cancelar</button><button class="btn" data-action="submitForm:frm-pc">Salvar</button>`);
  };

  /* ---- Submissões de formulário ---- */
  const FORMS = {
    salvarCao(fd, id){
      const d = DB.get();
      const dados = {nome:fd.get('nome'), tutorId:fd.get('tutorId'), raca:fd.get('raca'), nascimento:fd.get('nascimento'),
        sexo:fd.get('sexo'), peso:+fd.get('peso')||0, porte:fd.get('porte'), temperamento:fd.get('temperamento'),
        castrado:fd.get('castrado')==='true', microchip:fd.get('microchip'), restricoes:fd.get('restricoes'),
        alergias:fd.get('alergias'), obs:fd.get('obs')};
      if(PAGES.caes.fotoPendente) dados.foto = PAGES.caes.fotoPendente;
      if(id){ Object.assign(DB.cao(id), dados); U.toast('Prontuário atualizado. ✅'); }
      else { dados.id = U.uid('cao'); dados.xp = 0; dados.medalhas = [];
        dados.vacinas = []; dados.vermifugo = {data:U.todayISO(), proxima:U.addDays(U.todayISO(),90)};
        d.caes.push(dados); U.toast('Aluno matriculado! 🐶'); }
      PAGES.caes.fotoPendente = null;
      DB.save(); U.closeModal(); render();
    },
    salvarTutor(fd, id){
      const d = DB.get();
      const dados = {nome:fd.get('nome'), cpf:fd.get('cpf'), telefone:fd.get('telefone'), email:fd.get('email'),
        endereco:fd.get('endereco'), contatoEmergencia:fd.get('contatoEmergencia')};
      if(id) Object.assign(DB.tutor(id), dados);
      else d.tutores.push({id:U.uid('tut'), ...dados});
      DB.save(); U.closeModal(); render(); U.toast('Tutor salvo. ✅');
    },
    salvarVacina(fd, caoId){
      const c = DB.cao(caoId);
      const dados = {tipo:fd.get('tipo'), data:fd.get('data'), validaAte:fd.get('validaAte')};
      if(dados.tipo === 'Vermífugo') c.vermifugo = {data:dados.data, proxima:dados.validaAte};
      else c.vacinas.push(dados);
      DB.save(); U.closeModal(); PAGES.caes.abrir(caoId); U.toast('Registro de saúde salvo. 💉');
    },
    salvarAula(fd){
      const d = DB.get();
      const notas = {foco:+fd.get('nota-foco'), execucao:+fd.get('nota-execucao'), distracao:+fd.get('nota-distracao'),
        motivacao:+fd.get('nota-motivacao'), autocontrole:+fd.get('nota-autocontrole')};
      const aula = {id:U.uid('aula'), caoId:fd.get('caoId'), profId:fd.get('profId'), data:fd.get('data'),
        duracao:+fd.get('duracao')||50, planoId:fd.get('planoId'), notas,
        obs:fd.get('obs'), dificuldades:fd.get('dificuldades'), licao:fd.get('licao'), feedback:fd.get('feedback')};
      d.aulas.push(aula);
      const media = U.avg(Object.values(notas));
      const xp = Math.round(10 + media*3);
      DB.addXP(aula.caoId, xp);
      if(notas.autocontrole >= 9) DB.addMedalha(aula.caoId, 'Rei do Fica');
      if(notas.foco >= 9) DB.addMedalha(aula.caoId, 'Elite em Foco');
      if(notas.distracao >= 9) DB.addMedalha(aula.caoId, 'Aqui Perfeito');
      PAGES.treinamento.aulaDraft = aula;
      DB.save(); render(); U.toast(`Aula registrada! Média ${media.toFixed(1)}/10 · +${xp} XP 🎖️`);
    },
    salvarCheckin(fd, caoId){
      const p = DB.presenca(caoId);
      p.checkin = fd.get('checkin'); p.grupo = fd.get('grupo');
      p.rotina.alimentacao[0].tipo = fd.get('tipoRacao');
      p.rotina.alimentacao[0].gramas = +fd.get('gramas')||0;
      p.rotina.medicacao = fd.get('medicacao') || 'Não';
      DB.save(); U.closeModal(); render(); U.toast(`Check-in de ${DB.nomeCao(caoId)} confirmado! 🐾`);
    },
    salvarRotina(fd, caoId){
      const p = DB.presenca(caoId);
      p.rotina.alimentacao.forEach((a,i) => {
        a.hora = fd.get(`alim-hora-${i}`); a.tipo = fd.get(`alim-tipo-${i}`);
        a.gramas = +fd.get(`alim-g-${i}`)||0; a.apetite = fd.get(`alim-ap-${i}`); a.feito = fd.get(`alim-f-${i}`) === 'true';
      });
      p.rotina.medicacao = fd.get('medicacao'); p.rotina.hidratacao = fd.get('hidratacao')==='true';
      p.rotina.descanso = fd.get('descanso')==='true'; p.rotina.enriquecimento = fd.get('enriquecimento')==='true';
      p.rotina.urina = fd.get('urina'); p.rotina.fezes = fd.get('fezes'); p.rotina.obs = fd.get('obs');
      DB.save(); U.closeModal(); render(); U.toast('Manejo salvo. ✅');
    },
    salvarLimpeza(fd){
      DB.get().limpeza.push({id:U.uid('lim'), setor:fd.get('setor'), tarefa:fd.get('tarefa'), frequencia:fd.get('frequencia'),
        responsavel:fd.get('responsavel'), horario:fd.get('horario'), produto:fd.get('produto'), status:'Pendente'});
      DB.save(); U.closeModal(); render(); U.toast('Tarefa de higienização criada. 🧹');
    },
    salvarPasseio(fd){
      DB.get().passeios.push({id:U.uid('pas'), caoId:fd.get('caoId'), data:fd.get('data'), horaPrev:fd.get('horaPrev'),
        duracaoPrev:+fd.get('duracaoPrev'), status:'Agendado', profId:fd.get('profId'), km:0, pontos:[], modo:fd.get('modo')});
      DB.save(); U.closeModal(); render(); U.toast('Passeio agendado. 🚶');
    },
    salvarBanho(fd){
      DB.get().banhos.push({id:U.uid('ban'), caoId:fd.get('caoId'), data:fd.get('data'), hora:fd.get('hora'),
        servicos:[...fd.getAll('servicos')], status:'Aguardando', profId:fd.get('profId'), obs:fd.get('obs'),
        checklist:{entrada:[], saida:[]}});
      DB.save(); U.closeModal(); render(); U.toast('Agendamento estético criado. 🛁');
    },
    salvarChecklistBanho(fd, id, fase){
      const b = DB.get().banhos.find(x => x.id === id);
      const ITENS = {
        entrada:['Sem nós aparentes no pelo','Sem parasitas (pulgas/carrapatos)','Sem lesões na pele','Ouvidos sem odor forte'],
        saida:['Pelos alinhados e secos','Unhas cortadas e limadas','Ouvidos limpos e secos','Sem irritações pós-procedimento']
      };
      b.checklist[fase] = ITENS[fase].map((t,i) => ({t, ok:fd.get(`chk-${i}`)==='on'}));
      b.obs = fd.get('obs');
      DB.save(); U.closeModal(); render(); U.toast(`Checklist de ${fase} salvo. ✅`);
    },
    salvarAgenda(fd, id){
      const d = DB.get();
      const dados = {tipo:fd.get('tipo'), titulo:fd.get('titulo'), caoId:fd.get('caoId'), data:fd.get('data'),
        hora:fd.get('hora'), duracao:+fd.get('duracao')||50, profId:fd.get('profId'), recorrente:fd.get('recorrente')==='true'};
      const conflito = PAGES.agenda.conflito(dados.tipo, dados.data, dados.hora, dados.duracao, dados.profId, id);
      if(conflito){
        U.toast(`⚠️ Conflito de horário: ${conflito.titulo} às ${conflito.hora} para o mesmo profissional.`, true);
        return;
      }
      if(id){ Object.assign(d.agenda.find(a => a.id === id), dados); U.toast('Agendamento atualizado. ✅'); }
      else {
        d.agenda.push({id:U.uid('agr'), ...dados});
        if(dados.recorrente){
          for(let i=1;i<=3;i++) d.agenda.push({id:U.uid('agr'), ...dados, data:U.addDays(dados.data, i*7)});
        }
        U.toast(dados.recorrente ? 'Agendamento criado com recorrência semanal (4 semanas). 🔁' : 'Agendamento criado. ✅');
      }
      DB.save(); U.closeModal(); PAGES.agenda.refISO = dados.data; render();
    },
    salvarLancamento(fd){
      DB.get().lancamentos.push({id:U.uid('fin'), tipo:fd.get('tipo'), categoria:fd.get('categoria'),
        descricao:fd.get('descricao'), valor:+fd.get('valor')||0, data:fd.get('data'),
        status:fd.get('status'), tutorId:fd.get('tutorId')||null});
      DB.save(); U.closeModal(); render(); U.toast('Lançamento registrado. 💰');
    },
    salvarPlanoComercial(fd){
      DB.get().planos.push({id:U.uid('pac'), nome:fd.get('nome'), tipo:fd.get('tipo'),
        preco:+fd.get('preco')||0, descricao:fd.get('descricao')||''});
      DB.save(); U.closeModal(); render(); U.toast('Plano criado. 🎁');
    },
    salvarProfissional(fd, id){
      const d = DB.get();
      const dados = {nome:fd.get('nome'), cargo:fd.get('cargo'), telefone:fd.get('telefone'), cor:fd.get('cor')};
      if(id) Object.assign(DB.prof(id), dados);
      else d.profissionais.push({id:U.uid('pro'), ...dados});
      DB.save(); U.closeModal(); render(); U.toast('Profissional salvo. ✅');
    }
  };

  /* ---- Delegação global de eventos ---- */
  document.addEventListener('click', e => {
    const tog = e.target.closest('[data-toggle-chk]');
    if(tog && !e.target.closest('button')){
      const cb = tog.querySelector('.cb'), inp = tog.querySelector('[data-chkinput]');
      tog.classList.toggle('done');
      const on = tog.classList.contains('done');
      cb.textContent = on ? '✓' : ''; if(inp) inp.value = on ? 'on' : '';
      return;
    }
    const el = e.target.closest('[data-action]');
    if(!el) return;
    const [nome, ...args] = el.dataset.action.split(':');
    if(A[nome]){ e.preventDefault(); A[nome](el, ...args); }
  });
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-form]');
    if(!f) return;
    e.preventDefault();
    const fn = FORMS[f.dataset.form];
    if(fn) fn(new FormData(f), f.dataset.id);
  });
  document.addEventListener('input', e => {
    const el = e.target.closest('[data-input]');
    if(!el) return;
    const k = el.dataset.input, v = el.value;
    if(k === 'slider'){ document.getElementById('sv-' + el.name.replace('nota-','')).textContent = el.value; }
    else if(k === 'filtroCaes'){ PAGES.caes.filtro = v; const pos = el.selectionStart; render();
      const ni = document.getElementById('f-caes'); ni.focus(); ni.setSelectionRange(pos,pos); }
    else if(k === 'filtroGrupo'){ PAGES.creche.filtroGrupo = v; render(); }
    else if(k === 'evolucaoCao'){ PAGES.evolucao.caoSel = v; render(); }
    else if(k === 'lancTipo'){ PAGES.financeiro.syncCategorias(); }
    else if(k === 'agFiltroTipo'){ PAGES.agenda.fTipo = v; render(); }
    else if(k === 'agFiltroProf'){ PAGES.agenda.fProf = v; render(); }
    else if(k === 'finFiltroStatus'){ PAGES.financeiro.fStatus = v; render(); }
    else if(k === 'fotoCao'){
      const f = el.files[0]; if(!f) return;
      U.resizeImage(f).then(data => { if(!data){ U.toast('Não foi possível ler a imagem.', true); return; }
        PAGES.caes.fotoPendente = data;
        document.getElementById('foto-preview').outerHTML = `<img src="${data}" id="foto-preview" style="width:56px;height:56px;border-radius:14px;object-fit:cover">`;
      });
    }
    else if(k === 'buscaGlobal'){
      const box = document.getElementById('busca-result');
      const f = v.trim().toLowerCase();
      if(!f){ box.classList.remove('open'); box.innerHTML=''; return; }
      const res = [
        ...DB.get().caes.filter(c => (c.nome+' '+c.raca).toLowerCase().includes(f)).slice(0,5)
          .map(c => ({ico:'🐕', txt:`${c.nome} — ${c.raca}`, sub:'Aluno · abrir prontuário', act:`caoAbrir:${c.id}`})),
        ...DB.get().tutores.filter(t => (t.nome+' '+t.cpf).toLowerCase().includes(f)).slice(0,3)
          .map(t => ({ico:'👤', txt:t.nome, sub:'Tutor', act:'goTutores'}))
      ];
      box.innerHTML = res.map(r => `<div class="sr" data-action="${r.act}"><span style="font-size:18px">${r.ico}</span>
        <div><b style="font-size:13px">${U.esc(r.txt)}</b><div style="font-size:11.5px;color:var(--text-2)">${r.sub}</div></div></div>`).join('')
        || '<div class="sr">Nenhum resultado.</div>';
      box.classList.add('open');
    }
  });
  document.addEventListener('change', e => {
    const el = e.target.closest('[data-input]');
    if(!el || el.dataset.input === 'slider') return;
    el.dispatchEvent(new Event('input', {bubbles:true}));
  });
  document.addEventListener('keydown', e => {
    if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'){ e.preventDefault(); document.getElementById('busca')?.focus(); }
    if(e.key === 'Escape') U.closeModal();
  });
  document.addEventListener('click', e => {
    const sr = e.target.closest('#busca-result .sr');
    if(sr){ document.getElementById('busca-result').classList.remove('open'); }
    if(!e.target.closest('.search-wrap')) document.getElementById('busca-result')?.classList.remove('open');
    if(!e.target.closest('#notif-panel') && !e.target.closest('[data-action="toggleNotif"]'))
      document.getElementById('notif-panel')?.classList.remove('open');
  });
  window.addEventListener('hashchange', () => {
    const p = location.hash.replace('#/','') || 'dashboard';
    if(p !== pagina) go(p, true);
  });

  /* goTutores extra */
  A.goTutores = () => go('tutores');

  /* Boot */
  document.documentElement.setAttribute('data-theme', DB.get().config.tema || 'light');
  go(location.hash.replace('#/','') || 'dashboard', true);
  return {go, render, actions:A, forms:FORMS};
})();
