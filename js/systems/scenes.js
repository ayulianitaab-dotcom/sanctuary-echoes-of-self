/* Sanctuary — cinematic scene playback.
   A scene is now an illustrated sequence: one or more full-bleed story
   illustrations, each with its own camera framing, lighting and dialogue. The
   images live in assets/scenes/ and are produced ahead of time by the scene
   generator, so nothing is requested from an API while the game runs. A scene
   with no script yet still plays, compositing the location plate and the
   official character artwork in the same cinematic frame. */
(function () {
  const SM = (SAN.scenes = {});
  const D = () => SAN.data.scenes;
  const S = () => SAN.state.S;

  SM.active = false;
  SM.current = null;

  let layer = null;
  let closeCb = null;
  let pendingTimer = null;
  let pb = null;              // playback session
  let artA = null;
  let artB = null;
  let artFront = null;
  let keyBound = false;

  const scriptBook = () => (typeof window !== 'undefined' && window.SAN_SCENE_SCRIPTS) || {};

  /* mission scenes live in their own registry: one entry per quest id, plus a
     shared template for the generated daily board quests */
  const missionBook = () => (typeof window !== 'undefined' && window.SAN_MISSION_SCENES) || {};

  const MISSION_PREFIX = 'mission-';

  function questIdOf(id) {
    if (!id) return null;
    if (id.indexOf(MISSION_PREFIX) === 0) return id.slice(MISSION_PREFIX.length);
    return null;
  }

  function missionFor(questId) {
    if (!questId) return null;
    const book = missionBook();
    if (book[questId]) return book[questId];
    if (questId.indexOf('board_') === 0 && book.__board) return book.__board;
    return null;
  }

  function missionDef(id) { return missionFor(questIdOf(id)); }

  /* a mission scene changes shape with the choices made earlier in the quest:
     the first variant whose flag matches the save wins, else the base frames */
  function missionFrames(def) {
    if (!def) return [];
    const s = S();
    const flags = (s && s.flags) || {};
    const variants = def.variants || [];
    let frames = def.frames || [];
    for (let i = 0; i < variants.length; i++) {
      const v = variants[i];
      if (!v || !v.frames) continue;
      const got = flags[v.flag];
      const want = v.value;
      const ok = Array.isArray(want) ? want.indexOf(got) >= 0 : got === want;
      if (ok) { frames = v.frames; break; }
    }
    if (!frames.length) return frames;
    /* one illustration per mission, declared once as `still` and placed on the
       frame that carries the moment. Variant frame sets are shorter than the
       base set, so the index is clamped rather than skipped. Other frames stay
       illustration-free and render as plate plus portrait card. */
    if (def.still) {
      const at = Math.min(Math.max(0, def.stillOn || 0), frames.length - 1);
      frames = frames.map(function (f, i) {
        return i === at ? Object.assign({}, f, { art: def.still }) : f;
      });
    }
    return frames;
  }

  function missionScript(spec) {
    const d = missionDef(spec.id);
    if (!d) return null;
    const frames = missionFrames(d);
    if (!frames.length) return null;
    return {
      id: spec.id,
      mission: questIdOf(spec.id),
      cat: spec.cat || d.cat || 'npc-stories',
      title: d.title || spec.title,
      location: d.location || spec.location || '',
      frames: frames,
    };
  }

  function state() {
    const s = S();
    if (!s) return null;
    if (!s.scenes) s.scenes = { seen: {}, log: [] };
    if (!s.scenes.seen) s.scenes.seen = {};
    if (!s.scenes.log) s.scenes.log = [];
    if (!s.scenes.played) s.scenes.played = {};
    if (s.scenes.pending === undefined) s.scenes.pending = null;
    return s.scenes;
  }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------------- asset resolution ---------------- */
  SM.ext = function () {
    const e = typeof window !== 'undefined' ? window.SAN_SCENE_EXT : '';
    return e === 'webp' ? 'webp' : 'jpg';
  };

  /* scene ids are relative to assets/scenes/ and lose their original extension:
     the build ships JPEG locally and the same pixels as WebP when published */
  SM.artSrc = function (art) {
    if (!art) return '';
    let p = String(art);
    if (!/^assets\//.test(p)) p = 'assets/scenes/' + p;
    p = p.replace(/\.(png|jpe?g|webp)$/i, '');
    const path = p + '.' + SM.ext();
    return SAN.visual && SAN.visual.url ? SAN.visual.url(path) : path;
  };

  SM.backdropSrc = function (key) {
    const path = D().backdropPath(key, SM.ext());
    return SAN.visual && SAN.visual.url ? SAN.visual.url(path) : path;
  };

  /* ---------------- building a scene from game context ---------------- */
  SM.build = function (opts) {
    const o = opts || {};
    const s = S();
    const minutes = s ? s.time.minutes : 12 * 60;
    const weather = s ? s.time.weather : 'sunny';
    const area = o.area || (s ? s.player.area : 'village');
    const cat = o.cat || 'daily';
    const frame = o.frame || {};
    const npcId = o.npc || null;
    const tint = o.tint || D().tintFor(minutes, weather);
    const backdrop = o.backdrop || D().backdropFor(area, minutes, weather, null);
    const id = o.id || D().sceneId(cat.replace(/-/g, ''), npcId, o.key || cat);
    const npc = npcId && SAN.data.npcs[npcId] ? SAN.data.npcs[npcId] : null;
    const spec = {
      id,
      cat,
      key: o.key || cat,
      title: o.title || frame.title || D().CATEGORIES[cat] || 'A Moment',
      caption: o.caption || frame.frame || '',
      mission: o.mission || null,
      missionTitle: o.missionTitle || '',
      summary: o.summary || '',
      backdrop,
      tint,
      // the only cast data a scene reads: which portrait mood the fallback card uses
      npcMood: npc ? (o.npcMood || 'gentle') : null,
      illustrated: (D().ILLUSTRATED || {})[id] || null,
      location: (D().BACKDROPS[backdrop] || {}).name || '',
      npc: npcId,
      day: s ? s.time.day : 1,
      season: s ? s.time.season : 0,
      year: s ? s.time.year : 1,
      at: Date.now(),
    };
    spec.script = scriptFor(spec);
    if (spec.script) {
      if (spec.script.title) spec.title = spec.script.title;
      if (spec.script.location) spec.location = spec.script.location;
      if (spec.script.cat) spec.cat = spec.script.cat;
    }
    return spec;
  };

  /* ---------------- script lookup ---------------- */
  function scriptFor(spec) {
    if (!spec) return null;
    if (questIdOf(spec.id)) return missionScript(spec);
    const book = scriptBook();
    if (book[spec.id]) return book[spec.id];
    const legacy = (D().ILLUSTRATED || {})[spec.id];
    if (legacy) {
      return {
        id: spec.id,
        title: spec.title,
        frames: [{ art: legacy, shot: 'wide', lines: [{ who: 'narrator', text: spec.caption || '' }] }],
      };
    }
    return null;
  }
  SM.scriptFor = scriptFor;

  /* the still used for a gallery card: the first illustrated shot, else the plate */
  SM.thumbFor = function (entry) {
    if (!entry) return '';
    const script = scriptFor(entry);
    if (script && script.frames) {
      const shot = script.frames.filter((f) => f.art)[0];
      if (shot) return SM.artSrc(shot.art);
    }
    return SM.backdropSrc(entry.backdrop);
  };

  /* ---------------- preloading ---------------- */
  const warmed = {};
  SM.preload = function (specOrId) {
    const spec = typeof specOrId === 'string' ? { id: specOrId } : specOrId;
    if (!spec) return;
    const script = spec.script || scriptFor(spec);
    if (!script || !script.frames) return;
    script.frames.forEach((f) => {
      if (!f.art || warmed[f.art]) return;
      warmed[f.art] = true;
      const img = new Image();
      img.src = SM.artSrc(f.art);
    });
  };

  /* ---------------- public triggers ---------------- */
  SM.activity = function (npcId, actId) {
    const frame = D().ACTIVITY_FRAMES[actId] || { cat: 'daily', title: 'Together', frame: '' };
    const npc = SAN.data.npcs[npcId] || {};
    let caption = frame.frame;
    if (SAN.romance) {
      const line = SAN.romance.npcLine(npcId, actId);
      if (line) caption = line;
    }
    return SM.build({
      cat: frame.cat, title: frame.title, caption, npc: npcId,
      key: actId, npcMood: actId === 'kiss' || actId === 'cuddle' ? 'gentle' : 'happy',
      backdrop: actId === 'stargaze' ? 'beach_sunset' : undefined,
      tint: actId === 'stargaze' ? 'night' : undefined,
      area: npc.homeArea && (actId === 'walk' || actId === 'stargaze') ? npc.homeArea : undefined,
    });
  };

  SM.event = function (npcId, kind) {
    const frame = D().EVENT_FRAMES[kind] || { cat: 'conversations', title: 'A Moment', frame: '' };
    let caption = frame.frame;
    if (SAN.romance) {
      const lines = SAN.romance.eventLines(npcId, kind);
      if (lines && lines.length) caption = lines[0];
    }
    return SM.build({
      cat: frame.cat, title: frame.title, caption, npc: npcId, key: kind,
      npcMood: kind === 'story' ? 'serious' : kind === 'anniversary' ? 'happy' : 'gentle',
    });
  };

  SM.chat = function (npcId, kind) {
    const frame = D().CHAT_FRAMES[kind] || D().CHAT_FRAMES.first;
    return SM.build({ cat: frame.cat, title: frame.title, caption: frame.frame, npc: npcId, key: 'chat-' + kind });
  };

  SM.daily = function (key, opts) {
    const frame = D().DAILY_SCENES[key] || { cat: 'daily', title: 'A Quiet Moment', frame: '' };
    const o = opts || {};
    return SM.build({
      cat: frame.cat, title: o.title || frame.title, caption: o.caption || frame.frame,
      key: 'daily-' + key, npc: o.npc || null, tint: o.tint,
    });
  };

  /* ---------------- playback stage ---------------- */
  function ensureLayer() {
    if (layer && document.body.contains(layer)) return layer;
    layer = document.createElement('div');
    layer.id = 'scene-layer';
    layer.className = 'cine-layer hidden';
    layer.innerHTML = `
      <div class="cine-stage shot-wide" id="cine-stage">
        <img class="cine-art a" alt="" draggable="false">
        <img class="cine-art b" alt="" draggable="false">
        <div class="cine-grade" id="cine-grade"></div>
        <div class="cine-vignette"></div>
        <div class="cine-cast" id="cine-cast"></div>
        <div class="cine-curtain" id="cine-curtain"></div>

        <div class="cine-top">
          <div class="cine-heading">
            <div class="cine-kicker" id="cine-kicker"></div>
            <span class="cine-title-text" id="cine-title"></span>
            <div class="cine-dots" id="cine-dots"></div>
          </div>
          <div class="cine-tools" id="cine-tools">
            <button class="cine-btn" id="cine-auto" title="Advance the dialogue automatically">Auto</button>
            <button class="cine-btn" id="cine-skip" title="Skip to the end of this scene">Skip</button>
            <button class="cine-btn" id="cine-history" title="Everything said so far">History</button>
            <button class="cine-btn" id="cine-replay" title="Play this scene again">Replay</button>
            <button class="cine-btn" id="cine-journal" title="Save this moment to the memory journal">Save to Journal</button>
            <button class="cine-btn primary" id="cine-next" title="Continue">Continue</button>
          </div>
        </div>

        <div class="cine-history" id="cine-history"></div>

        <div class="cine-dialogue" id="cine-dialogue">
          <div class="cine-speaker" id="cine-speaker"></div>
          <p class="cine-text" id="cine-text"></p>
          <div class="cine-choices" id="cine-choices"></div>
          <span class="cine-advance" id="cine-advance" aria-hidden="true">▼</span>
        </div>
      </div>`;
    document.body.appendChild(layer);

    artA = layer.querySelector('.cine-art.a');
    artB = layer.querySelector('.cine-art.b');
    artFront = artA;

    layer.querySelector('#cine-auto').addEventListener('click', (e) => { e.stopPropagation(); toggleAuto(); });
    layer.querySelector('#cine-skip').addEventListener('click', (e) => { e.stopPropagation(); skipToEnd(); });
    layer.querySelector('#cine-history').addEventListener('click', (e) => { e.stopPropagation(); toggleHistory(); });
    layer.querySelector('#cine-replay').addEventListener('click', (e) => { e.stopPropagation(); if (pb) start(pb.spec, true); });
    layer.querySelector('#cine-journal').addEventListener('click', (e) => { e.stopPropagation(); SM.saveToJournal(); });
    layer.querySelector('#cine-next').addEventListener('click', (e) => { e.stopPropagation(); SM.close(); });

    layer.addEventListener('click', (e) => {
      if (!SM.active) return;
      if (e.target.closest('.cine-tools, .cine-choices, .cine-history, .cine-btn, .cine-choice')) return;
      advance();
    });

    if (!keyBound) {
      keyBound = true;
      document.addEventListener('keydown', function (e) {
        if (!SM.active) return;
        if (e.key === 'Escape') { e.preventDefault(); SM.close(); }
        else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
          e.preventDefault();
          e.stopPropagation();
          advance();
        }
      }, true);
    }
    return layer;
  }

  function speakerName(who) {
    if (!who || who === 'narrator') return 'Narration';
    if (who === 'player') {
      const s = S();
      return (s && s.player && s.player.name) || 'You';
    }
    const n = SAN.data.npcs[who];
    return (n && n.name) || who;
  }

  function currentLines() {
    const f = (pb && pb.frames[pb.fi]) || {};
    if (f.lines && f.lines.length) return f.lines;
    if (pb && pb.spec && pb.spec.caption) return [{ who: 'narrator', text: pb.spec.caption }];
    return [];
  }

  /* cross-fade between two stacked images so a shot change never flashes */
  function setArt(src) {
    if (!src) return;
    const back = artFront === artA ? artB : artA;
    const swap = function () {
      back.onload = null;
      back.onerror = null;
      back.classList.add('on');
      artFront.classList.remove('on');
      artFront = back;
    };
    back.onload = swap;
    back.onerror = function () {
      back.onerror = null;
      back.onload = swap;
      back.src = SM.backdropSrc(pb.spec.backdrop);
    };
    back.src = src;
    if (back.complete && back.naturalWidth) swap();
  }

  function sceneMood() {
    return (pb.spec && pb.spec.npcMood) || 'gentle';
  }

  /* A scene with no illustration still has to look composed: the location plate
     with one framed expression portrait. Two full-body sprites standing apart
     are never used as the fallback. With no NPC involved, the plate alone
     carries the caption (environment-only). */
  function renderPortrait(host) {
    const id = pb.spec.npc;
    if (!id || !SAN.data.npcs[id]) return;
    const npc = SAN.data.npcs[id];
    const src = SAN.visual && SAN.visual.imageFor ? SAN.visual.imageFor(id, 'dialogue', sceneMood()) : '';
    if (!src) return;
    const fig = document.createElement('figure');
    fig.className = 'cine-portrait';
    const img = document.createElement('img');
    img.src = src;
    img.alt = npc.name;
    img.draggable = false;
    img.onerror = function () { fig.remove(); };
    const cap = document.createElement('figcaption');
    cap.textContent = npc.name;
    fig.appendChild(img);
    fig.appendChild(cap);
    host.appendChild(fig);
  }

  function renderDots() {
    const dots = layer.querySelector('#cine-dots');
    const html = [];
    for (let i = 0; i < pb.frames.length; i++) html.push('<i class="cine-dot' + (i === pb.fi ? ' on' : '') + '"></i>');
    dots.innerHTML = html.join('');
  }

  function applyFrame() {
    const f = pb.frames[pb.fi] || {};
    const stage = layer.querySelector('#cine-stage');
    stage.className = 'cine-stage shot-' + (f.shot || 'wide');
    const tint = f.light || pb.spec.tint;
    layer.querySelector('#cine-grade').className = 'cine-grade ' + (D().TIME_TINT[tint] || 'scene-tint-day') + (f.art ? ' cine-grade-soft' : '');

    const cast = layer.querySelector('#cine-cast');
    cast.innerHTML = '';
    if (f.art) setArt(SM.artSrc(f.art));
    else {
      setArt(SM.backdropSrc(pb.spec.backdrop));
      renderPortrait(cast);
    }

    layer.querySelector('#cine-kicker').textContent =
      (D().CATEGORIES[pb.spec.cat] || 'Scene') + (pb.spec.location ? ' · ' + pb.spec.location : '');
    layer.querySelector('#cine-title').textContent = (pb.script && pb.script.title) || pb.spec.title || '';
    layer.querySelector('#cine-text').textContent = '';
    layer.querySelector('#cine-speaker').textContent = '';
    layer.querySelector('#cine-choices').innerHTML = '';
    layer.querySelector('#cine-advance').classList.remove('on');
    renderDots();
    pb.li = -1;
    pb.choiceMade = false;
  }

  /* ---------------- line playback ---------------- */
  function paintLine(ln) {
    const narr = !ln.who || ln.who === 'narrator';
    const sp = layer.querySelector('#cine-speaker');
    sp.className = 'cine-speaker' + (narr ? ' narrator' : '');
    sp.textContent = narr ? 'Narration' : speakerName(ln.who);
    pb.fullText = ln.text || '';
    pb.shown.push({ who: ln.who, text: pb.fullText });
  }

  function typeText(text) {
    const t = layer.querySelector('#cine-text');
    clearTimeout(pb.timer);
    t.textContent = '';
    pb.typing = true;
    if (!text) { pb.typing = false; afterLine(); return; }
    const session = pb;
    let i = 0;
    const step = function () {
      if (pb !== session || !pb.typing) return;
      i++;
      t.textContent = text.slice(0, i);
      if (i >= text.length) { pb.typing = false; afterLine(); return; }
      pb.timer = setTimeout(step, 17);
    };
    pb.timer = setTimeout(step, 90);
  }

  /* typing and auto each own a timer: clearing one never cancels the other */
  function clearTyping() {
    if (!pb) return;
    clearTimeout(pb.timer);
    pb.timer = null;
  }
  function clearAuto() {
    if (!pb) return;
    clearTimeout(pb.autoTimer);
    pb.autoTimer = null;
  }
  function scheduleAuto() {
    if (!pb) return;
    clearAuto();
    if (!pb.auto || pb.typing) return;
    const session = pb;
    const seq = pb.lineSeq;
    pb.autoTimer = setTimeout(function () {
      // a manual click, a new line, or a new scene makes this step stale
      if (pb !== session || !pb.auto || pb.typing || pb.lineSeq !== seq) return;
      advance();
    }, 2400);
  }

  function afterLine() {
    const lines = currentLines();
    const ln = lines[pb.li];
    layer.querySelector('#cine-advance').classList.toggle('on', !(ln && ln.choices));
    if (ln && ln.choices) renderChoices(ln.choices);
    if (pb.auto) scheduleAuto();
  }

  function showLine() {
    const lines = currentLines();
    const ln = lines[pb.li];
    if (!ln) { nextFrame(); return; }
    pb.lineSeq++;
    layer.querySelector('#cine-choices').innerHTML = '';
    layer.querySelector('#cine-advance').classList.remove('on');
    paintLine(ln);
    typeText(pb.fullText);
  }

  function renderChoices(list) {
    const box = layer.querySelector('#cine-choices');
    box.innerHTML = '';
    list.forEach((c) => {
      const b = document.createElement('button');
      b.className = 'cine-choice';
      b.textContent = c.label;
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        if (!pb || pb.choiceMade) return;
        pb.choiceMade = true;
        clearTimeout(pb.timer);
        box.innerHTML = '';
        layer.querySelector('#cine-advance').classList.remove('on');
        if (c.frame != null && pb.frames[c.frame]) {
          pb.fi = c.frame;
          applyFrame();
          advance();
          return;
        }
        advance();
      });
      box.appendChild(b);
    });
  }

  function advance() {
    if (!pb || !SM.active) return;
    // clicks during a shot change are dropped: a second transition started
    // mid-fade would step past the last frame into an empty one
    if (pb.fading) return;
    // a manual click always cancels the pending Auto step, so the two can never
    // both advance and skip a line
    clearAuto();
    if (pb.typing) {
      pb.typing = false;
      clearTimeout(pb.timer);
      layer.querySelector('#cine-text').textContent = pb.fullText;
      afterLine();
      return;
    }
    const lines = currentLines();
    const ln = lines[pb.li];
    if (ln && ln.choices && !pb.choiceMade) return;
    if (pb.li + 1 < lines.length) { pb.li++; showLine(); return; }
    nextFrame();
  }

  function nextFrame() {
    clearTyping();
    clearAuto();
    const session = pb;
    if (pb.fi + 1 < pb.frames.length) {
      pb.fading = true;
      const curtain = layer.querySelector('#cine-curtain');
      curtain.classList.add('on');
      setTimeout(function () {
        // another scene may have opened during the fade; this one is over
        if (pb !== session) return;
        pb.fi++;
        applyFrame();
        setTimeout(function () {
          if (pb !== session) return;
          pb.fading = false;
          curtain.classList.remove('on');
          advance();
        }, 120);
      }, 240);
      return;
    }
    SM.close();
  }

  function skipToEnd() {
    if (!pb) return;
    clearTyping();
    clearAuto();
    pb.auto = false;
    syncAuto();
    pb.fi = pb.frames.length - 1;
    applyFrame();
    const lines = currentLines();
    pb.li = Math.max(0, lines.length - 1);
    const ln = lines[pb.li];
    if (ln) {
      paintLine(ln);
      layer.querySelector('#cine-text').textContent = pb.fullText;
      layer.querySelector('#cine-advance').classList.add('on');
      layer.querySelector('#cine-choices').innerHTML = '';
      pb.typing = false;
    }
    SAN.ui && SAN.ui.toast && SAN.ui.toast('Scene skipped.', 'scene');
  }

  function toggleAuto() {
    if (!pb) return;
    pb.auto = !pb.auto;
    syncAuto();
    if (pb.auto && !pb.typing) afterLine();
    else if (!pb.auto) clearAuto();
  }
  function syncAuto() {
    const b = layer.querySelector('#cine-auto');
    if (b) b.classList.toggle('on', !!(pb && pb.auto));
  }

  function toggleHistory() {
    if (!pb) return;
    const h = layer.querySelector('#cine-history');
    const open = !h.classList.contains('open');
    if (open) {
      const rows = pb.shown.map(function (r) {
        const narr = !r.who || r.who === 'narrator';
        return '<div class="cine-hrow' + (narr ? ' narrator' : '') + '">' +
          (narr ? '' : '<span class="cine-hwho">' + esc(speakerName(r.who)) + '</span>') +
          esc(r.text) + '</div>';
      }).join('');
      h.innerHTML = '<button class="cine-btn cine-hclose" id="cine-hclose">Close</button>' +
        (rows || '<div class="cine-hrow narrator">Nothing has been said yet.</div>');
      h.querySelector('#cine-hclose').addEventListener('click', function (e) {
        e.stopPropagation();
        toggleHistory();
      });
    }
    h.classList.toggle('open', open);
    pb.auto = false;
    clearAuto();
    syncAuto();
  }

  /* ---------------- session lifecycle ---------------- */
  function start(spec, replay) {
    const el = ensureLayer();
    // timers from the previous session must not keep writing into this one
    clearTyping();
    clearAuto();
    const script = spec.script || scriptFor(spec);
    const frames = script && script.frames && script.frames.length
      ? script.frames
      : [{ shot: 'wide', lines: spec.caption ? [{ who: 'narrator', text: spec.caption }] : [] }];
    pb = {
      spec: spec,
      script: script,
      frames: frames,
      fi: 0,
      li: -1,
      typing: false,
      timer: null,
      autoTimer: null,
      lineSeq: 0,
      auto: false,
      fading: false,
      shown: [],
      choiceMade: false,
      replay: !!replay,
      fullText: '',
    };
    el.querySelector('#cine-history').classList.remove('open');
    el.querySelector('#cine-history').innerHTML = '';
    el.classList.remove('hidden');
    applyFrame();
    syncAuto();
    el.classList.remove('open');
    void el.offsetWidth;          // restart the fade even in a throttled window
    el.classList.add('open');
    SM.active = true;
    if (!replay) pb.logRef = logScene(spec, script);
    else pb.logRef = SM.history().find(function (e) { return e.id === spec.id; }) || null;
    advance();
    const session = pb;
    setTimeout(function () { if (pb === session) SM.preload(spec); }, 600);
    SAN.audio && SAN.audio.sfx('open');
  }

  function logScene(spec, script) {
    const st = state();
    if (!st) return null;
    st.seen[spec.id] = st.seen[spec.id] || (S().time.season * 28 + S().time.day);
    const entry = {
      id: spec.id,
      cat: spec.cat,
      title: (script && script.title) || spec.title,
      caption: spec.caption,
      backdrop: spec.backdrop,
      npc: spec.npc,
      location: spec.location || (script && script.location) || '',
      mission: spec.mission || (script && script.mission) || null,
      missionTitle: spec.missionTitle || '',
      summary: spec.summary || spec.caption || '',
      day: spec.day,
      season: spec.season,
      year: spec.year,
      frames: script && script.frames ? script.frames.length : 1,
      transcript: [],
      watched: false,
    };
    st.log.push(entry);
    if (st.log.length > 120) st.log.shift();
    return entry;
  }

  /* the transcript is captured as it is actually read, including any line the
     player skipped past; an interrupted scene keeps what was shown */
  function finalizeSession(session) {
    if (!session || !session.logRef) return;
    const entry = session.logRef;
    const rows = (session.shown || []).map(function (r) {
      return { who: r.who || 'narrator', name: speakerName(r.who), text: r.text };
    });
    // a replay that is closed early must not shorten the transcript the first
    // viewing saved; watching further can still extend it
    if (session.replay && (entry.transcript || []).length > rows.length) return;
    entry.transcript = rows;
    entry.watched = true;
  }

  SM.render = function (spec, replay) { start(spec, replay); };

  SM.show = function (spec, cb) {
    if (!spec) { if (cb) cb(); return false; }
    SM.current = spec;
    closeCb = cb || null;
    start(spec, false);
    return true;
  };

  /* ---------------- mission completion scenes ----------------
     A quest passes its id here once its last objective has been validated and
     its rewards are already applied. The scene is played exactly once; a scene
     that was interrupted stays pending so the player can resume it later. */
  SM.hasMission = function (questId) { return !!missionFor(questId); };

  function missionSpec(questId) {
    const def = missionFor(questId);
    if (!def) return null;
    return SM.build({
      id: MISSION_PREFIX + questId,
      cat: def.cat || 'npc-stories',
      title: def.title || def.mission || 'A Moment',
      caption: def.summary || '',
      npc: def.npc || null,
      backdrop: def.backdrop || undefined,
      mission: questId,
      missionTitle: def.mission || '',
      summary: def.summary || '',
      npcMood: def.mood || 'gentle',
    });
  }

  function markPending(questId) {
    const st = state();
    if (!st) return;
    st.pending = { quest: questId, day: S() ? S().time.day : 1, at: Date.now() };
  }

  function clearPending(questId) {
    const st = state();
    if (!st || !st.pending) return;
    if (questId && st.pending.quest !== questId) return;
    st.pending = null;
  }

  /* one closing path for a mission, whether its scene was watched now or was
     finished later from a save: mark it played, report it, open the next
     chapter and persist. Running it twice is harmless. */
  function finishMission(questId) {
    clearPending(questId);
    const st = state();
    if (st) {
      if (!st.played) st.played = {};
      st.played[questId] = S() ? (S().time.season * 28 + S().time.day) : 1;
    }
    if (SAN.quests && SAN.quests.onMissionSeen) SAN.quests.onMissionSeen(questId);
    if (SAN.quests && SAN.quests.startNext) SAN.quests.startNext(questId);
    if (SAN.save && SAN.save.autosave) SAN.save.autosave(true);
  }

  SM.completeMission = function (questId) {
    const st = state();
    if (!missionFor(questId) || (st && st.played && st.played[questId])) return false;
    markPending(questId);
    // the pending marker must survive closing the game mid-scene; rewards were
    // already applied by the caller, so nothing is lost if the player leaves
    if (SAN.save && SAN.save.autosave) SAN.save.autosave(true);
    return SM.showMission(questId, function () { finishMission(questId); });
  };

  /* an interrupted scene is offered once after a save loads; a second offer
     replaces the pending timer instead of stacking another dialogue */
  SM.offerPending = function (delay) {
    const st = state();
    if (!st || !st.pending) return false;
    clearTimeout(pendingTimer);
    pendingTimer = setTimeout(function () {
      pendingTimer = null;
      SM.resumePending();
    }, delay == null ? 900 : delay);
    return true;
  };

  SM.resumePending = function () {
    const st = state();
    if (!st || !st.pending || SM.active || (SAN.ui && SAN.ui.dialogueState)) return false;
    const questId = st.pending.quest;
    const def = missionFor(questId);
    if (!def) { st.pending = null; return false; }
    SAN.ui.dialogue({
      pages: [{ speaker: 'narrator', text: 'A moment is still waiting for you: ' + (def.title || def.mission) + '. You can watch it now, or find it in your Scene Journal later.' }],
      choices: [
        {
          label: 'Watch it now',
          cb: function () {
            // the interrupted viewing already has a journal entry; replaying
            // into it finishes that entry instead of logging a duplicate
            SM.replayMission(questId, function () { finishMission(questId); });
          },
        },
        { label: 'Later', cb: function () { SAN.ui.toast('It will be in your Scene Journal.', 'info'); } },
      ],
    });
    return true;
  };

  SM.showMission = function (questId, cb) {
    const spec = missionSpec(questId);
    if (!spec) { if (cb) cb(); return false; }
    return SM.show(spec, cb);
  };

  /* replaying into the existing journal entry instead of logging a new one */
  SM.replayMission = function (questId, cb) {
    const spec = missionSpec(questId);
    if (!spec) return false;
    closeCb = cb || null;
    SM.current = spec;
    start(spec, true);
    return true;
  };

  SM.showActivity = function (npcId, actId, cb) { return SM.show(SM.activity(npcId, actId), cb); };
  SM.showEvent = function (npcId, kind, cb) { return SM.show(SM.event(npcId, kind), cb); };
  SM.showChat = function (npcId, kind, cb) { return SM.show(SM.chat(npcId, kind), cb); };
  SM.showDaily = function (key, opts, cb) { return SM.show(SM.daily(key, opts), cb); };

  SM.close = function () {
    if (!layer || !SM.active) return;
    const closing = pb;
    clearTyping();
    clearAuto();
    finalizeSession(closing);
    SM.active = false;
    layer.classList.remove('open');
    const cb = closeCb;
    closeCb = null;
    setTimeout(function () {
      if (!SM.active && layer) layer.classList.add('hidden');
      // only end the session that was closing: a scene opened during the fade
      // now owns the stage and must keep its playback state
      if (pb === closing) pb = null;
      if (cb) {
        try { cb(); } catch (e) { console.error(e); }
      }
    }, 320);
  };

  /* ---------------- memory journal ---------------- */
  SM.saveToJournal = function () {
    const spec = (pb && pb.spec) || SM.current;
    if (!spec) return;
    const s = S();
    const text = spec.title + (spec.caption ? ' — ' + spec.caption : '');
    if (s && SAN.memory && SAN.memory.add) {
      SAN.memory.add({ kind: 'scene', text: text, scene: spec.id });
    } else if (s) {
      s.memories = s.memories || [];
      s.memories.push({ kind: 'scene', text: spec.title, scene: spec.id, day: s.time.day });
    }
    SAN.ui && SAN.ui.toast && SAN.ui.toast('Saved to your memory journal.', 'save');
  };

  SM.history = function () {
    const st = state();
    return st ? st.log.slice().reverse() : [];
  };

  /* the scene gallery: one entry per logged scene, newest first */
  SM.gallery = function () {
    const seen = {};
    return SM.history().filter((e) => {
      if (seen[e.id]) return false;
      seen[e.id] = true;
      return true;
    });
  };

  /* the saved transcript of one scene, for the Scene Journal */
  SM.transcriptFor = function (id) {
    const entry = SM.history().find((e) => e.id === id);
    return entry ? (entry.transcript || []) : [];
  };

  /* show one stored illustration full size, without replaying the scene */
  SM.openArt = function (id) {
    const entry = SM.history().find((e) => e.id === id);
    if (!entry) return false;
    const box = document.createElement('div');
    box.className = 'cine-lightbox';
    box.innerHTML = '<button class="cine-lightbox-close" aria-label="Close">✕</button>' +
      '<figure><img alt="" draggable="false"><figcaption></figcaption></figure>';
    const img = box.querySelector('img');
    img.src = SM.thumbFor(entry);
    img.alt = entry.title || '';
    box.querySelector('figcaption').textContent = (entry.title || '') + (entry.location ? ' · ' + entry.location : '');
    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.closest('.cine-lightbox-close')) box.remove();
    });
    document.body.appendChild(box);
    return true;
  };

  /* rebuild a logged scene for replay, using current art and the saved context.
     A replay reuses its journal entry instead of logging the scene a second
     time, so the journal cannot fill up with duplicates of the same moment. */
  SM.replay = function (id) {
    const entry = SM.history().find((e) => e.id === id);
    if (!entry) return false;
    closeCb = null;
    const questId = questIdOf(entry.id);
    if (questId && missionFor(questId)) return SM.replayMission(questId);
    const spec = SM.build({
      id: entry.id,
      cat: entry.cat,
      title: entry.title,
      caption: entry.caption,
      backdrop: entry.backdrop,
      npc: entry.npc,
    });
    SM.current = spec;
    start(spec, true);
    return true;
  };
})();
