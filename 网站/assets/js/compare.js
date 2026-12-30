
(function(){
  const data = window.MISSILE_DATA || [];
  const tbody = document.querySelector('#tbl tbody');
  const q = document.getElementById('q');
  const fc = document.getElementById('f-country');
  const fe = document.getElementById('f-era');
  const ft = document.getElementById('f-type');
  const count = document.getElementById('count');
  const panel = document.querySelector('.compare-panel');
  const bars = document.getElementById('bars');
  const notes = document.getElementById('notes');
  let selected = new Set();
  let sortKey = 'yn', sortDir = 1;
  function match(u){
    const s = (q.value || '').toLowerCase();
    return (!s || [u.name,u.country,u.era,u.type,u.range,u.guidance,u.year].join(' ').toLowerCase().includes(s))
      && (!fc.value || u.country_id === fc.value) && (!fe.value || u.era_id === fe.value) && (!ft.value || u.type_id === ft.value);
  }
  function render(){
    const rows = data.filter(match).sort((a,b)=>{
      let x=a[sortKey], y=b[sortKey];
      if (typeof x === 'number' && typeof y === 'number') return (x-y)*sortDir;
      return String(x).localeCompare(String(y),'zh')*sortDir;
    });
    tbody.innerHTML = rows.map(u=>`<tr class="row ${selected.has(u.id)?'sel':''}" data-id="${u.id}">
      <td><b>${u.name}</b><br><span class="conf">${u.year}</span></td>
      <td>${u.country}</td><td>${u.era}</td><td class="num">${u.year}</td>
      <td>${u.type}</td><td>${u.range}</td><td>${u.guidance}</td><td>${u.confidence}</td></tr>`).join('');
    count.textContent = `${rows.length} / ${data.length} 条`;
    tbody.querySelectorAll('tr.row').forEach(tr=>{
      tr.addEventListener('click',()=>{
        const id = tr.getAttribute('data-id');
        if(selected.has(id)) selected.delete(id);
        else { if(selected.size >= 4){ notes.innerHTML = '<li>最多选 4 枚；先取消一枚再选。</li>'; return; } selected.add(id); }
        render();
      });
    });
    renderPanel();
  }
  function renderPanel(){
    const arr = data.filter(u=>selected.has(u.id));
    panel.querySelector('h2').textContent = `已选 ${arr.length} 枚`;
    if(!arr.length){ bars.innerHTML = '<div class="notes">还没有选择。点表格行选择 2–4 枚。</div>'; notes.innerHTML = ''; return; }
    const min = Math.min(...data.map(u=>u.yn)), max = Math.max(...data.map(u=>u.yn));
    const span = Math.max(1,max-min);
    bars.innerHTML = `<div class="metric"><div class="t">相对年代（越靠右越晚）</div>${arr.map(u=>`
      <div class="row"><div class="lbl"><span>${u.name}</span><span>${u.year}</span></div>
      <div class="bar"><i style="width:${Math.max(2,(u.yn-min)/span*100)}%"></i></div></div>`).join('')}</div>
      <div class="metric"><div class="t">同国 / 同类型数量</div>${arr.map(u=>`
      <div class="row"><div class="lbl"><span>${u.name}</span><span>${data.filter(x=>x.country_id===u.country_id).length} / ${data.filter(x=>x.type_id===u.type_id).length}</span></div></div>`).join('')}</div>`;
    notes.innerHTML = arr.map(u=>`<li><b>${u.name}</b>（${u.country}，${u.year}）：${u.summary}</li>`).join('');
  }
  document.querySelectorAll('#tbl th').forEach(th=>{
    th.addEventListener('click',()=>{ const k = th.getAttribute('data-k'); if(sortKey===k) sortDir *= -1; else { sortKey=k; sortDir=1; } render(); });
  });
  [q,fc,fe,ft].forEach(el=>el.addEventListener('input',render));
  document.getElementById('reset').addEventListener('click',()=>{ q.value=''; fc.value=''; fe.value=''; ft.value=''; selected.clear(); render(); });
  render();
})();
