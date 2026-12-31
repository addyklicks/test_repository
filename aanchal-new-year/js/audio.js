(function (global) {
  function SoftScore() {
    this.ctx = null;
    this.master = null;
    this.playing = false;
    this.timer = 0;
    this.step = 0;
    this.notes = [261.63, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
  }

  SoftScore.prototype.ensure = function () {
    if (this.ctx) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.0001;
    this.master.connect(this.ctx.destination);
  };

  SoftScore.prototype.unlock = function () {
    this.ensure();
    if (this.ctx && this.ctx.state === "suspended") {
      return this.ctx.resume();
    }
    return Promise.resolve();
  };

  SoftScore.prototype.chime = function (freq, when, dur, gainValue) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    osc.type = "sine";
    osc.frequency.value = freq;
    filter.type = "lowpass";
    filter.frequency.value = 1800;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(gainValue, when + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  };

  SoftScore.prototype.pad = function () {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.chime(196.0, now, 4.8, 0.03);
    this.chime(246.94, now, 4.8, 0.022);
  };

  SoftScore.prototype.schedule = function () {
    if (!this.playing || !this.ctx) return;
    const now = this.ctx.currentTime;
    const note = this.notes[this.step % this.notes.length];
    this.chime(note, now, 1.8, 0.045);
    if (this.step % 4 === 0) this.pad();
    this.step += 1;
    this.timer = window.setTimeout(this.schedule.bind(this), 920);
  };

  SoftScore.prototype.start = function () {
    const self = this;
    return this.unlock().then(function () {
      if (!self.ctx || self.playing) return;
      self.playing = true;
      const now = self.ctx.currentTime;
      self.master.gain.cancelScheduledValues(now);
      self.master.gain.setValueAtTime(self.master.gain.value, now);
      self.master.gain.linearRampToValueAtTime(0.7, now + 0.8);
      self.schedule();
    });
  };

  SoftScore.prototype.stop = function () {
    this.playing = false;
    window.clearTimeout(this.timer);
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0.0001, now + 0.4);
  };

  SoftScore.prototype.openChime = function () {
    const self = this;
    return this.unlock().then(function () {
      if (!self.ctx) return;
      const now = self.ctx.currentTime;
      self.master.gain.setValueAtTime(0.55, now);
      self.chime(523.25, now, 1.4, 0.05);
      self.chime(659.25, now + 0.12, 1.6, 0.04);
      self.chime(783.99, now + 0.24, 1.8, 0.035);
    });
  };

  global.SoftScore = SoftScore;
})(window);
