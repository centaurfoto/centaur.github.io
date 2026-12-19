'use strict';
(() => {
  const {albumok}=window.centaurGaleriak;
  const $=id=>document.getElementById(id);
  const gate=$('gate'), categories=$('categories'), wrap=$('photos'), dialog=$('lightbox'), full=$('full');
  const batch=18;
  let entered=false, album=null, shown=0, current=0, opener=null, x=null;
  function openGate() {
    entered=true; gate.hidden=true; document.body.classList.remove('locked');
    ['site-header','content','site-footer'].forEach(id=>{$(id).inert=false;});
    albumok.forEach((g,i)=>{
      const b=document.createElement('button');
      b.type='button'; b.className='category-card'; b.dataset.id=g.id;
      b.setAttribute('aria-pressed','false'); b.setAttribute('aria-controls','album');
      if(g.cover) {const im=document.createElement('img'); im.src=g.cover; im.alt=''; im.decoding='async'; b.append(im);}
      for(const [tag,value] of [['span',String(i+1).padStart(2,'0')],['strong',g.title],['small',g.description]]) {
        const node=document.createElement(tag); node.textContent=value; if(tag==='span')node.className='category-no'; b.append(node);
      }
      const count=document.createElement('span');
      count.className='category-count';
      count.textContent=new Intl.NumberFormat('hu-HU').format(g.photos.length)+' fotó';
      b.append(count);
      if(g.mini?.length){
        const strip=document.createElement('span');
        strip.className='category-strip'; strip.setAttribute('aria-hidden','true');
        const track=document.createElement('span'); track.className='category-strip-track';
        const group=document.createElement('span'); group.className='category-strip-group';
        for(const src of g.mini){
          const tile=document.createElement('img'); tile.src=src; tile.alt=''; tile.decoding='async'; tile.draggable=false;
          tile.width=72; tile.height=48; group.append(tile);
        }
        track.append(group,group.cloneNode(true)); strip.append(track); b.append(strip);
      }
      b.onclick=()=>{if(location.hash!=='#'+g.id) location.hash=g.id; else select(g.id);}; categories.append(b);
    });
    select(location.hash.slice(1),false);
  }
  function select(id,focus=true){
    if(!entered)return;
    album=albumok.find(g=>g.id===id)??null; shown=0; wrap.replaceChildren();
    categories.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===album?.id)));
    $('album').hidden=!album; $('choose').hidden=!!album;
    if(!album)return;
    $('album-title').textContent=album.title;
    $('album-count').textContent=album.photos.length ? album.photos.length+' fotó' : '';
    $('empty').hidden=album.photos.length!==0;
    appendBatch(false);
    if(focus)$('album-title').focus();
  }
  function appendBatch(focus){
    if(!album)return;
    const start=shown, end=Math.min(start+batch,album.photos.length);
    for(let i=start;i<end;i++){
      const p=album.photos[i], b=document.createElement('button'), im=document.createElement('img');
      b.className='photo'; b.type='button'; b.setAttribute('aria-label',(p.alt||'Fotó '+(i+1))+' megnyitása');
      im.src=p.thumb; im.alt=p.alt||''; im.loading='lazy'; im.decoding='async'; im.draggable=false;
      b.append(im); b.onclick=()=>{opener=b; show(i); $('close').focus();}; wrap.append(b);
    }
    shown=end; $('more').hidden=shown>=album.photos.length;
    if(focus && end>start) wrap.children[start].focus();
  }
  function show(i){
    if(!album?.photos.length)return;
    current=(i+album.photos.length)%album.photos.length;
    const p=album.photos[current]; full.src=p.full; full.alt=p.alt||'Nagyított portfóliófotó';
    $('counter').textContent=(current+1)+' / '+album.photos.length;
    dialog.classList.add('open'); document.body.classList.add('locked');
    ['site-header','content','site-footer'].forEach(id=>{$(id).inert=true;});
  }
  function close(){
    if(!dialog.classList.contains('open'))return;
    dialog.classList.remove('open'); full.removeAttribute('src'); document.body.classList.remove('locked');
    ['site-header','content','site-footer'].forEach(id=>{$(id).inert=false;}); opener?.focus();
  }
  $('more').onclick=()=>appendBatch(true);
  $('close').onclick=close; $('prev').onclick=()=>show(current-1); $('next').onclick=()=>show(current+1);
  dialog.addEventListener('click',e=>{if(e.target===dialog)close();});
  addEventListener('hashchange',()=>{close();select(location.hash.slice(1));});
  document.addEventListener('keydown',e=>{
    if(dialog.classList.contains('open')){
      if(e.key==='Escape')close();
      if(e.key==='ArrowLeft')show(current-1);
      if(e.key==='ArrowRight')show(current+1);
    }
    const panel=dialog.classList.contains('open')?dialog:(!entered?gate:null);
    if(e.key!=='Tab'||!panel)return;
    const items=[...panel.querySelectorAll('button,a')], first=items[0], last=items.at(-1);
    if(e.shiftKey && document.activeElement===first){e.preventDefault();last.focus();}
    if(!e.shiftKey && document.activeElement===last){e.preventDefault();first.focus();}
  });
  full.addEventListener('touchstart',e=>{x=e.changedTouches[0]?.screenX??null;},{passive:true});
  full.addEventListener('touchend',e=>{if(x===null)return; const d=(e.changedTouches[0]?.screenX??x)-x;if(Math.abs(d)>50)show(current+(d<0?1:-1));x=null;},{passive:true});
  $('enter').onclick=()=>{try{sessionStorage.setItem('centaurAdultConfirmed','yes');}catch{} openGate(); if(album)$('album-title').focus();else categories.querySelector('button')?.focus();};
  let saved=false;try{saved=sessionStorage.getItem('centaurAdultConfirmed')==='yes';}catch{}
  if(saved)openGate();else $('enter').focus();
})();

