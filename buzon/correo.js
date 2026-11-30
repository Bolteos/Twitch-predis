'use strict';
const station = location.hash.slice(1);
const validStation = /^[a-f0-9]{32}$/.test(station);
const mailboxId = 'bunny-post-' + station;
const byId = id => document.getElementById(id);
const failText = 'El buzón no confirmó la entrega. Comprueba que la fuente de OBS esté abierta y vuelve a intentar.';

function startReceiver() {
  Buzon.iniciar(byId('stage'));
  if (new URLSearchParams(location.search).has('carta')) {
    try {
      const letter = JSON.parse(decodeURIComponent(station));
      if (typeof letter.nombre === 'string' && typeof letter.mensaje === 'string') Buzon.mostrar({nombre:letter.nombre.slice(0,40),mensaje:letter.mensaje.slice(0,500)});
    } catch {}
    return;
  }
  const sample = {nombre:'La maquinista', mensaje:'Querida tripulación del Bunny Express,\n\nEn el último vagón queda una taza de cocoa y un asiento junto a la ventana. ¡Les espero para ver las primeras luces del Polo Norte!'};
  if (new URLSearchParams(location.search).has('demo')) {
    let playing = false;
    addEventListener('message', async event => {
      if(event.source!==parent || playing)return;
      if(event.data?.type==='vista-carta'){
        await Buzon.vistaPrevia({nombre:sample.nombre,mensaje:String(event.data.mensaje||sample.mensaje).slice(0,500)});
        return;
      }
      if(event.data!=='probar-carta')return;
      playing = true;
      try { await Buzon.mostrar(sample); } finally { playing = false; }
    });
    return;
  }
  const status = byId('estado');
  status.textContent = 'Conectando con la estación…';
  addEventListener('dblclick', () => { status.hidden = !status.hidden; });
  if (!validStation) {
    status.hidden = false;
    status.textContent = 'Abre el panel y copia el enlace de OBS de tu estación.';
    return;
  }
  const key = 'bunny-mail-queue-' + station;
  let state = {letters:[], seen:[]};
  try { const old = JSON.parse(localStorage.getItem(key)); if (old && Array.isArray(old.letters) && Array.isArray(old.seen)) state = old; } catch {}
  function persist() { localStorage.setItem(key, JSON.stringify(state)); }
  let reading = false;
  async function readLetters() {
    if (reading) return;
    reading = true;
    try {
      while (state.letters.length) {
        await Buzon.mostrar(state.letters[0]);
        state.letters.shift();
        persist();
      }
    } finally { reading = false; }
  }
  readLetters();
  function accept(letter) {
    if (!letter || typeof letter.id !== 'string' || !/^[a-f0-9-]{36}$/.test(letter.id) ||
        typeof letter.nombre !== 'string' || typeof letter.mensaje !== 'string' ||
        !letter.nombre.trim() || !letter.mensaje.trim() || letter.nombre.length > 40 || letter.mensaje.length > 500) return false;
    if (state.seen.includes(letter.id)) return true;
    if (state.letters.length >= 50) return false;
    const previous = state;
    state = {letters:[...previous.letters, {id:letter.id,nombre:letter.nombre,mensaje:letter.mensaje}], seen:[...previous.seen.slice(-199),letter.id]};
    try { persist(); } catch { state = previous; return false; }
    readLetters();
    return true;
  }
  addEventListener('paste', event => {
    const text = event.clipboardData?.getData('text/plain') || '';
    if (!text.startsWith('BUNNY-POST ')) return;
    event.preventDefault();
    try {
      const packet = JSON.parse(text.slice(11));
      if (packet.station === station) accept(packet.letter);
    } catch {}
  });
  function listen() {
    const peer = new Peer(mailboxId, {secure:true});
    let retry;
    function restart() {
      if (retry) return;
      status.textContent = 'Buzón desconectado. Intentando reconectar…';
      retry = setTimeout(() => { peer.destroy(); listen(); }, 7500);
    }
    peer.on('open', () => { status.textContent = 'Buzón conectado y listo para recibir cartas.'; });
    peer.on('disconnected', restart);
    peer.on('error', err => {
      if (['network','server-error','socket-error','socket-closed','unavailable-id'].includes(err.type)) restart();
    });
    peer.on('connection', connection => {
      let used = false;
      connection.on('data', data => {
        if (used) return;
        used = true;
        const ok = accept(data);
        connection.send({id:data?.id,ok});
      });
    });
  }
  listen();
}

