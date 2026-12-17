// Still frames load on demand. Opening a preview never starts a game,
// unlocks audio or writes progress. Respect the library's current filters.
(() => {
  const dialog=document.querySelector('.scene-gallery');
  if(!dialog?.showModal)return;
  const all=[...document.querySelectorAll('.see-play')];
  const open=document.querySelector('.open-gallery');
  const find=s=>dialog.querySelector(s);
  const frame=find('.scene-view img'),error=find('[role=status]');
  const primary=find('.scene-start'),browse=find('.scene-browse');
  let list=[],index=0,request=0;
  function show(i){
    index=(i+list.length)%list.length;
    const trigger=list[index];
    const {scene,title,genre,tip}=trigger.dataset;
    const link=trigger.parentElement.querySelector('a');
    primary.href=link.href;
    primary.setAttribute('aria-label','Play '+title);
    find('#scene-name').textContent=title;
    find('#scene-tip').textContent=tip;
    find('.scene-category').textContent=genre;
    browse.hidden=list.length<2;
    browse.querySelector('span').textContent=(index+1)+' / '+list.length;
    const src='/assets/plays/'+scene+'.webp';
    if(frame.getAttribute('src')===src && frame.naturalWidth)return;
    const current=++request;
    frame.style.visibility='hidden';
    error.hidden=true;
    frame.alt=title+' gameplay';
    frame.src=src;
    // Decode may finish after a second swipe or key press.
    frame.decode().then(()=>{
      if(current===request)frame.style.visibility='visible';
    },()=>{
      if(current===request)error.hidden=false;
    });
  }
  function preview(trigger){
    list=all.filter(button=>!button.closest('[hidden]'));
    if(!list.length)return;
    show(Math.max(0,list.indexOf(trigger)));
    dialog.showModal();
  }
  for(const button of all){
    button.hidden=false;
    button.addEventListener('click',()=>preview(button));
  }
  if(open){
    open.hidden=false;
    open.addEventListener('click',()=>preview(all[0]));
  }
  for(const button of dialog.querySelectorAll('[data-change]')){
    button.addEventListener('click',()=>show(index+Number(button.dataset.change)));
  }
  find('[data-exit]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
  });
  dialog.addEventListener('keydown',event=>{
    if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
      event.preventDefault();
      show(index+(event.key==='ArrowLeft'?-1:1));
    }
  });
  let start;
  frame.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  frame.addEventListener('touchend',e=>{
    if(!start)return;
    const t=e.changedTouches[0],dx=t.clientX-start.clientX,dy=t.clientY-start.clientY;
    if(Math.abs(dx)>Math.max(44,Math.abs(dy)*1.7))show(index+(dx<0?1:-1));
    start=null;
  },{passive:true});
  window.addEventListener('pagehide',()=>dialog.close());
})();
