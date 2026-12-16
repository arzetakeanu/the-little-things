
(() => {
  const $ = id => document.getElementById(id);

  const screens = ['welcome', 'quiz', 'unlocked'];

  const questions = [
    'Eh, biasanya orang-orang manggil kamu apa, sih?',
    'Kalau di rumah, kamu anak nomor berapa nih?',
    'Satu tanggal yang nggak boleh kelewat tiap tahun, tanggal berapa hayo?'
  ];

  const hints = [
    'Yang deket-deket aja biasanya tahu panggilan ini.',
    'Coba inget urutan di keluarga, hehe.',
    'Bulan dan tanggalnya, jangan sampai ketuker ya.'
  ];

  let step = 0;
  let busy = false;

  const session = (() => {
    let v = sessionStorage.getItem('tlt-session');

    if (!v) {
      v = crypto.randomUUID
        ? crypto.randomUUID()
        : String(Date.now()) + Math.random();

      sessionStorage.setItem('tlt-session', v);
    }

    return v;
  })();

  function show(id) {
    screens.forEach(s => {
      $(s).classList.toggle('active', s === id);
    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  function paintQuestion() {
    $('q-number').textContent = String(step + 1).padStart(2, '0');

    $('progress-label').textContent =
      `A LITTLE QUESTION · 0${step + 1} / 03`;

    $('progress-fill').style.width =
      `${((step + 1) / 3) * 100}%`;

    $('question').textContent = questions[step];

    $('answer').value = '';
    $('feedback').textContent = '';
    $('feedback').className = 'feedback';

    $('answer').disabled = false;
    $('answer-submit').disabled = false;
    $('answer-submit').textContent = 'Ini jawabanku ↗';

    $('answer').focus({
      preventScroll: true
    });
  }

  $('begin').addEventListener('click', () => {
    show('quiz');
    paintQuestion();
  });

  $('answer-form').addEventListener('submit', async e => {
    e.preventDefault();

    // Prevent duplicate submissions
    if (busy) return;

    const answer = $('answer').value.trim();

    if (!answer) return;

    busy = true;

    $('answer').disabled = true;
    $('answer-submit').disabled = true;
    $('feedback').textContent = 'Sebentar ya...';
    $('feedback').className = 'feedback';

    // Tracks whether the UI is waiting for the next question
    let transitionPending = false;

    try {
      const response = await fetch('/.netlify/functions/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          session,
          step,
          answer
        })
      });

      const data = await response.json();

      if (response.status === 429) {
        const waitTime = data.retryAfter || 30;

        $('feedback').textContent =
          `Kita istirahat sebentar, ya. Coba lagi dalam ${waitTime} detik.`;

        $('answer').disabled = true;
        $('answer-submit').disabled = true;

        setTimeout(() => {
          $('answer').disabled = false;
          $('answer-submit').disabled = false;
          $('feedback').textContent = 'Oke, boleh coba lagi sekarang.';
          $('answer').focus();
        }, waitTime * 1000);

      } else if (data.ok) {

        $('feedback').textContent = 'Hehe, betul! ♡';
        $('feedback').className = 'feedback success';

        // Move to the next step only after server confirmation
        step++;

        // Keep the form locked during the transition
        transitionPending = true;

        setTimeout(() => {
          if (data.unlocked) {
            show('unlocked');
          } else {
            paintQuestion();
          }

          // Unlock interaction only after the transition finishes
          busy = false;
        }, 550);

      } else {
        $('feedback').textContent =
          data.message ||
          'Hmm, kayaknya belum tepat. Coba inget-inget lagi, deh.';

        $('feedback').className = 'feedback';

        $('answer').disabled = false;
        $('answer').focus();
        $('answer').select();
      }

    } catch (err) {
      console.error('Validation error:', err);

      $('feedback').textContent =
        'Belum bisa terhubung. Coba refresh sebentar lagi, ya.';

      $('answer').disabled = false;

    } finally {

      // Do not unlock the form while waiting for the next question
      if (!transitionPending) {
        busy = false;

        if (!$('answer').disabled) {
          $('answer-submit').disabled = false;
        }
      }
    }
  });

  $('enter').addEventListener('click', () => {
    $('book').classList.remove('hidden');

    show('unlocked');

    $('unlocked').classList.remove('active');

    document.body.classList.add('book-open');

    $('book').scrollIntoView({
      behavior: 'smooth'
    });
  });

  // Music panel
  const musicPanel = $('music-panel');

  $('music-toggle').addEventListener('click', () => {
    musicPanel.classList.toggle('open');

    musicPanel.setAttribute(
      'aria-hidden',
      String(!musicPanel.classList.contains('open'))
    );

    $('music-toggle').textContent =
      musicPanel.classList.contains('open') ? '×' : '＋';
  });

  $('music-close').addEventListener('click', () => {
    musicPanel.classList.remove('open');
    musicPanel.setAttribute('aria-hidden', 'true');
    $('music-toggle').textContent = '＋';
  });

  // Photo lightbox
  document.querySelectorAll('.photo-tile').forEach(tile => {
    tile.addEventListener('click', () => {
      $('lightbox-image').src = tile.dataset.full;
      $('lightbox').showModal();
    });
  });

  $('lightbox').addEventListener('click', e => {
    if (
      e.target === $('lightbox') ||
      e.target.classList.contains('lightbox-close')
    ) {
      $('lightbox').close();
    }
  });

  // Little reminder notes
  const notes = {
    capek: [
      'Kalau lagi capek...',
      'Istirahat dulu, Bina. Nggak semua hal harus selesai hari ini. Kamu boleh pelan-pelan, boleh ambil jeda, dan boleh menikmati waktu untuk diri sendiri.'
    ],

    ragu: [
      'Kalau lagi ragu sama diri sendiri...',
      'Jangan lupa kalau kamu punya banyak hal baik dalam dirimu. Kamu sudah sampai sejauh ini, dan itu bukan hal kecil. Be kind to yourself, ya.'
    ],

    senyum: [
      'Kalau butuh sedikit senyum...',
      'Ingat, masih banyak sushi, photobooth, konser MALIQ, konser Reality Club, dan hal-hal random yang bisa ditunggu. Semoga hari ini ada satu hal kecil yang bikin kamu senyum.'
    ]
  };

  document.querySelectorAll('.open-note').forEach(btn => {
    btn.addEventListener('click', () => {
      const n = notes[btn.dataset.note];

      $('note-title').textContent = n[0];
      $('note-text').textContent = n[1];

      $('note-dialog').showModal();
    });
  });

  $('note-dialog').addEventListener('click', e => {
    if (
      e.target === $('note-dialog') ||
      e.target.classList.contains('lightbox-close')
    ) {
      $('note-dialog').close();
    }
  });

  // Birthday wish interaction
  $('wish-button').addEventListener('click', () => {
    $('flame').style.opacity = '0';

    $('wish-message').textContent =
      'Semoga satu per satu wish kamu jadi nyata. ♡';

    $('wish-button').textContent = 'Wish sent! ♡';
    $('wish-button').disabled = true;
  });

})();
