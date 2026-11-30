'use strict';
const correoAPI = 'https://correo-assagivt-bunny-express.alightcape5.chatgpt.site';
async function postal(action, payload, key) {
  const headers={'Content-Type':'application/json'};
  if(key) headers.Authorization='Bearer '+key;
  const response=await fetch(correoAPI+'/'+action,{method:'POST',headers,body:JSON.stringify(payload),cache:'no-store'});
  if(!response.ok) throw Error('No se pudo conectar con el buzón. Vuelve a intentarlo.');
  return response.json();
}
const pausePostal=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function recibirPantalla(room,key) {
  Buzon.iniciar(document.getElementById('stage'));
  let visible=null;
  async function closeVisible(){
    if(!visible)return;
    visible.close();
    await visible.animation;
    visible=null;
  }
  for (;;) {
    try {
      const letter=await postal('display',{room},key);
      if(visible && visible.lease!==letter?.lease)await closeVisible();
      if(letter?.state==='ocultando'){
        await closeVisible();
        await postal('done',{room,id:letter.id,lease:letter.lease},key);
      }else if(letter && !visible){
        const controller=new AbortController();
        visible={lease:letter.lease,close:()=>controller.abort(),
          animation:Buzon.mostrar(letter,new URLSearchParams(location.search),controller.signal)};
      }
    } catch {}
    await pausePostal(1200);
  }
}
function escribirBandeja(room) {
  const get=id=>document.getElementById(id), form=document.querySelector('form');
  get('mensaje').oninput=()=>{get('cuenta').textContent=get('mensaje').value.length+' / 500';};
  let last;
  form.onsubmit=async event=>{
    event.preventDefault();
    if(get('send').disabled)return;
    const nombre=get('nombre').value.trim(),mensaje=get('mensaje').value.trim();
    if(!nombre||!mensaje){get('info').textContent='Escribe tu nombre y tu mensaje.';return;}
    if(!last||last.nombre!==nombre||last.mensaje!==mensaje)last={nombre,mensaje,id:crypto.randomUUID()};
    get('send').disabled=true;get('mensaje').readOnly=get('nombre').readOnly=true;
    get('info').textContent='Entregando tu carta…';
    try {
      await postal('send',{room,...last});
      get('info').textContent='¡Carta recibida! Assagi podrá leerla y elegir cuándo mostrarla en directo.';
      get('mensaje').value='';get('mensaje').oninput();last=null;
    }catch{get('info').textContent='No se confirmó la entrega. Tu texto sigue aquí. Puedes volver a enviarlo.';}
    finally{get('send').disabled=false;get('mensaje').readOnly=get('nombre').readOnly=false;}
  };
}
