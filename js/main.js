/**
 * Навигациялық мәзір, мобильді бейімделу және бөлімдер бойынша Scroll-Spy
 */
(function () {
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mainMenu = document.getElementById('mainMenu');
  const navLinks = document.querySelectorAll('.nav-link[data-section]');

  if (mobileBtn && mainMenu) {
    mobileBtn.addEventListener('click', () => {
      mainMenu.classList.toggle('open');
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        mainMenu.classList.remove('open');
      });
    });
  }

  // IntersectionObserver арқылы белсенді бөлімді анықтау
  if ('IntersectionObserver' in window) {
    const sections = Array.from(navLinks)
      .map((l) => document.getElementById(l.dataset.section))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.dataset.section === id);
            });
          }
        });
      },
      { rootMargin: '-28% 0px -60% 0px', threshold: 0.02 }
    );

    sections.forEach((sec) => observer.observe(sec));
  }
})();
