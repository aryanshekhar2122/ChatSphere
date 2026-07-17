export const playMessageSound = () => {
  if (localStorage.getItem('soundEnabled') === 'false') return;

  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    // Play a gentle, premium dual-tone chime
    const playTone = (freq, startTime, duration) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      
      gain.gain.setValueAtTime(0.06, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    const now = audioCtx.currentTime;
    playTone(523.25, now, 0.15); // C5
    playTone(659.25, now + 0.08, 0.25); // E5
  } catch (err) {
    console.error('Audio chime failed to play:', err);
  }
};
