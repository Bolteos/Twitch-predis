async function iniciarDespacho() {
  const storage='bunny-express-post-owner-v1';
  const imported=location.hash.slice(1);
  let owner=/^admin-[a-f0-9]{64}$/.test(imported)?imported.slice(6):localStorage.getItem(storage);
  if(!/^[a-f0-9]{64}$/.test(owner||'')) owner=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
  if(imported.startsWith('admin-')) history.replaceState(null,'',location.pathname+location.search);
  localStorage.setItem(storage,owner);
  const {room,screen}=await postal('register',{},owner);
  roomPublico=room;clavePantalla=screen;
  const admin=new URL(location.href);admin.hash='admin-'+owner;
  $('respaldo').value=admin.href;refreshDesign();
  let limit=100, loading=false;
  const states={'pendiente':'Pendiente','en cola':'En cola','en pantalla':'En pantalla','mostrada':'Mostrada','ocultando':'Cerrando en OBS'};
  let newest=0;
  $('limpiar').onclick=async()=>{
    const through=newest;
    if(!through || !confirm('¿Eliminar todas las cartas actuales de esta bandeja, incluidas las mostradas y en cola? Esta acción es permanente.'))return;
    $('limpiar').disabled=true;
    try{await postal('clear',{room,through},owner);await refresh();}
    catch{$('estadoBandeja').textContent='No se confirmó la limpieza. Revisa la bandeja antes de reintentar.';}
  };
  async function refresh(){
    if(loading)return;
    loading=true;
    try{
      const all=[];let batch;
      do {
        batch=await postal('list',{room,before:all.at(-1)?.seq},owner);
        all.push(...batch);
      }while(batch.length===100 && all.length<limit);
      newest=all[0]?.seq || 0;
      $('limpiar').disabled=!newest;
      $('mas').hidden=batch.length<100;
      const fragment=document.createDocumentFragment();
      for(const letter of all){
        const card=document.createElement('section'),heading=document.createElement('h3'),msg=document.createElement('p'),state=document.createElement('small');
        heading.textContent=letter.nombre;msg.textContent=letter.mensaje;
        state.textContent=new Date(letter.received).toLocaleString('es-CL')+' · '+states[letter.state];
        card.append(state,heading,msg);
        if(['pendiente','mostrada','en pantalla'].includes(letter.state)){
          const hide=letter.state==='en pantalla';
          const button=document.createElement('button');button.textContent=hide?'Ocultar en OBS':letter.state==='mostrada'?'Volver a mostrar en OBS':'Lanzar en OBS';
          button.onclick=async()=>{
            button.disabled=true;
            try{await postal(hide?'hide':'launch',{room,id:letter.id,lease:letter.lease},owner);button.textContent=hide?'Cerrando…':'En cola';await refresh();}
            catch{button.disabled=false;$('estadoBandeja').textContent='No se confirmó la acción. Actualiza la bandeja.';}
          };card.append(button);
        }
        fragment.append(card);
      }
      $('cartas').replaceChildren(fragment);
      $('estadoBandeja').textContent=all.length?'Actualizada · '+all.length+' carta'+(all.length===1?'':'s'):'Aún no hay cartas. Comparte el enlace para escribir y aparecerán aquí.';
    }catch{$('estadoBandeja').textContent='Conexión interrumpida. Reintentando…';}
    finally{loading=false;}
  }
  $('mas').onclick=()=>{limit+=100;refresh();};
  await refresh();setInterval(refresh,2000);
}
iniciarDespacho().catch(()=>{$('estadoBandeja').textContent='No se pudo abrir la bandeja. Recarga la página para reintentar.';});
