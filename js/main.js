
    // ==================== 2. 3D TILT CARDS ====================
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        if (document.body.classList.contains('low')) return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', `${((x / rect.width) * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${((y / rect.height) * 100).toFixed(1)}%`);

        const rotateY = ((x / rect.width) - 0.5) * 6;
        const rotateX = (0.5 - (y / rect.height)) * 6;
        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
      });
    });

    // ==================== 3. SCROLL REVEAL ====================
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('active');
        });
      },
      { threshold: 0.02 }
    );
    document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

    // ==================== 4. MOBILE MENU ====================
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileIcon = document.getElementById('mobile-menu-icon');

    mobileBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.toggle('hidden');
      mobileIcon.className = isHidden ? 'fa-solid fa-bars text-base' : 'fa-solid fa-xmark text-base';
    });

    document.querySelectorAll('.mobile-link').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileIcon.className = 'fa-solid fa-bars text-base';
      });
    });

    // ==================== 5. YOUTUBE VIDEO & PDF MODALS ====================
    const YOUTUBE_EMBED_URL = 'https://www.youtube.com/embed/ro7z99hpdIY?autoplay=1&rel=0&modestbranding=1';

    function openVideoModal() {
      const modal = document.getElementById('video-modal');
      const iframe = document.getElementById('intro-youtube-iframe');
      iframe.src = YOUTUBE_EMBED_URL;
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeVideoModal() {
      const modal = document.getElementById('video-modal');
      const iframe = document.getElementById('intro-youtube-iframe');
      iframe.src = '';
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function openPdfModal() {
      const modal = document.getElementById('pdf-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closePdfModal() {
      const modal = document.getElementById('pdf-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeVideoModal();
        closePdfModal();
      }
    });
  