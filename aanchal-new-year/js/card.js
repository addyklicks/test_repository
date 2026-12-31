(function () {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sky = new FireworkShow(document.getElementById("sky"));
  const score = new SoftScore();

  const els = {
    intro: document.getElementById("scene-intro"),
    countdown: document.getElementById("scene-countdown"),
    story: document.getElementById("scene-story"),
    calm: document.getElementById("scene-calm"),
    year: document.getElementById("scene-year"),
    photo: document.getElementById("scene-photo"),
    vow: document.getElementById("scene-vow"),
    finale: document.getElementById("scene-finale"),
    openCard: document.getElementById("openCard"),
    musicToggle: document.getElementById("musicToggle"),
    musicLabel: document.getElementById("musicLabel"),
    continueHint: document.getElementById("continueHint"),
    replayBtn: document.getElementById("replayBtn"),
    sparkles: document.getElementById("sparkles"),
    timeline: document.getElementById("timeline"),
  };

  const state = {
    scene: "intro",
    beat: 0,
    busy: false,
    musicOn: false,
  };

  function $(id) {
    return document.getElementById(id);
  }

  function fillCopy() {
    $("introEyebrow").textContent = CARD.intro.eyebrow;
    $("envelopeTo").textContent = CARD.intro.envelopeTo;
    $("introHint").textContent = CARD.intro.tapHint;
    $("countKicker").textContent = CARD.countdown.kicker;
    $("yearFrom").textContent = String(CARD.yearFrom);
    $("yearTo").textContent = String(CARD.yearTo);
    $("sinceLabel").textContent = CARD.countdown.sinceLabel;
    $("yearsLine").textContent = CARD.countdown.yearsLine;
    $("storyKicker").textContent = CARD.story.kicker;
    $("calmKicker").textContent = CARD.calm.kicker;
    $("calmTitle").textContent = CARD.calm.title;
    $("calmBody").textContent = CARD.calm.body;
    $("yearKicker").textContent = CARD.yearAhead.kicker;
    $("yearTitle").textContent = CARD.yearAhead.title;
    $("yearBody").textContent = CARD.yearAhead.body;
    $("usPhotoWebp").srcset = CARD.photo.webp;
    $("usPhoto").src = CARD.photo.src;
    $("usPhoto").alt = CARD.photo.alt;
    $("photoCaption").textContent = CARD.photo.caption;
    $("vowKicker").textContent = CARD.vow.kicker;
    $("vowTitle").textContent = CARD.vow.title;
    $("vowBody").textContent = CARD.vow.body;
    $("finaleTitle").textContent = CARD.finale.title;
    $("finaleSub").textContent = CARD.finale.subtitle;
    $("finaleSign").textContent = CARD.finale.signoff;
    els.replayBtn.textContent = CARD.finale.replay;
    els.musicLabel.textContent = CARD.music.offLabel;
    els.continueHint.textContent = CARD.continueHint;
    $("daysLine").textContent = daysCopy();
    buildTimeline();
  }

  function daysCopy() {
    const start = new Date(CARD.togetherSinceDate + "T00:00:00");
    const now = new Date();
    const days = Math.max(0, Math.floor((now - start) / 86400000));
    return CARD.countdown.daysPrefix + " · " + days.toLocaleString("en-IN") + " days";
  }

  function buildTimeline() {
    els.timeline.innerHTML = "";
    CARD.story.beats.forEach(function (beat) {
      const li = document.createElement("li");
      li.textContent = beat.year;
      els.timeline.appendChild(li);
    });
  }

  function showScene(section) {
    [
      els.intro,
      els.countdown,
      els.story,
      els.calm,
      els.year,
      els.photo,
      els.vow,
      els.finale,
    ].forEach(function (node) {
      const active = node === section;
      node.hidden = !active;
      node.classList.toggle("is-active", active);
    });
  }

  function setHint(visible) {
    els.continueHint.hidden = !visible;
  }

  function animateIn(section) {
    if (reduced || typeof gsap === "undefined") {
      section.style.opacity = 1;
      return;
    }
    gsap.fromTo(
      section,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" }
    );
  }

  function spawnAmbient() {
    if (reduced) return;
    els.sparkles.innerHTML = "";
    for (let i = 0; i < 18; i += 1) {
      const spark = document.createElement("span");
      spark.className = "sparkle";
      spark.style.left = Math.random() * 100 + "%";
      spark.style.top = Math.random() * 100 + "%";
      els.sparkles.appendChild(spark);
      if (typeof gsap !== "undefined") {
        gsap.to(spark, {
          y: -30 - Math.random() * 50,
          opacity: 0.15 + Math.random() * 0.7,
          duration: 2.4 + Math.random() * 2.4,
          repeat: -1,
          yoyo: true,
          delay: Math.random() * 2,
          ease: "sine.inOut",
        });
      }
    }
    for (let i = 0; i < 8; i += 1) {
      const heart = document.createElement("span");
      heart.className = "heart";
      heart.textContent = "♥";
      heart.style.left = 8 + Math.random() * 84 + "%";
      heart.style.bottom = "-20px";
      els.sparkles.appendChild(heart);
      if (typeof gsap !== "undefined") {
        gsap.fromTo(
          heart,
          { y: 0, opacity: 0 },
          {
            y: -(window.innerHeight + 40),
            opacity: 0.7,
            duration: 9 + Math.random() * 6,
            repeat: -1,
            delay: Math.random() * 6,
            ease: "none",
          }
        );
      }
    }
  }

  function renderBeat() {
    const beat = CARD.story.beats[state.beat];
    $("beatYear").textContent = beat.year;
    $("beatTitle").textContent = beat.title;
    $("beatText").textContent = beat.text;
    Array.prototype.forEach.call(els.timeline.children, function (li, index) {
      li.classList.toggle("is-current", index === state.beat);
      li.classList.toggle("is-done", index < state.beat);
    });
    animateIn($("beatCard"));
  }

  function openLetter() {
    if (state.busy || state.scene !== "intro") return;
    state.busy = true;
    score.openChime();
    const flap = document.querySelector(".envelope-flap");
    const seal = document.querySelector(".wax-seal");
    const peek = document.querySelector(".letter-peek");

    const afterOpen = function () {
      goCountdown();
    };

    if (reduced || typeof gsap === "undefined") {
      afterOpen();
      return;
    }

    gsap
      .timeline({ onComplete: afterOpen })
      .to(seal, { scale: 0.2, opacity: 0, duration: 0.28, ease: "power2.in" })
      .to(flap, { rotateX: -168, duration: 0.7, ease: "power2.inOut" }, "-=0.05")
      .to(peek, { y: -36, duration: 0.55, ease: "power2.out" }, "-=0.35")
      .to(els.intro, { opacity: 0, duration: 0.35 }, "+=0.25");
  }

  function goCountdown() {
    state.scene = "countdown";
    state.busy = true;
    showScene(els.countdown);
    setHint(false);
    sky.start(false);

    const from = $("yearFrom");
    const to = $("yearTo");
    from.style.opacity = 1;
    from.style.transform = "none";
    to.style.opacity = 0;

    if (reduced || typeof gsap === "undefined") {
      from.style.opacity = 0;
      to.style.opacity = 1;
      to.style.transform = "none";
      state.busy = false;
      setHint(true);
      return;
    }

    gsap.set(els.countdown, { opacity: 1, y: 0 });
    gsap
      .timeline({
        onComplete: function () {
          state.busy = false;
          setHint(true);
        },
      })
      .from(".countdown .eyebrow", { opacity: 0, y: 10, duration: 0.4 })
      .fromTo(from, { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.55 })
      .to(from, { opacity: 0, y: -24, duration: 0.45, delay: 0.7 })
      .fromTo(
        to,
        { opacity: 0, y: 24, scale: 0.9 },
        { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "power3.out" }
      )
      .from(".since, .years-line, .days-line", {
        opacity: 0,
        y: 12,
        duration: 0.45,
        stagger: 0.12,
      });
  }

  function goStory() {
    state.scene = "story";
    state.beat = 0;
    showScene(els.story);
    renderBeat();
    animateIn(els.story);
    setHint(true);
  }

  function goCalm() {
    state.scene = "calm";
    showScene(els.calm);
    animateIn(els.calm);
    setHint(true);
  }

  function goYear() {
    state.scene = "year";
    showScene(els.year);
    animateIn(els.year);
    setHint(true);
  }

  function goPhoto() {
    state.scene = "photo";
    showScene(els.photo);
    setHint(true);
    const polaroid = $("polaroid");
    if (reduced || typeof gsap === "undefined") {
      polaroid.style.opacity = 1;
      return;
    }
    gsap.fromTo(
      polaroid,
      { opacity: 0, y: 40, rotate: -8, scale: 0.92 },
      { opacity: 1, y: 0, rotate: -2.2, scale: 1, duration: 0.9, ease: "power3.out" }
    );
    gsap.fromTo(
      ".polaroid-glow",
      { opacity: 0.2, scale: 0.8 },
      { opacity: 1, scale: 1.05, duration: 1.4, ease: "sine.out" }
    );
  }

  function goVow() {
    state.scene = "vow";
    showScene(els.vow);
    animateIn(els.vow);
    setHint(true);
  }

  function goFinale() {
    state.scene = "finale";
    showScene(els.finale);
    setHint(false);
    sky.start(true);
    animateIn(els.finale);
    if (!reduced && typeof gsap !== "undefined") {
      gsap.from(".finale-title", { opacity: 0, scale: 0.92, duration: 0.8, delay: 0.1 });
    }
  }

  function advance() {
    if (state.busy) return;
    if (state.scene === "intro") {
      openLetter();
      return;
    }
    if (state.scene === "countdown") {
      goStory();
      return;
    }
    if (state.scene === "story") {
      if (state.beat < CARD.story.beats.length - 1) {
        state.beat += 1;
        renderBeat();
        return;
      }
      goCalm();
      return;
    }
    if (state.scene === "calm") {
      goYear();
      return;
    }
    if (state.scene === "year") {
      goPhoto();
      return;
    }
    if (state.scene === "photo") {
      goVow();
      return;
    }
    if (state.scene === "vow") {
      goFinale();
    }
  }

  function replay() {
    sky.stop();
    state.scene = "intro";
    state.beat = 0;
    state.busy = false;
    showScene(els.intro);
    setHint(false);
    els.intro.style.opacity = 1;
    const flap = document.querySelector(".envelope-flap");
    const seal = document.querySelector(".wax-seal");
    const peek = document.querySelector(".letter-peek");
    if (typeof gsap !== "undefined") {
      gsap.set(flap, { rotateX: 0 });
      gsap.set(seal, { scale: 1, opacity: 1 });
      gsap.set(peek, { y: 0 });
    }
  }

  function toggleMusic(event) {
    event.stopPropagation();
    if (state.musicOn) {
      score.stop();
      state.musicOn = false;
      els.musicToggle.setAttribute("aria-pressed", "false");
      els.musicLabel.textContent = CARD.music.offLabel;
      return;
    }
    score.start().then(function () {
      state.musicOn = true;
      els.musicToggle.setAttribute("aria-pressed", "true");
      els.musicLabel.textContent = CARD.music.onLabel;
    });
  }

  fillCopy();
  spawnAmbient();
  sky.resize();
  sky.drawStillSky();

  els.openCard.addEventListener("click", function (event) {
    event.stopPropagation();
    openLetter();
  });
  els.replayBtn.addEventListener("click", function (event) {
    event.stopPropagation();
    replay();
  });
  els.musicToggle.addEventListener("click", toggleMusic);

  document.addEventListener("click", function () {
    if (state.scene === "finale") return;
    advance();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (state.scene === "finale") return;
      advance();
    }
  });
})();
