// Web Audio ambient layer engine.
// Each ambient bed is a looping buffer routed through its own GainNode so
// volumes are independent and can be ramped smoothly. Music is handled
// separately by a plain <audio> element — the two never touch, so the
// radio can go quiet while the rain keeps falling.

export interface LayerHandle {
  id: string;
  gain: GainNode;
  source: AudioBufferSourceNode | null;
  loaded: boolean;
}

export class AmbientEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private layers = new Map<string, LayerHandle>();
  private buffers = new Map<string, AudioBuffer>();
  private enabled = true;
  private generation = 0;

  // Call from a user gesture (the entry tap) so the context is allowed to start.
  /** True once an AudioContext exists and is actually running. */
  isRunning() {
    return !!this.ctx && this.ctx.state === "running";
  }

  /** Safe to call repeatedly; resumes a suspended context. */
  init() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    // Ambient beds sit under the music, but they were previously so far under
    // that they were inaudible. 1.8 gives them enough headroom to register at
    // mid-slider without ever drowning the song.
    // Loops are now normalised to the same peak level as the music (-2 dB),
    // so the master sits at 1.0 and the sliders alone set the balance:
    // 100% = as loud as the song, 50% = clearly present underneath it.
    this.master.gain.value = 1.5;
    this.master.connect(this.ctx.destination);
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    if (!on) this.stopAll(0.4);
  }

  isEnabled() {
    return this.enabled;
  }

  private async loadBuffer(url: string): Promise<AudioBuffer | null> {
    if (!this.ctx) return null;
    if (this.buffers.has(url)) return this.buffers.get(url)!;
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      const buf = await this.ctx.decodeAudioData(arr);
      this.buffers.set(url, buf);
      return buf;
    } catch {
      return null; // missing ambient file — skip that layer, app still works
    }
  }

  // Start a single looping layer at volume 0, then fade to target.
  async startLayer(
    id: string,
    url: string,
    volume0to100: number,
    fadeSec = 4,
    gen?: number
  ) {
    if (!this.ctx || !this.master || !this.enabled) return;
    if (this.ctx.state === "suspended") await this.ctx.resume();

    const buf = await this.loadBuffer(url);
    if (!buf) return;

    // tear down any existing layer with this id
    // Tear down any existing layer with this id WITHOUT going through
    // stopLayer(), which deletes from the map and would race with the
    // set() below when an id is shared between two moods (e.g. "wind").
    const existing = this.layers.get(id);
    if (existing) {
      try {
        existing.gain.disconnect();
        existing.source?.stop();
      } catch {
        /* already stopped */
      }
      this.layers.delete(id);
    }

    if (gen !== undefined && gen !== this.generation) return;

    const gain = this.ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.master);

    const source = this.ctx.createBufferSource();
    source.buffer = buf;
    source.loop = true;
    source.connect(gain);
    source.start();

    const target = Math.max(0, Math.min(1, volume0to100 / 100));
    const now = this.ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(target, now + fadeSec);

    this.layers.set(id, { id, gain, source, loaded: true });
  }

  // Adjust a live layer's volume (slider drag). Short smoothing so it isn't zippery.
  setLayerVolume(id: string, volume0to100: number) {
    if (!this.ctx) return;
    const layer = this.layers.get(id);
    if (!layer) return;
    const target = Math.max(0, Math.min(1, volume0to100 / 100));
    const now = this.ctx.currentTime;
    layer.gain.gain.cancelScheduledValues(now);
    layer.gain.gain.linearRampToValueAtTime(target, now + 0.15);
  }

  stopLayer(id: string, fadeSec = 1) {
    if (!this.ctx) return;
    const layer = this.layers.get(id);
    if (!layer) return;
    const now = this.ctx.currentTime;
    layer.gain.gain.cancelScheduledValues(now);
    layer.gain.gain.setValueAtTime(layer.gain.gain.value, now);
    layer.gain.gain.linearRampToValueAtTime(0, now + fadeSec);
    const src = layer.source;
    window.setTimeout(() => {
      try {
        src?.stop();
      } catch {
        /* already stopped */
      }
    }, fadeSec * 1000 + 100);
    this.layers.delete(id);
  }

  /**
   * Kill every layer instantly — no fade, no scheduled stops.
   * Used on mood change so the previous place cannot bleed into the new one
   * even for a fraction of a second.
   */
  stopAllNow() {
    this.generation++; // invalidate any in-flight crossfade
    this.layers.forEach((l) => {
      try {
        l.gain.gain.cancelScheduledValues(0);
        l.gain.gain.value = 0;
        l.gain.disconnect();
        l.source?.stop();
        l.source?.disconnect();
      } catch {
        /* already stopped */
      }
    });
    this.layers.clear();
  }

  /** Start a set of beds immediately (used when the user presses play). */
  async startBeds(beds: { id: string; url: string; volume: number }[], fadeSec = 1.5) {
    const gen = ++this.generation;
    for (const b of beds) {
      if (gen !== this.generation) return;
      await this.startLayer(b.id, b.url, b.volume, fadeSec, gen);
    }
  }

  /** Fade every live layer out and clear the map so nothing lingers. */
  stopAll(fadeSec = 2) {
    Array.from(this.layers.keys()).forEach((id) => this.stopLayer(id, fadeSec));
    this.layers.clear();
  }

  // Crossfade from the current bed set to a new one.
  /**
   * Switch to a new set of beds.
   *
   * The old version faded the previous mood out over the SAME window the new
   * one faded in, so for four seconds you heard both places at once — a tea
   * stall bleeding over a beach. Now the outgoing mood is cut quickly and the
   * new one is brought in after it, so each mood is heard on its own.
   *
   * A generation token guards against races: if the user switches again while
   * buffers are still loading, the stale call bails out instead of adding a
   * layer belonging to a mood that is no longer selected.
   */
  async crossfadeTo(
    beds: { id: string; url: string; volume: number }[],
    fadeInSec = 2.5,
    fadeOutSec = 0.7
  ) {
    const gen = ++this.generation;

    // 1. take the previous mood down quickly and clear it out
    this.stopAll(fadeOutSec);

    // 2. wait for that fade to finish so the two never overlap
    await new Promise((r) => setTimeout(r, fadeOutSec * 1000 + 60));
    if (gen !== this.generation) return; // user switched again — abandon

    // 3. bring the new mood in
    for (const b of beds) {
      if (gen !== this.generation) return;
      await this.startLayer(b.id, b.url, b.volume, fadeInSec, gen);
    }
  }
}

// module-level singleton so the engine survives re-renders
let _engine: AmbientEngine | null = null;
export function getEngine(): AmbientEngine {
  if (!_engine) _engine = new AmbientEngine();
  return _engine;
}
