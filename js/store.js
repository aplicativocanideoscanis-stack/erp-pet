/* ============ Store (persistência em LocalStorage) ============ */
window.DB = (() => {
  const KEY = 'patamiga_erp_v1';
  let data = null;

  function load(){
    try{
      const raw = localStorage.getItem(KEY);
      if(raw){ data = JSON.parse(raw); return; }
    }catch(e){ console.warn('Storage indisponível, usando memória.', e); }
    data = buildSeed();
    save();
  }
  function save(){
    try{ localStorage.setItem(KEY, JSON.stringify(data)); }catch(e){ /* modo memória */ }
  }
  function reset(){ data = buildSeed(); save(); }
  function get(){ return data; }

  /* ---- Lookups ---- */
  const cao = id => data.caes.find(c => c.id === id);
  const tutor = id => data.tutores.find(t => t.id === id);
  const prof = id => data.profissionais.find(p => p.id === id);
  const planoAula = id => data.planosAula.find(p => p.id === id);
  const nomeCao = id => (cao(id) || {}).nome || '—';
  const nomeTutor = id => (tutor(id) || {}).nome || '—';
  const nomeProf = id => (prof(id) || {}).nome || '—';

  /* ---- Gamificação ---- */
  const PATENTES = [
    {nome:'Filhote Recruta', min:0, ico:'🐾'},
    {nome:'Explorador Obediente', min:200, ico:'🦴'},
    {nome:'Cão Cidadão', min:450, ico:'🎖️'},
    {nome:'Mestre da Matilha', min:700, ico:'👑'},
    {nome:'Elite Canina', min:1000, ico:'🏆'}
  ];
  function patente(xp){
    let p = PATENTES[0], next = null;
    PATENTES.forEach((pt, i) => { if(xp >= pt.min){ p = pt; next = PATENTES[i+1] || null; } });
    return {atual:p, proxima:next,
      progresso: next ? Math.round(((xp - p.min) / (next.min - p.min)) * 100) : 100,
      falta: next ? next.min - xp : 0};
  }
  function addXP(caoId, xp){
    const c = cao(caoId); if(!c) return;
    c.xp = (c.xp || 0) + xp;
    save();
  }
  function addMedalha(caoId, medalha){
    const c = cao(caoId); if(!c) return false;
    c.medalhas = c.medalhas || [];
    if(c.medalhas.includes(medalha)) return false;
    c.medalhas.push(medalha); save(); return true;
  }
  const MEDALHAS_DISPONIVEIS = ['Rei do Fica','Passeio Zen','100% Sociável','Frequência Perfeita','Elite em Foco','Aqui Perfeito','Mestre da Guia'];

  /* ---- Check-ins creche ---- */
  function crecheHoje(){
    const T = U.todayISO();
    if(!data.crecheDia || data.crecheDia.data !== T){
      data.crecheDia = {data:T, presencas:[]}; save();
    }
    return data.crecheDia;
  }
  function presenca(caoId){
    const cd = crecheHoje();
    let p = cd.presencas.find(x => x.caoId === caoId);
    if(!p){ p = {caoId, checkin:'', checkout:'', grupo:'—',
      rotina:{alimentacao:[{hora:'08:00', tipo:'Ração da escola', gramas:0, apetite:'', feito:false},{hora:'17:30', tipo:'Ração da escola', gramas:0, apetite:'', feito:false}],
        hidratacao:false, medicacao:'Não', descanso:false, enriquecimento:false, urina:'—', fezes:'—', obs:''}};
      cd.presencas.push(p); save(); }
    return p;
  }
  const presentes = () => crecheHoje().presencas.filter(p => p.checkin && !p.checkout);

  /* ---- Alertas (notificações) ---- */
  function alertas(){
    const out = [];
    data.caes.forEach(c => {
      (c.vacinas || []).forEach(v => {
        const dias = U.diffDays(U.todayISO(), v.validaAte);
        if(dias < 0) out.push({ico:'💉', tipo:'Vacina vencida', txt:`${c.nome}: ${v.tipo} vencida há ${Math.abs(dias)} dia(s).`, pagina:'caes'});
        else if(dias <= 30) out.push({ico:'⏰', tipo:'Vacina a vencer', txt:`${c.nome}: ${v.tipo} vence em ${dias} dia(s).`, pagina:'caes'});
      });
      if(c.vermifugo && U.diffDays(U.todayISO(), c.vermifugo.proxima) <= 0)
        out.push({ico:'💊', tipo:'Vermifugação', txt:`${c.nome}: vermífugo vencido — administrar novo comprimido.`, pagina:'caes'});
    });
    presentes().forEach(p => {
      p.rotina.alimentacao.filter(a => a.feito === false && a.hora <= U.nowHM()).forEach(a =>
        out.push({ico:'🍖', tipo:'Alimentação pendente', txt:`${nomeCao(p.caoId)}: refeição das ${a.hora} ainda não registrada.`, pagina:'creche'}));
    });
    return out;
  }

  /* ---- Financeiro derivado ---- */
  function resumoMes(){
    const T = U.todayISO(); const mes = T.slice(0,7);
    const doMes = data.lancamentos.filter(l => l.data.slice(0,7) === mes);
    const rec = U.sum(doMes.filter(l => l.tipo==='receita'), l=>l.valor);
    const desp = U.sum(doMes.filter(l => l.tipo==='despesa'), l=>l.valor);
    return {receita:rec, despesa:desp, saldo:rec-desp, lanc:doMes};
  }
  function porCategoria(tipo){
    const {lanc} = resumoMes();
    const map = {};
    lanc.filter(l => l.tipo === tipo).forEach(l => map[l.categoria] = (map[l.categoria]||0) + l.valor);
    return map;
  }

  load();
  return {get, save, reset, cao, tutor, prof, planoAula, nomeCao, nomeTutor, nomeProf,
    patente, addXP, addMedalha, MEDALHAS_DISPONIVEIS, crecheHoje, presenca, presentes, alertas, resumoMes, porCategoria, PATENTES};
})();