function startWriter() {
  const form = document.querySelector('form'), info = byId('info'), send = byId('send');
  byId('mensaje').oninput = () => { byId('cuenta').textContent = byId('mensaje').value.length + ' / 500'; };
  if (!validStation) {
    info.textContent = 'Pide el enlace de esta ventanilla a quien transmite.';
    send.disabled = true;
    return;
  }
  let previous;
  byId('replay').onclick = () => {
    const nombre = byId('nombre').value.trim(), mensaje = byId('mensaje').value.trim();
    if (!nombre || !mensaje) { info.textContent = 'Escribe tu nombre y un mensaje.'; return; }
    const url = new URL('obs.html?carta', location.href);
    const settings = new URLSearchParams(location.search);
    for (const key of ['diseno','efecto','saludo','fuente','color']) {
      if (settings.has(key)) url.searchParams.set(key, settings.get(key));
    }
    url.hash = encodeURIComponent(JSON.stringify({nombre,mensaje}));
    const field = byId('codigo');
    field.hidden = false; field.value = url.href; field.select();
    info.textContent = 'Copia el enlace seleccionado y envíalo a quien transmite. Al abrirlo, se reproduce tu carta.';
  };
  byId('manual').onclick = async () => {
    const nombre = byId('nombre').value.trim(), mensaje = byId('mensaje').value.trim();
    if (!validStation || !nombre || !mensaje) { info.textContent = 'Escribe tu nombre y mensaje usando el enlace de la estación.'; return; }
    if (!previous || previous.nombre !== nombre || previous.mensaje !== mensaje) previous = {id:crypto.randomUUID(),nombre,mensaje};
    const packet = 'BUNNY-POST ' + JSON.stringify({station,letter:previous});
    try { await navigator.clipboard.writeText(packet); info.textContent = 'Carta copiada. Envíala por mensaje a quien transmite para que la pegue en OBS.'; }
    catch { const field = byId('codigo'); field.hidden = false; field.value = packet; field.select(); info.textContent = 'Copia el código seleccionado y envíalo a quien transmite.'; }
  };
  form.onsubmit = event => {
    event.preventDefault();
    if (send.disabled) return;
    const nombre = byId('nombre').value.trim(), mensaje = byId('mensaje').value.trim();
    if (!nombre || !mensaje) { info.textContent = 'Escribe tu nombre y un mensaje.'; return; }
    if (!previous || previous.nombre !== nombre || previous.mensaje !== mensaje) previous = {id:crypto.randomUUID(),nombre,mensaje};
    send.disabled = true;
    byId('nombre').readOnly = byId('mensaje').readOnly = true;
    info.textContent = 'Buscando el buzón del directo…';
    const peer = new Peer({secure:true});
    let done = false;
    const timer = setTimeout(() => finish(false),25000);
    function finish(ok, reason) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      peer.destroy();
      send.disabled = false;
      byId('nombre').readOnly = byId('mensaje').readOnly = false;
      info.textContent = ok ? '¡Carta recibida! El buzón la mostrará por orden de llegada.' : reason || failText;
      if (ok) { previous = null; byId('mensaje').value = ''; byId('mensaje').oninput(); }
    }
    peer.on('error', () => finish(false));
    peer.on('open', () => {
      const connection = peer.connect(mailboxId,{reliable:true});
      connection.on('open', () => { info.textContent = 'Entregando tu carta…'; connection.send(previous); });
      connection.on('data', ack => {
        if (ack?.id === previous?.id) finish(ack.ok === true, 'El buzón no pudo guardar la carta. Intenta más tarde.');
      });
      connection.on('error', () => finish(false));
      connection.on('close', () => finish(false));
    });
  };
}
const remoteOBS = /^obs-([a-f0-9]{64})\.([a-f0-9]{64})$/.exec(station);
const remoteWriter = /^cartas-([a-f0-9]{64})$/.exec(station);
if (byId('stage') && remoteOBS) recibirPantalla(remoteOBS[1], remoteOBS[2]);
else if (!byId('stage') && remoteWriter) {
  document.querySelector('details').hidden = true;
  escribirBandeja(remoteWriter[1]);
} else if (byId('stage')) startReceiver(); else startWriter();
