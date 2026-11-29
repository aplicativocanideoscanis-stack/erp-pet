/* ============ Módulo 4: Evolução dos Alunos e Gamificação ============ */
window.PAGES = window.PAGES || {};
PAGES.evolucao = {
  caoSel:null,
  render(){
    const D = DB.get();
    if(!this.caoSel || !DB.cao(this.caoSel)) this.caoSel = (D.caes[0]||{}).id;
    const c = DB.cao(this.caoSel); if(!c) return '<div class="empty">Cadastre um aluno primeiro.</div>';
    const pat = DB.patente(c.xp||0);
    const aulas = D.aulas.filter(a => a.caoId === c.id).sort((a,b)=>a.data.localeCompare(b.data));
    const CRIT = [['foco','Foco'],['execucao','Execução'],['distracao','Distração'],['motivacao','Motivação'],['autocontrole','Autocontrole']];

    const mediaSemana = i => {
      const fatia = aulas.slice(Math.max(0, aulas.length-4+i), Math.max(0, aulas.length-4+i+1));
      if(!fatia.length) return null;
      return U.avg(fatia.flatMap(a => CRIT.map(([k])=>a.notas[k])));
    };
    const semanas = aulas.map((a,i) => ({label:'Aula '+(i+1),
      v: U.avg(CRIT.map(([k])=>a.notas[k]))}));
    const ultimos = CRIT.map(([k,l]) => {
      const vals = aulas.slice(-3).map(a=>a.notas[k]);
      return {label:l, v: vals.length ? U.avg(vals) : 0};
    });

    const rankings = [...D.caes].map(x => ({cao:x, xp:x.xp||0})).sort((a,b)=>b.xp-a.xp);

    return `
    <div class="page-head"><div><h2>📊 Evolução & Gamificação</h2><div class="page-sub">Progresso técnico, patentes caninas, XP e conquistas</div></div>
      <select style="width:auto" data-input="evolucaoCao">${U.selectOptions(D.caes,'id',x=>x.nome,c.id)}</select></div>

    <div class="grid g-32" style="margin-bottom:16px">
      <div class="card"><h3>📈 Evolução da média técnica — ${U.esc(c.nome)}</h3>
        ${semanas.length ? CH.lineChart([{nome:'Média dos 5 critérios', cor:'var(--primary)', data:semanas}], {h:250})
          : '<div class="empty"><span class="e-ico">🎓</span>Ainda sem aulas registradas para este aluno.</div>'}
      </div>
      <div class="card"><h3>🕸️ Radar da última aula</h3>
        <div style="display:flex;justify-content:center">${CH.radarChart(ultimos)}</div>
      </div>
    </div>

    <div class="grid g-3" style="margin-bottom:16px">
      <div class="card"><h3>${pat.atual.ico} Patente atual</h3>
        <b style="font-size:18px">${pat.atual.nome}</b>
        <div class="xp-bar" style="margin:10px 0 6px"><div style="width:${pat.progresso}%"></div></div>
        <div style="font-size:12.5px;color:var(--text-2)">${c.xp||0} XP ${pat.proxima?`· faltam ${pat.falta} XP para <b>${pat.proxima.nome}</b>`:'· nível máximo!'}</div></div>
      <div class="card"><h3>🏅 Medalhas conquistadas</h3>
        <div style="display:flex;gap:9px;flex-wrap:wrap">
          ${(c.medalhas||[]).length ? c.medalhas.map(m=>`<div class="medal"><span class="m-ico">🏅</span>${U.esc(m)}</div>`).join('')
            : '<div class="page-sub">Nenhuma medalha ainda — conclua metas nas aulas!</div>'}
        </div>
        <div style="margin-top:12px"><button class="btn sm ghost" data-action="caoAbrir:${c.id}">Gerenciar medalhas no prontuário →</button></div></div>
      <div class="card"><h3>🏆 Ranking da matilha</h3>
        ${rankings.map((r,i) => `<div style="display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid var(--border)">
          <b style="width:20px;color:${i===0?'var(--accent)':'var(--text-2)'}">${i+1}º</b>
          <span style="flex:1;font-weight:600">${DB.patente(r.xp).atual.ico} ${U.esc(r.cao.nome)}</span>
          <span class="badge ${r.cao.id===c.id?'b-amber':'b-gray'}">${r.xp} XP</span></div>`).join('')}
      </div>
    </div>

    <div class="card"><h3>🗂️ Trajetória detalhada por critério</h3>
      ${aulas.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Aula</th><th>Data</th><th>Plano</th>${CRIT.map(([_,l])=>`<th>${l}</th>`).join('')}<th>Média</th></tr></thead><tbody>
        ${aulas.map((a,i) => { const m = U.avg(CRIT.map(([k])=>a.notas[k])).toFixed(1);
          return `<tr><td><b>${i+1}</b></td><td>${U.fmtBR(a.data)}</td><td>${U.esc(DB.planoAula(a.planoId)?.titulo||'—')}</td>
          ${CRIT.map(([k])=>`<td>${a.notas[k]}</td>`).join('')}
          <td><span class="badge ${m>=7?'b-green':m>=5?'b-amber':'b-red'}">${m}</span></td></tr>`; }).join('')}
      </tbody></table></div>` : '<div class="empty">Sem dados de aulas.</div>'}
    </div>`;
  }
};
