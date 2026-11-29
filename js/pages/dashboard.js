/* ============ Módulo 1: Dashboard Executivo ============ */
window.PAGES = window.PAGES || {};
PAGES.dashboard = {
  render(){
    const D = DB.get(), T = U.todayISO();
    const presentes = DB.presentes();
    const aulasHoje = D.agenda.filter(a => a.data === T && a.tipo === 'Aula');
    const passeiosAndamento = D.passeios.filter(p => p.status === 'Em andamento');
    const fin = DB.resumoMes();
    const ocup = Math.round((presentes.length / D.caes.length) * 100);

    const meses = [], recs = [], desps = [];
    for(let i=5;i>=0;i--){
      const iso = U.addDays(T, -i*30).slice(0,7);
      const nome = new Date(iso+'-01T12:00:00').toLocaleDateString('pt-BR',{month:'short'}).replace('.','');
      const ls = D.lancamentos.filter(l => l.data.slice(0,7) === iso);
      meses.push(nome); recs.push({label:nome, v:U.sum(ls.filter(l=>l.tipo==='receita'),l=>l.valor)});
      desps.push({label:nome, v:U.sum(ls.filter(l=>l.tipo==='despesa'),l=>l.valor)});
    }

    const urgentes = [];
    DB.alertas().forEach(a => urgentes.push(a));
    presentes.forEach(p => {
      const pend = p.rotina.alimentacao.filter(a => !a.feito);
      if(pend.length) urgentes.push({ico:'🍖', tipo:'Alimentação', txt:`${DB.nomeCao(p.caoId)}: ${pend.length} refeição(ões) pendente(s) hoje.`, pagina:'creche'});
      if(!p.rotina.descanso) urgentes.push({ico:'😴', tipo:'Descanso', txt:`${DB.nomeCao(p.caoId)}: período de descanso/enriquecimento ainda não registrado.`, pagina:'creche'});
    });

    return `
    <div class="page-head"><div><h2>Bom dia, Equipe PatAmiga! 🐾</h2><div class="page-sub">Painel executivo de ${U.fmtBR(T)} — atualizado em tempo real</div></div></div>
    <div class="grid g-kpi" style="margin-bottom:16px">
      ${this.kpi('🐕','Cães presentes', presentes.length + ' / ' + D.caes.length, 'Check-in ativo', '#ccfbf1')}
      ${this.kpi('🎓','Aulas hoje', aulasHoje.length, 'Agendadas', '#dbeafe')}
      ${this.kpi('🚶','Passeios em andamento', passeiosAndamento.length, 'Dog Walker', '#fef3c7')}
      ${this.kpi('💰','Receita do mês', U.fmtMoney(fin.receita), 'Acumulado', '#dcfce7')}
      ${this.kpi('📉','Despesas do mês', U.fmtMoney(fin.despesa), 'Acumulado', '#fee2e2')}
      ${this.kpi('🏨','Ocupação creche', ocup + '%', 'Capacidade atual', '#ede9fe')}
    </div>
    <div class="grid g-32" style="margin-bottom:16px">
      <div class="card"><h3>📊 Desempenho financeiro — Receitas × Despesas</h3>
        ${CH.lineChart([{nome:'Receitas', cor:'#16a34a', data:recs},{nome:'Despesas', cor:'#dc2626', data:desps}])}
      </div>
      <div class="card"><h3>📈 Evolução média das turmas</h3>
        ${CH.barChart(DB.get().caes.map(c => {
          const aulas = DB.get().aulas.filter(a => a.caoId === c.id);
          const notas = aulas.flatMap(a => [a.notas.foco,a.notas.execucao,a.notas.distracao,a.notas.motivacao,a.notas.autocontrole]);
          return {label:c.nome, v:Math.round(U.avg(notas)*10)/10, cor:'var(--primary)'};
        }), {h:230})}
        <div class="page-sub">Média geral dos 5 critérios técnicos por aluno.</div>
      </div>
    </div>
    <div class="grid g-2">
      <div class="card"><h3>⏰ Tarefas urgentes do dia</h3>
        ${urgentes.length ? `<div class="timeline">${urgentes.slice(0,9).map(a => `
          <div class="tl-item"><b style="font-size:13px">${a.ico} ${U.esc(a.tipo)}</b>
          <div style="color:var(--text-2);font-size:13px">${a.txt}</div>
          <a href="#/${a.pagina}" style="font-size:12px;font-weight:600">Abrir módulo →</a></div>`).join('')}</div>`
          : `<div class="empty"><span class="e-ico">✅</span>Nada urgente por aqui!</div>`}
      </div>
      <div class="card"><h3>📅 Agenda de hoje</h3>
        ${D.agenda.filter(a => a.data === T).sort((a,b)=>a.hora.localeCompare(b.hora)).map(a => `
          <div class="day-item" style="margin-bottom:9px">
            <span class="hora">${a.hora}</span>
            <div style="flex:1"><b style="font-size:13.5px">${U.esc(a.titulo)}</b>
            <div style="font-size:12px;color:var(--text-2)">${U.esc(DB.nomeProf(a.profId))} · ${a.duracao} min</div></div>
            <span class="badge ${a.tipo==='Aula'?'b-blue':a.tipo==='Creche'?'b-teal':a.tipo==='Dog Walker'?'b-amber':'b-purple'}">${a.tipo}</span>
          </div>`).join('') || '<div class="empty">Sem compromissos hoje.</div>'}
      </div>
    </div>`;
  },
  kpi(ico, lab, val, sub, cor){
    return `<div class="card kpi"><div class="k-ico" style="background:${cor}">${ico}</div>
      <div><div class="k-val">${val}</div><div class="k-lab">${lab} · ${sub}</div></div></div>`;
  }
};
