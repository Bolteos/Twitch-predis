'use strict';
const el = id => document.getElementById(id);
const day = el('day');
const fields = { titulo: el('title'), texto: el('description') };
const rewards = structuredClone(CONFIG.dias);
let db, loadingImage = false;
const draftKey = location.pathname + ':' + CONFIG.anio;
const status = text => { el('status').textContent = text; };
for (let n = 1; n <= 25; n++) day.add(new Option('Día ' + n, n));
function preview() {
  const reward = rewards[day.value];
  const photo = el('photo');
  const picture = reward.imagen || (/^(https?:|data:)|\.(png|webp|jpeg|jpg|gif)$/i.test(reward.interior || '') ? reward.interior : '');
  if (picture && photo.getAttribute('src') !== picture) photo.src = picture;
  if (!picture) photo.removeAttribute('src');
  photo.hidden = !picture;
  el('symbol').hidden = !!picture;
  el('symbol').textContent = picture ? '' : reward.interior || '🎁';
  el('copyTitle').textContent = reward.titulo || '';
  el('copyText').textContent = reward.texto || '';
}
function selectDay() {
  const reward = rewards[day.value];
  for (const [key, field] of Object.entries(fields)) field.value = reward[key] || '';
  el('file').value = '';
  preview();
}
function saveDay() {
  preview();
  if (!db) { status('Cambios en memoria. Descarga el archivo para conservarlos.'); return; }
  const tx = db.transaction('dias','readwrite');
  const {titulo,texto,imagen} = rewards[day.value];
  tx.objectStore('dias').put({titulo,texto,imagen},draftKey + ':' + day.value);
  tx.oncomplete = () => status('Borrador guardado en este navegador.');
  tx.onabort = () => status('El navegador no pudo guardar el borrador. Descarga el archivo para conservarlo.');
}
for (const [key, field] of Object.entries(fields)) field.oninput = () => {
  rewards[day.value][key] = field.value;
  saveDay();
};
day.onchange = selectDay;
el('remove').onclick = () => { rewards[day.value].imagen = ''; el('file').value=''; saveDay(); };
el('file').onchange = async () => {
  const file = el('file').files[0];
  if (!file) return;
  loadingImage = true;
  for (const node of [day, el('file'), el('remove'), el('download')]) node.disabled = true;
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 768 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    rewards[day.value].imagen = canvas.toDataURL('image/webp', .9);
    saveDay();
  } catch { status('No se pudo leer esa imagen. Prueba con un PNG, JPG o WebP.'); }
  finally {
    URL.revokeObjectURL(url);
    loadingImage = false;
    for (const node of [day, el('file'), el('remove'), el('download')]) node.disabled = false;
  }
};
el('download').onclick = () => {
  if (loadingImage) return;
  const js = 'Object.assign(CONFIG.dias, ' + JSON.stringify(rewards,null,2) + ');\n';
  const url = URL.createObjectURL(new Blob([js],{type:'text/javascript;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url; link.download = 'recompensas.js'; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  status('Archivo exportado. Súbelo a GitHub para publicarlo.');
};
async function init() {
  document.querySelector('main').inert = true;
  try {
    db = await new Promise((resolve,reject) => {
      const req = indexedDB.open('bunny-adviento-editor',1);
      req.onupgradeneeded = () => req.result.createObjectStore('dias');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    const store = db.transaction('dias').objectStore('dias');
    await Promise.all(Object.keys(rewards).map(n => new Promise((resolve,reject) => {
      const req = store.get(draftKey + ':' + n);
      req.onsuccess = () => { Object.assign(rewards[n],req.result); resolve(); };
      req.onerror = () => reject(req.error);
    })));
  } catch { status('Puedes editar y descargar el archivo durante esta sesión.'); }
  finally { selectDay(); document.querySelector('main').inert = false; }
}
init();
