const initialScene = 'gta-vi';
const scenes = {
  [initialScene]: { image:'assets/vice-city-night.webp', light:'#586fba' },
  'red-dead-redemption-2': {
    image:'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1174180/ss_d1a8f5a69155c3186c65d1da90491fcfd43663d9.1920x1080.jpg',
    light:'#bc713b'
  },
  'cyberpunk-2077': {
    image:'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1091500/ss_b529b0abc43f55fc23fe8058eddb6e37c9629a6a.1920x1080.jpg',
    light:'#8c48a8'
  },
  'gta-v': {
    image:'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3240220/d61184a98c1cf2db2b08b2999c04b0519e3615bb/ss_d61184a98c1cf2db2b08b2999c04b0519e3615bb.1920x1080.jpg',
    light:'#8471bd'
  },
  'modern-warfare-4': {
    image:'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4435490/e84101a7dbd98363f74472d8f00bdf6bdd12a1ad/ss_e84101a7dbd98363f74472d8f00bdf6bdd12a1ad.1920x1080.jpg',
    light:'#55758b'
  }
};

export const showcaseMarkup = `<div class="home-atmosphere" aria-hidden="true" data-scene="${initialScene}">
  <img class="scene-front" src="${scenes[initialScene].image}" alt="" fetchpriority="high"><img alt="">
</div>`;

const channels = [
  { channel:'r', scale:32, matrix:'1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0' },
  { channel:'g', scale:36, matrix:'0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0' },
  { channel:'b', scale:40, matrix:'0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0' }
];

export const sceneLensMarkup = `<svg class="scene-lens-filter" width="0" height="0" aria-hidden="true" focusable="false">
  <defs><filter id="winteri-scene-lens" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feImage href="assets/lens-edge-map.png" x="0%" y="0%" width="100%" height="100%" preserveAspectRatio="none" result="edge"/>
    ${channels.map(({channel,scale,matrix})=>`<feDisplacementMap in="SourceGraphic" in2="edge" scale="${scale}" xChannelSelector="R" yChannelSelector="G" result="shift-${channel}"/>
    <feColorMatrix in="shift-${channel}" values="${matrix}" result="${channel}"/>`).join('')}
    <feBlend in="r" in2="g" mode="screen" result="rg"/>
    <feBlend in="rg" in2="b" mode="screen"/>
  </filter></defs>
</svg>`;

export function connectShowcase(stage, grid, reducedMotion) {
  let [front, back] = stage.querySelectorAll('img');
  let visible = initialScene;
  let requested = initialScene;
  let ready = initialScene;
  let hover;
  let focus;
  let preferFocus = false;
  let timer;
  let blending = false;
  const prepared = new Map();

  function prepare(id) {
    if (!prepared.has(id)) {
      const picture = new Image();
      picture.src = scenes[id].image;
      prepared.set(id,picture.decode().then(()=>true).catch(()=>{
        prepared.delete(id);
        return false;
      }));
    }
    return prepared.get(id);
  }

  async function blend() {
    const id = ready;
    if (blending || id!==requested || id===visible || !stage.isConnected) return;
    if (!await prepare(id) || requested!==id || ready!==id || blending || !stage.isConnected) return;

    blending = true;
    back.src = scenes[id].image;
    try { await back.decode(); }
    catch {
      blending = false;
      if (ready!==id) void blend();
      return;
    }
    if (requested!==id || ready!==id || !stage.isConnected) {
      blending = false;
      void blend();
      return;
    }

    stage.dataset.incoming = id;
    stage.style.setProperty('--scene-light',scenes[id].light);
    if (!reducedMotion.matches) {
      const fade = back.animate([{opacity:0},{opacity:1}], {duration:420,easing:'ease-in-out',fill:'both'});
      back.classList.add('scene-next');
      await fade.finished.catch(()=>{});
      fade.cancel();
    }
    back.className = 'scene-front';
    front.className = '';
    [front,back] = [back,front];
    visible = id;
    stage.dataset.scene = id;
    delete stage.dataset.incoming;
    blending = false;
    void blend();
  }

  function select() {
    const card = preferFocus ? focus || hover : hover || focus;
    const id = card && Object.hasOwn(scenes,card.dataset.game) ? card.dataset.game : initialScene;
    if (id===requested) return;
    requested = id;
    clearTimeout(timer);
    timer = setTimeout(()=>{
      ready = id;
      void blend();
    },card ? 170 : 130);
  }

  function gameCard(target) {
    const card = target instanceof Element ? target.closest('[data-game]') : null;
    return grid.contains(card) ? card : null;
  }

  grid.addEventListener('pointerover',event=>{
    if (event.pointerType!=='mouse') return;
    const card = gameCard(event.target);
    if (card===hover) return;
    hover = card;
    preferFocus = false;
    select();
  });
  grid.addEventListener('pointerout',event=>{
    if (event.pointerType!=='mouse') return;
    const card = gameCard(event.relatedTarget);
    if (card===hover) return;
    hover = card;
    if (card) preferFocus = false;
    select();
  });
  grid.addEventListener('focusin',event=>{
    const card = gameCard(event.target);
    if (!card?.matches(':focus-visible')) return;
    focus = card;
    preferFocus = true;
    select();
  });
  grid.addEventListener('focusout',()=>{
    focus = null;
    select();
  });

  return ()=>{
    hover = null;
    focus = null;
    select();
  };
}
