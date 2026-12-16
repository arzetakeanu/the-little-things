
(() => {
  const audio = new Audio('assets/audio/anything-you-want-arrangement.mp3');
  audio.preload = 'auto';
  audio.loop = false;
  audio.volume = 0.55;

  // Keep the old Spotify panel in the DOM because app.js still references it.
  const style = document.createElement('style');
  style.textContent = `
    #music-dock, #music-panel { display: none !important; }

    .tlt-audio-player {
      position: fixed;
      right: 18px;
      bottom: 18px;
      z-index: 40;
      display: flex;
      align-items: center;
      gap: 11px;
      width: min(310px, calc(100vw - 28px));
      padding: 11px 14px;
      color: #fff9ef;
      background: #39342f;
      border: 1px solid #66584e;
      border-radius: 8px;
      box-shadow: 0 8px 26px #30282035;
      font-family: 'DM Sans', Arial, sans-serif;
    }

    .tlt-audio-play {
      flex: 0 0 34px;
      width: 34px;
      height: 34px;
      border: 1px solid #b99a8d;
      border-radius: 50%;
      background: transparent;
      color: #fff9ef;
      cursor: pointer;
      font-size: 14px;
    }

    .tlt-audio-meta {
      min-width: 0;
      flex: 1;
      line-height: 1.35;
    }

    .tlt-audio-kicker {
      display: block;
      color: #d9b9ad;
      font-size: 8px;
      letter-spacing: .16em;
    }

    .tlt-audio-title {
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font: 14px Georgia, serif;
    }

    .tlt-audio-state {
      display: block;
      color: #c8beb4;
      font-size: 9px;
    }

    .tlt-audio-volume {
      width: 54px;
      accent-color: #d9aaa8;
      cursor: pointer;
    }

    @media(max-width:480px) {
      .tlt-audio-player {
        right: 10px;
        bottom: 10px;
        width: min(290px, calc(100vw - 20px));
      }

      .tlt-audio-volume {
        width: 42px;
      }
    }
  `;

  document.head.appendChild(style);

  const player = document.createElement('div');
  player.className = 'tlt-audio-player';

  player.innerHTML = `
    <button class="tlt-audio-play" type="button" aria-label="Play music">▶</button>

    <div class="tlt-audio-meta">
      <span class="tlt-audio-kicker">A LITTLE SOUNDTRACK</span>
      <span class="tlt-audio-title">Anything You Want</span>
      <span class="tlt-audio-state">Tap to listen</span>
    </div>

    <input
      class="tlt-audio-volume"
      type="range"
      min="0"
      max="1"
      step="0.05"
      value="0.55"
      aria-label="Volume"
    >
  `;

  document.body.appendChild(player);

  const playButton = player.querySelector('.tlt-audio-play');
  const state = player.querySelector('.tlt-audio-state');
  const volume = player.querySelector('.tlt-audio-volume');

  async function play() {
    try {
      await audio.play();

      playButton.textContent = 'Ⅱ';
      playButton.setAttribute('aria-label', 'Pause music');
      state.textContent = 'Now playing';
    } catch (error) {
      console.error('Audio playback error:', error);
      state.textContent = 'Tap ▶ to start the music';
    }
  }

  function pause() {
    audio.pause();

    playButton.textContent = '▶';
    playButton.setAttribute('aria-label', 'Play music');
    state.textContent = 'Paused';
  }

  // Start music when the envelope is opened.
  document.getElementById('begin')?.addEventListener('click', play);

  // Try again when entering the scrapbook.
  document.getElementById('enter')?.addEventListener('click', play);

  // Manual play/pause control.
  playButton.addEventListener('click', () => {
    if (audio.paused) {
      play();
    } else {
      pause();
    }
  });

  // Volume control.
  volume.addEventListener('input', () => {
    audio.volume = Number(volume.value);
  });

  // Update player when the song ends.
  audio.addEventListener('ended', () => {
    playButton.textContent = '▶';
    playButton.setAttribute('aria-label', 'Play music');
    state.textContent = 'The song has ended';
  });

  // Show loading errors.
  audio.addEventListener('error', () => {
    state.textContent = 'Audio could not be loaded';
  });
})();
