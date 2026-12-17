(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const toastEl = $(".toast");
  let toastTimer;
  const toast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1600);
  };

  // A few embers drift across the shrine, outside the text column.
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const art = $(".art");
    for (let i = 0; i < 22; i++) {
      const spark = document.createElement("i");
      spark.className = "spark";
      spark.style.left = (26 + (i * 43) % 73) + "%";
      spark.style.animationDuration = (6 + i % 7) + "s";
      spark.style.animationDelay = -(i * 3.37) + "s";
      art.append(spark);
    }
  }

  // Media is loaded from the same folder as the posters, only on request.
  const clips = [
    ["full-combat", "Full Combat", "Combat", "5:05", "Minazuki vs. Ulquiorra Cifer, from the opening exchange through both transformations."],
    ["blades", "Blade Combat", "Combat", "0:32", "Sword combos, hit reactions and follow-up strikes against multiple targets."],
    ["bankai", "Minazuki", "Cinematics", "0:20", "Bankai activation. Blood flows down the blade as the arena turns red."],
    ["release", "Murciélago", "Cinematics", "0:32", "Ulquiorra’s first release, from the sword draw to the wing reveal."],
    ["kenpachi", "Kenpachi", "Cinematics", "0:19", "A close-range finisher inside Minazuki’s arena."],
    ["duel", "Boss Duel", "Combat", "0:41", "A blade duel with Ulquiorra leading into his first release."],
    ["ghost-slash", "Ghost Slash & Minazuki", "Skills", "0:12", "A quick slash followed by a summoned ray."],
    ["blood-arts", "Bankai Skills", "Skills", "0:25", "Thorns, Thrust and Hemorrhage in the blood arena."],
    ["bala", "Bala & Cero Oscuras", "Skills", "0:18", "A quick projectile and a charged blast at range."],
    ["segunda", "Segunda Etapa", "Cinematics", "0:23", "The second release changes the character model and unlocks a new moveset."],
    ["luz", "Luz de la Luna", "Skills", "0:23", "Luz de la Luna, Cero Oscuras and Rasante in the first release."],
    ["rasante", "Rasante Negro", "Skills", "0:14", "Caída del Cielo, Cero Oscuras and Rasante Negro in the second release."],
    ["lanza", "Lanza del Relámpago", "Skills", "0:16", "A charged lance blasts apart the arena on impact."],
    ["work2", "El Thor", "Skills", "0:09", "Lightning strikes the target and throws up rings of rock. View the source code below the gallery."],
    ["work5", "Horror AI", "AI", "0:27", "An enemy stalks the player through dark corridors before giving chase."]
  ].map(([id, title, category, time, description]) => ({ id, title, category, time, description }));
  const path = id => "site/media/" + id;
  const gallery = $("#gallery");
  const filters = $(".filters");
  const box = $(".lightbox");
  const player = $("video", box);
  const audio = $("#lofi");
  const sound = $(".music-btn");
  let active = clips, queue, index;
  let preview, ambient = false;
  const stopPreview = () => {
    if (!preview) return;
    preview.pause();
    preview.removeAttribute("src");
    preview.load();
    preview.remove();
    preview = null;
  };
  const peek = (card, clip) => {
    if (box.open || matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) return;
    stopPreview();
    const video = document.createElement("video");
    video.muted = video.loop = video.playsInline = true;
    const wide = card.classList.contains("main-project");
    video.src = path(clip.id) + (wide ? "-wide-preview.mp4" : "-preview.mp4");
    $(".still", card).append(video);
    preview = video;
    video.onplaying = () => video.classList.add("playing");
    video.play().catch(() => { if (video === preview) stopPreview(); });
  };

  function makeCard(clip, tier = "") {
    const card = document.createElement("button");
    card.className = "item";
    if (tier) card.classList.add(tier);
    card.setAttribute("aria-label", "Play " + clip.title + ", " + clip.time);
    if (tier === "main-project") {
      card.innerHTML = `
        <span class="still">
          <img src="${path(clip.id)}-wide.webp" alt="" width="2080" height="810">
        </span>
        <span class="project-copy">
          <span class="project-label">Featured project</span>
          <strong>${clip.title}</strong>
          <span class="matchup">Minazuki vs. Ulquiorra Cifer</span>
          <span class="project-actions">
            <span class="btn"><svg><use href="#play"/></svg>Watch full fight</span>
            <span class="runtime">${clip.time}</span>
          </span>
        </span>`;
    } else {
      card.innerHTML = `
      <span class="still">
        <img loading="lazy" src="${path(clip.id)}.webp" alt="" width="960" height="540">
        <span class="play"><svg><use href="#play"/></svg></span>
        <span class="duration">${clip.time}</span>
      </span>
      <span class="caption"><strong>${clip.title}</strong><small>${clip.category}</small></span>
      ${tier === "highlight" ? `<span class="clip-info">${clip.description}</span>` : ""}`;
    }
    card.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") peek(card, clip); });
    card.addEventListener("pointerleave", stopPreview);
    card.addEventListener("click", () => openClip(clip, active));
    return card;
  }

  function showGallery(list) {
    stopPreview();
    active = list;
    gallery.replaceChildren();
    if (list !== clips) {
      gallery.className = "grid";
      gallery.append(...list.map(clip => makeCard(clip)));
      return;
    }
    gallery.className = "showcase";
    const [main, blades, bankai, ...others] = clips;
    gallery.append(makeCard(main, "main-project"));
    for (const [title, items, tier] of [
      ["Highlights", [blades, bankai], "highlight"],
      ["More demos", others, ""]
    ]) {
      const heading = document.createElement("h3");
      heading.textContent = title;
      const group = document.createElement("div");
      group.className = tier ? "grid highlights" : "grid";
      group.append(...items.map(clip => makeCard(clip, tier)));
      gallery.append(heading, group);
    }
  }
  showGallery(clips);
  for (const name of ["All", "Combat", "Skills", "Cinematics", "AI"]) {
    const button = document.createElement("button");
    const subset = name === "All" ? clips : clips.filter(c => c.category === name);
    button.innerHTML = name + " <sup>" + subset.length + "</sup>";
    button.setAttribute("aria-pressed", String(name === "All"));
    button.addEventListener("click", () => {
      showGallery(subset);
      for (const b of filters.children) b.setAttribute("aria-pressed", String(b === button));
    });
    filters.append(button);
  }

  const syncSound = async () => {
    if (ambient && !box.open) {
      try { await audio.play(); }
      catch (e) { if (e.name !== "AbortError") { ambient = false; toast("Couldn’t play ambient music"); } }
    } else audio.pause();
    sound.setAttribute("aria-pressed", String(ambient));
    $(".txt", sound).textContent = ambient ? "Sound on" : "Sound off";
  };
  audio.volume = 0.3;
  sound.addEventListener("click", () => { ambient = !ambient; syncSound(); });

  function openClip(clip, list) {
    stopPreview();
    queue = list;
    index = queue.indexOf(clip);
    $("#now-playing").textContent = clip.title;
    $(".counter").textContent = clip.category + "  /  " + (index + 1) + " of " + list.length;
    $(".description").textContent = clip.description;
    $$(".player-foot button").forEach(b => b.hidden = list.length === 1);
    if (!box.open) box.showModal();
    syncSound();
    player.poster = path(clip.id) + ".webp";
    player.src = path(clip.id) + ".mp4";
    player.play().catch(() => {}); // Native controls remain available if autoplay is blocked.
  }
  const step = delta => openClip(queue[(index + delta + queue.length) % queue.length], queue);
  $(".prev", box).onclick = () => step(-1);
  $(".next", box).onclick = () => step(1);
  $(".close", box).onclick = () => box.close();
  $("[data-watch]").onclick = e => openClip(clips.find(c => c.id === e.currentTarget.dataset.watch), clips);
  box.addEventListener("click", e => { if (e.target === box) box.close(); });
  box.addEventListener("keydown", e => {
    if (e.target === player || queue.length < 2) return;
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });
  box.addEventListener("close", () => {
    player.pause();
    player.removeAttribute("src");
    player.load();
    syncSound();
  });
  const menu = $(".menu");
  const setMenu = open => {
    menu.setAttribute("aria-expanded", String(open));
    $("#sections").classList.toggle("open", open);
  };
  menu.onclick = () => setMenu(menu.getAttribute("aria-expanded") !== "true");
  document.addEventListener("click", e => { if (!menu.contains(e.target)) setMenu(false); });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && $("#sections").classList.contains("open")) { setMenu(false); menu.focus(); }
  });
  const links = $$("#sections a");
  const sections = links.map(a => $(a.hash));
  function highlightSection() {
    const current = sections.find(s => {
      const rect = s.getBoundingClientRect();
      return rect.top <= innerHeight * .35 && rect.bottom > innerHeight * .35;
    });
    links.forEach((link, i) => {
      if (sections[i] === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  addEventListener("scroll", highlightSection, { passive: true });
  highlightSection();

  const KW = new Set("local function return if then else elseif end for while do in and or not repeat until break".split(" "));
  const LIT = new Set(["true", "false", "nil", "self"]);
  const BUILTIN = new Set("game workspace script Vector3 Vector2 CFrame Color3 Enum Instance TweenInfo RaycastParams math table task string os setmetatable require pcall warn print tostring typeof".split(" "));
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const TOKEN = /("(?:[^"\\]|\\.)*"|--.*$|\b\d+(?:\.\d+)?\b|[A-Za-z_][A-Za-z0-9_]*|\s+|.)/g;
  const highlightLine = (line) => {
    let out = "";
    for (const m of line.matchAll(TOKEN)) {
      const t = m[0], rest = line.slice(m.index + t.length);
      let cls = "";
      if (t.startsWith("--")) cls = "c";
      else if (t[0] === '"') cls = "s";
      else if (/^\d/.test(t)) cls = "n";
      else if (KW.has(t)) cls = "k";
      else if (LIT.has(t)) cls = "b";
      else if (BUILTIN.has(t)) cls = "t";
      else if (/^[A-Za-z_]/.test(t) && /^\s*\(/.test(rest)) cls = "f";
      out += cls ? `<span class="tk-${cls}">${esc(t)}</span>` : esc(t);
    }
    return out;
  };
  const render = (src) => src.split("\n").map((l, i) => `<span class="l" data-line="${i+1}">${highlightLine(l) || " "}</span>`).join("");

  const files = window.LUAU_FILES || {};
  const ROOT = { client: ["StarterPlayer", "StarterPlayerScripts", "Client"], server: ["ServerScriptService", "Server"], shared: ["ReplicatedStorage", "Shared"] };
  const info = (p) => {
    const parts = p.split("/"), file = parts.pop(), top = parts.shift();
    const type = file.endsWith(".client.lua") ? "LocalScript" : file.endsWith(".server.lua") ? "Script" : "ModuleScript";
    const name = file.replace(/(\.client|\.server)?\.lua$/, "");
    return { file, name, type, side: top, studio: [...ROOT[top], ...parts, name] };
  };
  const lines = (p) => (files[p] || "").split("\n").length;
  const copy = (text, msg) => {
    const done = () => toast(msg);
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    else fallbackCopy(text, done);
  };
  const fallbackCopy = (text, done) => {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch {}
    ta.remove();
    if (ok) done(); else toast("Unable to copy. Select the text manually.");
  };

  $$(".proj").forEach((proj) => {
    const btns = $$(".file", proj);
    const pre = $(".code pre", proj), crumb = $(".crumb", proj), meta = $(".code .meta", proj);
    let current = btns[0].dataset.path, rendered = false;
    const paths = btns.map((b) => b.dataset.path);
    const total = paths.reduce((n, p) => n + lines(p), 0);
    $("[data-stats]", proj).textContent = `${paths.length} files · ${total.toLocaleString("en-US")} lines`;
    $("[data-act=all]", proj).textContent = `Copy all ${paths.length} files`;
    btns.forEach((b) => {
      const i = info(b.dataset.path);
      b.dataset.side = i.side;
      $(".ty", b).textContent = `${i.type} · ${lines(b.dataset.path)}`;
      b.addEventListener("click", () => show(b.dataset.path));
    });
    const show = (p) => {
      current = p; rendered = true;
      const i = info(p);
      pre.innerHTML = render(files[p] || "");
      pre.scrollTop = 0; pre.scrollLeft = 0;
      crumb.innerHTML = i.studio.map((s, k) => k === i.studio.length - 1 ? `<b>${s}</b>` : `<span>${s}</span>`).join("<i>›</i>");
      meta.textContent = `${i.type} · ${lines(p)} lines`;
      meta.dataset.side = i.side;
      btns.forEach((b) => b.setAttribute("aria-current", String(b.dataset.path === p)));
    };
    $("[data-act=copy]", proj).addEventListener("click", () => copy(files[current] || "", info(current).name + " copied"));
    $("[data-act=dl]", proj).addEventListener("click", () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([files[current] || ""], { type: "text/plain" }));
      a.download = info(current).file;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    $("[data-act=all]", proj).addEventListener("click", () => {
      const all = paths.map((p) => { const i = info(p); return `-- ${i.studio.join("/")} (${i.type})\n\n${files[p]}`; }).join("\n\n");
      copy(all, `${paths.length} files copied`);
    });
    const lazy = () => { if (!rendered) show(current); };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); lazy(); } }, { rootMargin: "600px" });
      io.observe(proj);
    } else lazy();
  });

  $$("[data-copy]").forEach((b) => b.addEventListener("click", () => {
    copy(b.dataset.copy, b.dataset.copy + " copied");
  }));

  const clock = $("[data-clock]");
  const tick = () => {
    clock.textContent = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
  };
  tick();
  setInterval(tick, 30000);

})();
