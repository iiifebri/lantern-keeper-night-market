// WebAudio synth tones only: no audio files, nothing loaded. Sound starts
// on the first user gesture and M toggles mute.
let audioContext = null;

export function ensureAudio() {
  if (!audioContext && typeof AudioContext !== 'undefined') {
    audioContext = new AudioContext();
  }
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
}

function tone(freq, startOffset, durationMs, type, volume) {
  if (!audioContext) return;
  const start = audioContext.currentTime + startOffset;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + durationMs / 1000);
  osc.connect(gain).connect(audioContext.destination);
  osc.start(start);
  osc.stop(start + durationMs / 1000 + 0.02);
}

export function playFindChime(muted) {
  if (muted) return;
  ensureAudio();
  tone(880, 0, 120, 'sine', 0.18);
  tone(1320, 0.09, 160, 'sine', 0.18);
}

export function playMistakeBuzz(muted) {
  if (muted) return;
  ensureAudio();
  tone(160, 0, 150, 'square', 0.08);
}

export function playHintTone(muted) {
  if (muted) return;
  ensureAudio();
  tone(660, 0, 200, 'sine', 0.14);
}

export function playCompleteArpeggio(muted) {
  if (muted) return;
  ensureAudio();
  tone(660, 0, 180, 'triangle', 0.18);
  tone(880, 0.14, 180, 'triangle', 0.18);
  tone(1320, 0.28, 320, 'triangle', 0.2);
}

export function toggleMute(app) {
  app.muted = !app.muted;
  return app.muted;
}
