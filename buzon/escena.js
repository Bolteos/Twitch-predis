(() => {
  'use strict';
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  let stage, frame, resize, queue = Promise.resolve();

  function iniciar(element, design = new URLSearchParams(location.search).get('diseno')) {
    if (!element) throw new Error('Falta el contenedor del buzón.');
    resize?.disconnect();
    element.innerHTML = `<div class="be-scene"><div class="be-frame">
      <div class="be-mailbox" aria-label="Buzón navideño de Bunny Express" role="img">
        <div class="be-foot"></div><div class="be-stem"></div>
        <div class="be-case"><div class="be-side left"></div><div class="be-side right"></div>
          <div class="be-panel"><div class="be-crest">✧</div><div class="be-postname">CORREOS</div><div class="be-slot"><div class="be-door"><span>BUNNY EXPRESS</span></div></div>
          <div class="be-badge"><i></i></div><div class="be-local">POLO NORTE</div></div>
        </div>
        <div class="be-dome"></div><div class="be-rim"></div><div class="be-finial"></div>
        <div class="be-holly"><i></i><i></i><i></i><b></b></div>
      </div>
      <div class="be-mailpiece be-back" aria-hidden="true"></div>
      <div class="be-mailpiece be-front" aria-hidden="true"></div>
      <div class="be-mailpiece be-lid" aria-hidden="true"><i></i><b>✧</b></div>
      <article class="be-letter" aria-live="polite" hidden>
        <div class="be-adorno" aria-hidden="true">❄ 🎄 ❄</div>
        <div class="be-saludo">Querido streamer,</div>
        <div class="be-message"></div><div class="be-from"></div>
        <div class="be-desp">¡Feliz Navidad!</div>
      </article></div></div>`;
    stage = element.querySelector('.be-scene');
    frame = stage.firstElementChild;
    const illustrated = ['jengibre','locomotora','tetera'].includes(design);
    if (illustrated) {
      const mailbox = frame.querySelector('.be-mailbox');
      mailbox.classList.add('be-illustrated', 'skin-' + design);
      mailbox.replaceChildren();
      const slot = document.createElement('div');
      slot.className = 'be-art-slot';
      const door = document.createElement('div');
      door.className = 'be-art-door';
      slot.append(door);
      mailbox.append(slot);
      frame.classList.add('be-art-scene');
    }
    function fit() {
      const { width, height } = stage.getBoundingClientRect();
      const narrow = width < height * 1.05;
      const w = narrow ? 620 : 1100, h = narrow ? 800 : 660;
      frame.style.width = w + 'px';
      frame.style.height = h + 'px';
      frame.style.setProperty('--be-scale', Math.min(width / w, height / h));
      frame.classList.toggle('be-narrow', narrow);
      if (illustrated) {
        const mailbox = frame.querySelector('.be-mailbox');
        const slot = mailbox.firstElementChild;
        frame.style.setProperty('--slot-y', (mailbox.offsetTop + slot.offsetTop + slot.offsetHeight / 2) + 'px');
        frame.style.setProperty('--slot-x', (w / 2 - mailbox.offsetWidth / 2 + slot.offsetLeft + slot.offsetWidth / 2) + 'px');
      }
    }
    resize = new ResizeObserver(fit);
    resize.observe(stage);
    fit();
  }

  function fitMessage(view, letter, body, text, settings) {
    body.style.height = '';
    body.style.maxHeight = 'none';
    body.style.whiteSpace = 'pre-wrap';
    body.textContent = text;
    const requested=Number(settings.get('tamano'));
    const custom=Number.isFinite(requested) && requested>=24 && requested<=72;
    let size=custom ? Math.round(requested) : text.length > 260 ? 34 : 42;
    letter.style.width=custom?'96%':'';
    letter.style.padding=custom?'16px 28px':'';
    body.style.lineHeight=custom?'1.15':'';

    const available = view.clientHeight - 32;
    while (true) {
      body.style.fontSize = size + 'px';
      if (letter.offsetHeight <= available) break;
      if (size === 24) body.style.whiteSpace = 'normal';
      if (size === 1) break;
      size--;
    }
    body.style.height = body.offsetHeight + 'px';
    body.textContent = '';
  }

  async function openLetter(view, letter) {
    const pieces = Array.from(view.querySelectorAll('.be-mailpiece'));
    const lid = view.querySelector('.be-lid');
    const slot = view.querySelector('.be-art-slot, .be-slot').getBoundingClientRect();
    const bounds = view.getBoundingClientRect();
    const scale = bounds.width / view.offsetWidth || 1;
    const x = (slot.left + slot.width / 2 - bounds.left - bounds.width / 2) / scale;
    const y = (slot.top + slot.height / 2 - bounds.top - bounds.height / 2) / scale;
    const dockY = 75;
    const transform = (x, y, size) =>
      'translate(-50%,-50%) translate(' + x + 'px,' + y + 'px) scale(' + size + ')';
    const dock = transform(0, dockY, 1);
    const short = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animations = [];
    function move(el, frames, duration) {
      const anim = el.animate(frames, {duration:short ? 1 : duration, easing:'ease-in-out', fill:'forwards'});
      animations.push(anim);
      return anim.finished;
    }
    letter.style.visibility = 'hidden';
    view.classList.add('be-open');
    await wait(short ? 1 : 600);
    await Promise.all(pieces.map(el => move(el, [
      {transform:transform(x,y,.18),opacity:0},
      {transform:transform(x,y-40,.42),opacity:1,offset:.28},
      {transform:dock,opacity:1}
    ], 960)));
    await move(lid.querySelector('b'), [{opacity:1},{opacity:0}], 180);
    await move(lid.querySelector('i'), [{transform:'scaleY(1)'},{transform:'scaleY(-.9)'}], 550);
    lid.style.zIndex = '2';
    const envelope = pieces[0];
    const scaleX = envelope.offsetWidth / letter.offsetWidth;
    const scaleY = envelope.offsetHeight / letter.offsetHeight;
    const folded = y => 'translate(-50%,-50%) translateY(' + y + 'px) scale(' + scaleX + ',' + scaleY + ')';
    const lifted = folded(dockY - envelope.offsetHeight - 4);
    letter.style.zIndex = '3';
    letter.style.visibility = 'visible';
    await move(letter, [{transform:folded(dockY)},{transform:lifted}], 720);
    letter.style.zIndex = '6';
    // Slide the full-sized sheet over the envelope before bringing it forward.
    await move(letter, [{transform:lifted},{transform:folded(dockY)}], 420);
    view.classList.add('be-reading');
    await Promise.all([
      move(letter, [{transform:folded(dockY)},{transform:transform(0,0,1)}], 840),
      ...pieces.map(el => move(el,[{transform:dock,opacity:1},{transform:transform(0,dockY+70,.94),opacity:0}],650))
    ]);
    animations.forEach(anim => anim.cancel());
    lid.style.zIndex = '';
    letter.style.zIndex = '';
  }

  async function prepararCarta(data,settings){
    const view = frame, letter = view.querySelector('.be-letter');
    const body = letter.querySelector('.be-message');
    const greeting = letter.querySelector('.be-saludo');
    greeting.textContent = (settings.get('saludo') ?? 'Querido streamer,').slice(0,60);
    greeting.hidden = !greeting.textContent.trim();
    const ending=letter.querySelector('.be-desp');
    ending.textContent=(settings.get('despedida') ?? '¡Feliz Navidad!').slice(0,80);
    ending.hidden=!ending.textContent.trim();
    ending.style.overflowWrap='anywhere';
    const signature=letter.querySelector('.be-from');
    for(const [el,key] of [[greeting,'colorSaludo'],[ending,'colorFinal'],[signature,'colorFirma']]){
      const value=settings.get(key);
      el.style.color=/^#[a-f0-9]{6}$/i.test(value)?value:'';
    }
    const fonts = new Map([
      ['caveat','Caveat, cursive'], ['navidad','"Mountains of Christmas", cursive'],
      ['georgia','Georgia, serif'], ['arial','Arial, sans-serif']
    ]);
    body.style.fontFamily = fonts.get(settings.get('fuente')) || fonts.get('caveat');
    const color = settings.get('color');
    body.style.color = /^#[a-f0-9]{6}$/i.test(color) ? color : '#4b2e1e';
    signature.textContent = '— ' + (String(data.nombre || '').trim() || 'Alguien especial');

    const message = String(data.mensaje || '').trim();
    await Promise.all(['500 42px Caveat','700 44px Caveat','700 48px "Mountains of Christmas"'].map(font => document.fonts.load(font)));

    letter.hidden = false;
    fitMessage(view, letter, body, message, settings);
    return {view,letter,body,message};
  }
  async function vistaPrevia(data){
    const {letter,body,message}=await prepararCarta(data,new URLSearchParams(location.search));
    letter.classList.remove('be-paper-in-transit');
    body.textContent=message;
  }
  async function animate(data, settings, closeSignal) {
    const effect = data.efecto || new URLSearchParams(location.search).get('efecto') || 'escritura';
    if (!frame) throw new Error('Primero inicia el buzón.');
    frame.querySelector('.be-letter').classList.add('be-paper-in-transit');
    const {view,letter,body,message}=await prepararCarta(data,settings);
    await openLetter(view, letter);
    letter.classList.remove('be-paper-in-transit');
    const closed = closeSignal && new Promise(resolve => {
      if(closeSignal.aborted)resolve();
      else closeSignal.addEventListener('abort',resolve,{once:true});
    });
    try {
      const text = message;
      body.setAttribute('aria-label', text);
      const ink = document.createElement('span');
      ink.setAttribute('aria-hidden', 'true');
      body.replaceChildren(ink);

      const letters = typeof Intl.Segmenter === 'function'
        ? Array.from(new Intl.Segmenter('es', {granularity:'grapheme'}).segment(text), item => item.segment)
        : Array.from(text);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || effect === 'inmediato') ink.textContent = text;
      else if (effect === 'original') {
        let words = 0;
        for (const token of text.split(/(\s+)/u)) {
          if (!token.trim()) { ink.append(token); continue; }
          const word = document.createElement('span');
          word.className = 'be-original-word';
          word.style.animationDelay = (words++ * 70) + 'ms';
          word.textContent = token;
          ink.append(word);
        }
        if(!closed)await wait(Math.max(0, words - 1) * 70 + 450);
      } else if (effect === 'tinta') {
        ink.textContent = text;
        ink.className = 'be-tinta';
        if(!closed)await wait(1400);
      }
      else {
        const line = document.createTextNode('');
        ink.append(line);
        for (const glyph of letters) {
          if(closeSignal?.aborted)break;
          line.appendData(glyph);
          await wait(/[.!?…]/u.test(glyph) ? 150 : /[,\n]/u.test(glyph) ? 90 : 34);
        }
      }
      if(closed)await closed;
      else await wait(5000 + text.split(/\s+/u).length * 170);
    } finally {
      view.classList.add('be-done');
      await wait(800);
      letter.hidden = true;
      view.classList.remove('be-reading','be-flying','be-open','be-unsealed','be-done');
      await wait(600);
    }
  }
  function mostrar(data, settings = new URLSearchParams(location.search), closeSignal) {
    queue = queue.catch(() => {}).then(() => animate(data, settings, closeSignal));
    return queue;
  }
  window.Buzon = { iniciar, mostrar, vistaPrevia };
})();
