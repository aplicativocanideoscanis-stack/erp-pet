/* ============ Utilitários gerais ============ */
window.U = {
  uid: (p='id') => p + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3),
  esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
  todayISO: () => new Date().toISOString().slice(0,10),
  nowHM: () => new Date().toTimeString().slice(0,5),
  addDays(iso, n){ const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10); },
  diffDays(a, b){ return Math.round((new Date(b+'T12:00:00') - new Date(a+'T12:00:00')) / 86400000); },
  fmtBR(iso){ if(!iso) return '—'; const [y,m,d] = iso.split('-'); return `${d}/${m}/${y}`; },
  fmtMoney(v){ return (v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}); },
  age(nasc){ if(!nasc) return '—'; const d = new Date(nasc+'T12:00:00'); const m = Math.floor((Date.now()-d)/(30.44*86400000));
    if(m < 12) return m + (m===1?' mês':' meses'); const y = Math.floor(m/12); return y + (y===1?' ano':' anos'); },
  initials(n){ return n.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase(); },
  waLink(phone){ return 'https://wa.me/55' + String(phone||'').replace(/\D/g,''); },
  avg(arr){ return arr.length ? arr.reduce((a,b)=>a+b,0)/arr.length : 0; },
  sum(arr, f=x=>x){ return arr.reduce((a,b)=>a+f(b),0); },
  clamp(v,min,max){ return Math.max(min, Math.min(max, v)); },

  /* Modal */
  modal(title, bodyHTML, footHTML='', size=''){
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-back" data-action="closeModal">
        <div class="modal ${size}" onclick="event.stopPropagation()">
          <div class="modal-head"><h3>${title}</h3><button class="modal-x" data-action="closeModal">✕</button></div>
          <div class="modal-body">${bodyHTML}</div>
          ${footHTML ? `<div class="modal-foot">${footHTML}</div>` : ''}
        </div>
      </div>`;
  },
  closeModal(){ document.getElementById('modal-root').innerHTML = ''; },
  toast(msg, err=false){
    const t = document.createElement('div');
    t.className = 'toast' + (err ? ' err' : ''); t.textContent = msg;
    document.getElementById('toast-root').appendChild(t);
    setTimeout(()=>t.remove(), 3400);
  },
  selectOptions(list, valKey, labelFn, selected){
    return list.map(x => `<option value="${U.esc(x[valKey])}" ${x[valKey]==selected?'selected':''}>${U.esc(labelFn(x))}</option>`).join('');
  },

  /* Download de arquivos (backup, CSV, exportações) */
  download(nome, conteudo, tipo='application/json'){
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([conteudo], {type: tipo}));
    a.download = nome;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 800);
  },

  /* Redimensiona foto escolhida para caber no LocalStorage */
  resizeImage(file, max=320){
    return new Promise(res => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const sc = Math.min(1, max / Math.max(img.width, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(img.width*sc); cv.height = Math.round(img.height*sc);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(url); res(cv.toDataURL('image/jpeg', .72));
      };
      img.onerror = () => { URL.revokeObjectURL(url); res(null); };
      img.src = url;
    });
  }
};
