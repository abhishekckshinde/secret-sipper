// Beep and buzz when a timer ends.

export interface Alarm {
  /** Call from a tap, so phones allow sound later. */
  prepare(): void;
  ring(): void;
}

class BrowserAlarm implements Alarm {
  private audio?: AudioContext;

  prepare() {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audio ??= new Ctx();
      void this.audio.resume();
    } catch { /* no sound on this device */ }
  }

  ring() {
    try { navigator.vibrate?.([250, 120, 250]); } catch { /* no vibration */ }
    const a = this.audio;
    if (!a) return;
    for (const delay of [0, 0.28, 0.56]) {
      const at = a.currentTime + delay, osc = a.createOscillator(), gain = a.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.25, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.22);
      osc.connect(gain).connect(a.destination);
      osc.start(at);
      osc.stop(at + 0.24);
    }
  }
}

export const browserAlarm: Alarm = new BrowserAlarm();
