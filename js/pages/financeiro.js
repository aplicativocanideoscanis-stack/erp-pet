/* ============ Módulo 9: Painel Financeiro Completo ============ */
window.PAGES = window.PAGES || {};
PAGES.financeiro = {
  tab:'fluxo', fStatus:'', fTipo:'',
  CORES_R:{'Adestramento':'#2563eb','Creche':'#0d9488','Passeios':'#f59e0b','Banho/Tosa':'#7c3aed','Venda de Produtos':'#16a34a'},
  CORES_D:{'Equipe':'#dc2626','Ração/Petiscos':'#ea580c','Produtos de Limpeza':'#0891b2','Manutenção':'#7c3aed','Impostos':'#64748b'},
  render(){
    const D = DB.get();
    const tabs = `<div class="tabs">
      <button class="tab ${this.tab==='fluxo'?'active':''}" data-action="finTab:fluxo">💧 Fluxo de Caixa & DRE</button>
      <button class="tab ${this.tab==='receber'?'active':''}" data-action="finTab:receber">📥 Contas a Receber</button>
      <button class="tab ${this.tab==='pagar'?'active':''}" data-action="finTab:pagar">📤 Contas a Pagar</button>
      <button class="tab ${this.tab==='planos'?'active':''}" data-action="finTab:planos">🎁 Planos & Pacotes</button></div>`;

    if(this.tab === 'fluxo'){
      const fin = DB.resumoMes();
      const T = U.todayISO();
      const semanas = [0,1,2,3].map(w => {
        const ini = U.addDays(T, -(T?0:0) - new Date(T+'T12:00:00').getDate() + 1 + w*7);
        return {label:'Sem '+(w+1), v:0};
      });
      const rec = DB.porCategoria('receita'), desp = DB.porCategoria('despesa');
      const dreRec = Object.entries(rec).map(([k,v]) => ({label:k, v, cor:this.CORES_R[k]||'#0d5c63'}));
      const dreDesp = Object.entries(desp).map(([k,v]) => ({label:k, v, cor:this.CORES_D[k]||'#64748b'}));
      return tabs + `
      <div class="page-head"><div><h2>💰 Painel Financeiro</h2><div class="page-sub">Fechamento de ${new Date().toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</div></div>
        <button class="btn" data-action="lancNovo">＋ Novo lançamento</button>
        <button class="btn ghost" data-action="finCSV">📥 Exportar CSV</button>
        <button class="btn ghost" onclick="window.print()">🖨️ PDF</button></div>
      <div class="grid g-kpi" style="margin-bottom:16px">
        <div class="card kpi"><div class="k-ico" style="background:#dcfce7">📈</div><div><div class="k-val" style="color:var(--green)">${U.fmtMoney(fin.receita)}</div><div class="k-lab">Receitas do mês</div></div></div>
        <div class="card kpi"><div class="k-ico" style="background:#fee2e2">📉</div><div><div class="k-val" style="color:var(--red)">${U.fmtMoney(fin.despesa)}</div><div class="k-lab">Despesas do mês</div></div></div>
        <div class="card kpi"><div class="k-ico" style="background:${fin.saldo>=0?'#ccfbf1':'#fee2e2'}">⚖️</div><div><div class="k-val" style="color:${fin.saldo>=0?'var(--green)':'var(--red)'}">${U.fmtMoney(fin.saldo)}</div><div class="k-lab">Resultado (DRE)</div></div></div>
        <div class="card kpi"><div class="k-ico" style="background:#fef3c7">⏳</div><div><div class="k-val">${U.fmtMoney(U.sum(D.lancamentos.filter(l=>l.tipo==='receita'&&l.status!=='Pago'),l=>l.valor))}</div><div class="k-lab">A receber em aberto</div></div></div>
      </div>
      <div class="grid g-2">
        <div class="card"><h3>🍩 Composição das receitas</h3>${dreRec.length?CH.donutChart(dreRec):'<div class="empty">Sem receitas.</div>'}</div>
        <div class="card"><h3>🍩 Composição das despesas</h3>${dreDesp.length?CH.donutChart(dreDesp):'<div class="empty">Sem despesas.</div>'}</div>
      </div>
      <div class="section-title">DRE simplificado do mês</div>
      <div class="card tbl-wrap"><table class="tbl"><thead><tr><th>Categoria</th><th>Tipo</th><th>Lançamentos</th><th>Valor</th><th>% do total</th></tr></thead><tbody>
        ${dreRec.map(r => `<tr><td><b>${r.label}</b></td><td><span class="badge b-green">Receita</span></td>
          <td>${fin.lanc.filter(l=>l.tipo==='receita'&&l.categoria===r.label).length}</td><td style="color:var(--green)"><b>${U.fmtMoney(r.v)}</b></td>
          <td>${fin.receita?Math.round(r.v/fin.receita*100):0}%</td></tr>`).join('')}
        ${dreDesp.map(r => `<tr><td><b>${r.label}</b></td><td><span class="badge b-red">Despesa</span></td>
          <td>${fin.lanc.filter(l=>l.tipo==='despesa'&&l.categoria===r.label).length}</td><td style="color:var(--red)"><b>${U.fmtMoney(r.v)}</b></td>
          <td>${fin.despesa?Math.round(r.v/fin.despesa*100):0}%</td></tr>`).join('')}
        <tr><td colspan="3"><b>RESULTADO LÍQUIDO DO MÊS</b></td>
          <td colspan="2" style="color:${fin.saldo>=0?'var(--green)':'var(--red)'}"><b>${U.fmtMoney(fin.saldo)}</b></td></tr>
      </tbody></table></div>`;
    }

    if(this.tab === 'planos'){
      return tabs + `
      <div class="page-head"><div><h2>🎁 Planos e Pacotes</h2><div class="page-sub">Catálogo comercial configurável</div></div>
        <button class="btn" data-action="planoComercialNovo">＋ Novo plano</button></div>
      <div class="grid g-2">
        ${D.planos.map(p => `<div class="card">
          <div style="display:flex;align-items:center;gap:10px">
            <span class="badge ${p.tipo==='Creche'?'b-teal':p.tipo==='Adestramento'?'b-blue':p.tipo==='Passeios'?'b-amber':'b-purple'}">${p.tipo}</span>
            <b style="font-size:15.5px;flex:1">${U.esc(p.nome)}</b>
            <b style="color:var(--primary);font-size:16px">${U.fmtMoney(p.preco)}</b></div>
          <p style="color:var(--text-2);font-size:13px;margin-top:8px">${U.esc(p.descricao)}</p>
        </div>`).join('')}
      </div>`;
    }

    /* a receber / a pagar */
    const tipo = this.tab === 'receber' ? 'receita' : 'despesa';
    const lista = D.lancamentos.filter(l => l.tipo === tipo
      && (!this.fStatus || l.status === this.fStatus)).sort((a,b)=>b.data.localeCompare(a.data));
    const totalAberto = U.sum(lista.filter(l=>l.status!=='Pago'), l=>l.valor);
    return tabs + `
    <div class="page-head"><div><h2>${tipo==='receita'?'📥 Contas a Receber':'📤 Contas a Pagar'}</h2>
      <div class="page-sub">Em aberto: <b>${U.fmtMoney(totalAberto)}</b></div></div>
      <button class="btn" data-action="lancNovo">＋ Novo lançamento</button>
      <button class="btn ghost" data-action="finCSV">📥 Exportar CSV</button></div>
    <div class="filters"><select data-input="finFiltroStatus"><option value="">Todos os status</option>${['Pago','Pendente','Atrasado'].map(s=>`<option ${this.fStatus===s?'selected':''}>${s}</option>`).join('')}</select></div>
    <div class="card tbl-wrap"><table class="tbl"><thead><tr><th>Data</th><th>Descrição</th><th>Categoria</th><th>${tipo==='receita'?'Tutor':'—'}</th><th>Valor</th><th>Status</th><th>Ações</th></tr></thead><tbody>
      ${lista.map(l => `<tr><td>${U.fmtBR(l.data)}</td><td>${U.esc(l.descricao)}</td>
        <td><span class="badge ${l.tipo==='receita'?'b-green':'b-red'}">${l.categoria}</span></td>
        <td>${l.tutorId?U.esc(DB.nomeTutor(l.tutorId)):'—'}</td>
        <td><b>${U.fmtMoney(l.valor)}</b></td>
        <td><span class="badge ${l.status==='Pago'?'b-green':l.status==='Atrasado'?'b-red':'b-amber'}">${l.status}</span></td>
        <td style="white-space:nowrap">
          ${l.status!=='Pago'?`<button class="btn sm green" data-action="lancPagar:${l.id}">✔ Marcar pago</button>`:''}
          ${l.tipo==='receita'?`<button class="btn sm ghost" data-action="recibo:${l.id}">🧾 Recibo</button>`:''}
          <button class="btn sm ghost" data-action="lancExcluir:${l.id}" style="color:var(--red)">🗑</button></td></tr>`).join('')
        || `<tr><td colspan="7" class="empty">Nenhum lançamento.</td></tr>`}
    </tbody></table></div>`;
  },

  formNovo(tipo){
    const D = DB.get();
    tipo = tipo || 'receita';
    U.modal('Novo lançamento', `
      <form id="frm-lanc" data-form="salvarLancamento">
        <div class="frm-grid">
          <div><label>Tipo</label><select name="tipo" id="lanc-tipo" data-input="lancTipo">
            <option value="receita" ${tipo==='receita'?'selected':''}>Receita</option>
            <option value="despesa" ${tipo==='despesa'?'selected':''}>Despesa</option></select></div>
          <div><label>Categoria</label><select name="categoria" id="lanc-categoria"></select></div>
          <div class="full"><label>Descrição *</label><input name="descricao" required placeholder="Ex.: Mensalidade creche 3x — Thor"></div>
          <div><label>Valor (R$) *</label><input type="number" step="0.01" min="0" name="valor" required></div>
          <div><label>Data</label><input type="date" name="data" value="${U.todayISO()}"></div>
          <div><label>Tutor (opcional)</label><select name="tutorId"><option value="">—</option>${U.selectOptions(D.tutores,'id',t=>t.nome)}</select></div>
          <div><label>Status</label><select name="status"><option>Pendente</option><option>Pago</option><option>Atrasado</option></select></div>
        </div>
      </form>`,
      `<button class="btn ghost" data-action="closeModal">Cancelar</button><button class="btn" data-action="submitForm:frm-lanc">Salvar</button>`);
    this.syncCategorias();
  },
  syncCategorias(){
    const sel = document.getElementById('lanc-categoria'); if(!sel) return;
    const tipo = document.getElementById('lanc-tipo').value;
    const cats = tipo === 'receita' ? Object.keys(this.CORES_R) : Object.keys(this.CORES_D);
    sel.innerHTML = cats.map(c=>`<option>${c}</option>`).join('');
  },
  recibo(id){
    const l = DB.get().lancamentos.find(x => x.id === id); if(!l) return;
    U.modal('Recibo', `
      <div class="print-area" id="rec-area">
        <h1>🧾 Recibo de Pagamento</h1>
        <p style="color:#555">Escola Canina PatAmiga — CNPJ 12.345.678/0001-90</p>
        <p style="margin:16px 0">Recebemos de <b>${U.esc(l.tutorId?DB.nomeTutor(l.tutorId):'cliente')}</b> a quantia de</p>
        <p style="font-size:22px;font-weight:800;color:#0d5c63">${U.fmtMoney(l.valor)}</p>
        <p style="margin:12px 0">referente a: <b>${U.esc(l.descricao)}</b></p>
        <table><tr><th>Data do pagamento</th><td>${U.fmtBR(l.data)}</td><th>Categoria</th><td>${l.categoria}</td></tr>
        <tr><th>Status</th><td>${l.status}</td><th>Nº do recibo</th><td>${l.id.toUpperCase()}</td></tr></table>
        <div style="margin-top:50px;border-top:1.5px solid #333;width:260px;padding-top:6px;text-align:center;font-size:12px">Assinatura — Responsável Financeiro</div>
      </div>`,
      `<button class="btn ghost" data-action="closeModal">Fechar</button><button class="btn" onclick="window.print()">🖨️ Imprimir / PDF</button>`);
  }
};
