const listEl = document.getElementById('list');
const searchBox = document.getElementById('searchBox');
const filterStatus = document.getElementById('filterStatus');
const sortBy = document.getElementById('sortBy');
const emptyEl = document.getElementById('empty');

let agents = [];

async function loadAgents(){
  try{
    const res = await fetch('agents.json', {cache: "no-store"});
    agents = await res.json();
    render();
  }catch(e){
    console.error('Failed to load agents', e);
    emptyEl.textContent = 'Error loading agent data.';
    emptyEl.classList.remove('hidden');
  }
}

function render(){
  const q = (searchBox.value||'').trim().toLowerCase();
  let out = agents.filter(a=>{
    const hay = `${a.name} ${a.area} ${a.phone} ${a.notes}`.toLowerCase();
    const matchQ = q === '' || hay.includes(q);
    const matchStatus = filterStatus.value === 'all' || a.status === filterStatus.value;
    return matchQ && matchStatus;
  });

  // sort
  if(sortBy.value === 'rating_desc'){
    out.sort((a,b)=> (b.rating||0) - (a.rating||0));
  } else if(sortBy.value === 'rating_asc'){
    out.sort((a,b)=> (a.rating||0) - (b.rating||0));
  } else if(sortBy.value === 'name_asc'){
    out.sort((a,b)=> a.name.localeCompare(b.name));
  }

  listEl.innerHTML = '';
  if(out.length === 0){
    emptyEl.textContent = 'কোনো এজেন্ট মিলছে না।';
    emptyEl.classList.remove('hidden');
    return;
  } else {
    emptyEl.classList.add('hidden');
  }

  out.forEach(a=>{
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="top">
        <div>
          <div class="name">${escapeHtml(a.name)}</div>
          <div class="meta">${escapeHtml(a.area)} • ${escapeHtml(a.phone)}</div>
        </div>
        <div>
          <div class="badge ${a.status === 'active' ? 'active' : 'inactive'}">${a.status}</div>
          <div class="meta" style="text-align:right;margin-top:6px">⭐ ${a.rating ?? '-'}</div>
        </div>
      </div>
      <div class="notes meta">${escapeHtml(a.notes || '')}</div>
      <div class="actions">
        <button class="btn call" data-phone="${escapeAttr(a.phone)}">Call</button>
        <button class="btn info" data-id="${a.id}">Details</button>
      </div>
    `;
    listEl.appendChild(card);

    // events
    card.querySelector('.call').addEventListener('click', (e)=>{
      const tel = e.currentTarget.dataset.phone;
      // on mobile this will open dialer; on desktop show prompt
      if(navigator.userAgent.match(/Mobi/)){
        window.location.href = `tel:${tel}`;
      } else {
        alert('Call: ' + tel);
      }
    });

    card.querySelector('.info').addEventListener('click', ()=>{
      alert(`${a.name}\nArea: ${a.area}\nPhone: ${a.phone}\nRating: ${a.rating}\nNotes: ${a.notes}`);
    });
  });
}

function escapeHtml(s){ return String(s||'').replace(/[&<>"']/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[c])); }
function escapeAttr(s){ return String(s||'').replace(/"/g,'&quot;'); }

searchBox.addEventListener('input', render);
filterStatus.addEventListener('change', render);
sortBy.addEventListener('change', render);

loadAgents();
