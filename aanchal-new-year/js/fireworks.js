(function (global) {
  const MAX_PARTICLES = 420;

  function FireworkShow(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: true });
    this.particles = [];
    this.rockets = [];
    this.confetti = [];
    this.running = false;
    this.finale = false;
    this.raf = 0;
    this.lastShot = 0;
    this.dpr = 1;
    this.width = 0;
    this.height = 0;
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this._onResize = this.resize.bind(this);
    this._tick = this.tick.bind(this);
  }

  FireworkShow.prototype.resize = function () {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = this.width + "px";
    this.canvas.style.height = this.height + "px";
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  };

  FireworkShow.prototype.start = function (finale) {
    this.finale = Boolean(finale);
    if (this.reduced) {
      this.drawStillSky();
      return;
    }
    if (!this.running) {
      this.running = true;
      this.resize();
      window.addEventListener("resize", this._onResize);
      this.raf = requestAnimationFrame(this._tick);
    }
    this.launch();
    this.launch();
    this.burst(this.width * 0.5, this.height * 0.32, 1.15);
    if (this.finale) {
      this.spawnConfetti(110);
      this.burst(this.width * 0.22, this.height * 0.28, 1);
      this.burst(this.width * 0.78, this.height * 0.26, 1);
      this.burst(this.width * 0.5, this.height * 0.2, 1.2);
    }
  };

  FireworkShow.prototype.stop = function () {
    this.running = false;
    this.finale = false;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this._onResize);
    this.particles = [];
    this.rockets = [];
    this.confetti = [];
    this.ctx.clearRect(0, 0, this.width, this.height);
  };

  FireworkShow.prototype.drawStillSky = function () {
    this.resize();
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);
    for (let i = 0; i < 40; i += 1) {
      ctx.fillStyle = "rgba(228, 197, 138," + (0.25 + Math.random() * 0.5) + ")";
      ctx.beginPath();
      ctx.arc(Math.random() * this.width, Math.random() * this.height * 0.7, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  FireworkShow.prototype.launch = function () {
    const x = this.width * (0.15 + Math.random() * 0.7);
    this.rockets.push({
      x: x,
      y: this.height + 8,
      vx: (Math.random() - 0.5) * 0.6,
      vy: -(7.2 + Math.random() * 2.4),
      targetY: this.height * (0.16 + Math.random() * 0.28),
      hue: Math.random() > 0.45 ? 42 : 350,
    });
  };

  FireworkShow.prototype.burst = function (x, y, scale) {
    const count = Math.round(56 * (scale || 1));
    const hue = Math.random() > 0.4 ? 42 : 348;
    for (let i = 0; i < count; i += 1) {
      if (this.particles.length >= MAX_PARTICLES) break;
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
      const speed = (1.4 + Math.random() * 3.6) * (scale || 1);
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.008 + Math.random() * 0.012,
        hue: hue + (Math.random() * 18 - 9),
        size: 1.4 + Math.random() * 1.8,
      });
    }
  };

  FireworkShow.prototype.spawnConfetti = function (n) {
    const colors = ["#e4c58a", "#f3e6c8", "#c97b84", "#f0d9a0", "#ffffff"];
    for (let i = 0; i < n; i += 1) {
      this.confetti.push({
        x: Math.random() * this.width,
        y: -20 - Math.random() * this.height * 0.3,
        w: 5 + Math.random() * 5,
        h: 8 + Math.random() * 8,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 1.4 + Math.random() * 2.2,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.2,
        color: colors[i % colors.length],
        life: 1,
      });
    }
  };

  FireworkShow.prototype.tick = function (now) {
    if (!this.running) return;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    const interval = this.finale ? 520 : 1400;
    if (now - this.lastShot > interval) {
      this.launch();
      this.lastShot = now;
    }

    for (let i = this.rockets.length - 1; i >= 0; i -= 1) {
      const r = this.rockets[i];
      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.035;
      ctx.fillStyle = "rgba(243, 230, 200, 0.9)";
      ctx.beginPath();
      ctx.arc(r.x, r.y, 1.8, 0, Math.PI * 2);
      ctx.fill();
      if (r.vy >= -0.4 || r.y <= r.targetY) {
        this.burst(r.x, r.y, this.finale ? 1.05 : 0.85);
        this.rockets.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.028;
      p.vx *= 0.992;
      p.life -= p.decay;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      ctx.fillStyle = "hsla(" + p.hue + ", 80%, 68%, " + p.life + ")";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = this.confetti.length - 1; i >= 0; i -= 1) {
      const c = this.confetti[i];
      c.x += c.vx + Math.sin(c.rot) * 0.4;
      c.y += c.vy;
      c.rot += c.vr;
      if (c.y > this.height + 20) {
        if (this.finale) {
          c.y = -16;
          c.x = Math.random() * this.width;
        } else {
          this.confetti.splice(i, 1);
          continue;
        }
      }
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.globalAlpha = 0.9;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }

    this.raf = requestAnimationFrame(this._tick);
  };

  global.FireworkShow = FireworkShow;
})(window);
