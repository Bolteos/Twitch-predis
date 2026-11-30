const $ = id => document.getElementById(id);
const storageKey = 'bunny-post-station-' + location.pathname;
let roomPublico,clavePantalla;
const controls = ['diseno','efecto','saludo','fuente','color','tamano','colorSaludo','despedida','colorFinal','colorFirma'].map($);
function address(file, demo = false) {
  if (file === 'escribir.html' && !demo) {
    return roomPublico ? 'https://correo-assagivt-bunny-express.alightcape5.chatgpt.site/Assagi-Buzon/' + roomPublico.slice(0,16) : '';
  }
  const url = new URL(file, location.href);
  if (demo) url.searchParams.set('demo','');
  else {
    if (!roomPublico) return '';
    url.hash = file==='obs.html' ? 'obs-'+roomPublico+'.'+clavePantalla : 'cartas-'+roomPublico;
  }
  for (const control of controls) url.searchParams.set(control.id, control.value);
  return url.href;
}
for (const control of controls) {
  const key = storageKey + '-' + control.id;
  try {
    const saved = localStorage.getItem(key);
    if (saved !== null && (!control.options || Array.from(control.options).some(option => option.value === saved))) control.value = saved;
  } catch {}
  control.onchange = () => {
    try { localStorage.setItem(key, control.value); } catch {}
    refreshDesign();
  };
}
function refreshDesign() {
  $('overlay').value = address('obs.html');
  $('writer').value = $('write').href = address('escribir.html');
  $('px').value=$('tamano').value+' px';
  const iframe=document.querySelector('iframe'),url=address('obs.html',true);
  if(iframe.src!==url)iframe.src=url;

}

refreshDesign();
if(location.protocol === 'file:') $('info').textContent = 'La prueba funciona aquí. Para compartir tus enlaces, abre esta página desde GitHub Pages.';
document.querySelectorAll('[data-copy]').forEach(button => button.onclick = async () => {
  const input = $(button.dataset.copy);
  try { await navigator.clipboard.writeText(input.value); $('info').textContent = 'Enlace copiado.'; }
  catch { input.select(); $('info').textContent = 'Pulsa Ctrl+C para copiar el enlace seleccionado.'; }
});
let previewOpen=false;
const frame=document.querySelector('iframe');
const preview=()=>{
  frame.contentWindow.postMessage({type:'vista-carta',mensaje:$('textoPrueba').value},location.origin);
};
frame.addEventListener('load',()=>{if(previewOpen)preview();});
$('ver').onclick=()=>{previewOpen=true;preview();};
$('textoPrueba').oninput=()=>{
  $('cuentaPrueba').value=$('textoPrueba').value.length+' / 500';
  if(previewOpen)preview();
};
$('larga').onclick=()=>{
  const ejemplo='Querida Assagi, desde la ventana del Bunny Express veo las luces del bosque y los primeros copos de nieve. Gracias por compartir este viaje con todos los conejitos. ';
  $('textoPrueba').value=(ejemplo.repeat(4)).slice(0,499)+'❄';
  $('textoPrueba').oninput();$('ver').click();
};
$('tamano').oninput=()=>{$('px').value=$('tamano').value+' px';};
$('demo').addEventListener('click',()=>{previewOpen=false;});
$('demo').onclick = () => document.querySelector('iframe').contentWindow.postMessage('probar-carta','*');
