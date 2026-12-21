/* ==========================================================================
   ORTHOMECHSIS — Minimal Vanilla JS Interactions
   Header scroll state, mobile navigation drawer, logo scroll-to-top,
   active section highlight, scroll-reveal, and White-Label Early Partner Modal.
   Zero dependencies; works identically via file:/// and live hosting.
   ========================================================================== */

const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwaQD-iIJDSv3Nq-zfrbxKLEKb3FR2zBh8JPcYfyUYpGE1magKDyI70jrlJHMTSeLw/exec";
const ORTHOMECHSIS_WHATSAPP = "918169020525";

(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var mobileBtn = document.getElementById('mobileMenuBtn');
  var mobileDrawer = document.getElementById('mobileDrawer');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links .nav-link'));
  var trackedSections = navLinks
    .map(function (link) {
      var id = link.getAttribute('href');
      return id && id.charAt(0) === '#' ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  /* Sticky header elevation on scroll */
  function updateHeaderState() {
    if (!header) return;
    if (window.scrollY > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', updateHeaderState, { passive: true });
  updateHeaderState();

  /* Mobile drawer toggle */
  function setDrawerOpen(open) {
    if (!mobileBtn || !mobileDrawer) return;
    mobileDrawer.classList.toggle('open', open);
    mobileBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    mobileDrawer.setAttribute('aria-hidden', open ? 'false' : 'true');
  }

  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', function () {
      var isOpen = mobileDrawer.classList.contains('open');
      setDrawerOpen(!isOpen);
    });

    mobileDrawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setDrawerOpen(false);
      });
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) {
        setDrawerOpen(false);
      }
    });
  }

  /* Respect reduced motion preference */
  var prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Scroll to very top when clicking header or footer logo */
  document.querySelectorAll('.brand-link, .footer-logo-link').forEach(function (logoLink) {
    logoLink.addEventListener('click', function (e) {
      e.preventDefault();
      setDrawerOpen(false);
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      try {
        if (window.history && window.history.replaceState && window.location.protocol !== 'file:') {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      } catch (_) {}
      navLinks.forEach(function (link) {
        link.classList.remove('active');
      });
    });
  });

  /* Scroll-reveal for general elements + Service 4 Launching Soon showcase */
  var revealTargets = document.querySelectorAll('.reveal, #whiteLabelShowcase');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: '0px 0px -32px 0px'
      }
    );

    revealTargets.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* Active navigation link tracking */
  if (trackedSections.length && 'IntersectionObserver' in window) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var activeId = '#' + entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle('active', link.getAttribute('href') === activeId);
          });
        });
      },
      {
        threshold: 0.3,
        rootMargin: '-20% 0px -55% 0px'
      }
    );

    trackedSections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* ========================================================================
     White-Label Early Partner Modal Popup
     ======================================================================== */
  var openModalBtn = document.getElementById('openWaitlistModal');
  var modal = document.getElementById('waitlistModal');
  var closeModalBtn = document.getElementById('closeWaitlistModal');
  var doneCloseBtn = document.getElementById('wlDoneClose');
  var wlForm = document.getElementById('waitlistForm');
  var wlError = document.getElementById('wlFormError');
  var wlSuccess = document.getElementById('wlSuccessState');
  var wlFallbackWaLink = document.getElementById('wlFallbackWaLink');

  function clearValidation() {
    if (wlError) {
      wlError.textContent = '';
      wlError.classList.remove('is-visible');
    }
    if (wlForm) {
      wlForm.querySelectorAll('.wl-invalid').forEach(function (el) {
        el.classList.remove('wl-invalid');
      });
    }
  }

  function openModal() {
    if (!modal) return;
    setDrawerOpen(false);
    clearValidation();
    if (wlForm && wlSuccess) {
      wlForm.hidden = false;
      wlSuccess.hidden = true;
    }
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('wl-modal-open');
    var firstInput = document.getElementById('wlFullName');
    if (firstInput) {
      setTimeout(function () { firstInput.focus(); }, 60);
    }
  }

  function closeModal() {
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('wl-modal-open');
    if (wlForm) {
      wlForm.reset();
      wlForm.hidden = false;
    }
    if (wlSuccess) wlSuccess.hidden = true;
    clearValidation();
    if (openModalBtn) openModalBtn.focus();
  }

  if (openModalBtn) {
    openModalBtn.addEventListener('click', openModal);
  }
  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeModal);
  }
  if (doneCloseBtn) {
    doneCloseBtn.addEventListener('click', closeModal);
  }

  /* Backdrop click closes modal */
  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        closeModal();
      }
    });
  }

  /* Esc key closes modal or mobile drawer */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (modal && modal.classList.contains('is-open')) {
        closeModal();
      } else {
        setDrawerOpen(false);
      }
    }
  });

  /* Form validation, non-blocking Google Sheet log, synchronous WhatsApp handoff */
  if (wlForm) {
    wlForm.addEventListener('submit', function (e) {
      e.preventDefault();
      clearValidation();

      var fullNameEl = document.getElementById('wlFullName');
      var orgEl = document.getElementById('wlOrganization');
      var locEl = document.getElementById('wlLocation');
      var phoneEl = document.getElementById('wlPhone');
      var emailEl = document.getElementById('wlEmail');
      var intentEl = document.getElementById('wlIntent');

      var fullName = fullNameEl ? fullNameEl.value.trim() : '';
      var organization = orgEl ? orgEl.value.trim() : '';
      var location = locEl ? locEl.value.trim() : '';
      var phone = phoneEl ? phoneEl.value.trim() : '';
      var email = emailEl ? emailEl.value.trim() : '';
      var intentConfirmed = intentEl ? intentEl.checked : false;

      var missing = [];
      if (!fullName) { fullNameEl.classList.add('wl-invalid'); missing.push('Full Name'); }
      if (!organization) { orgEl.classList.add('wl-invalid'); missing.push('Clinic / Dental Lab / Brand Name'); }
      if (!location) { locEl.classList.add('wl-invalid'); missing.push('City & State'); }
      if (!phone) { phoneEl.classList.add('wl-invalid'); missing.push('WhatsApp / Mobile Number'); }
      var emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!email || !emailValid) { emailEl.classList.add('wl-invalid'); missing.push('a valid Email Address'); }
      if (!intentConfirmed) { missing.push('Intent to Join confirmation'); }

      if (missing.length > 0) {
        if (wlError) {
          wlError.textContent = 'Please provide: ' + missing.join(', ') + '.';
          wlError.classList.add('is-visible');
        }
        return;
      }

      var payload = {
        fullName: fullName,
        organization: organization,
        location: location,
        phone: phone,
        email: email,
        intentConfirmed: true
      };

      /* Silent Google Sheet + Email Log (non-blocking) */
      try {
        fetch(GOOGLE_SCRIPT_URL, {
          method: "POST",
          mode: "no-cors",
          keepalive: true,
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload)
        }).catch(function () {});
      } catch (_) {}

      /* Instant Pre-Filled WhatsApp Message (synchronous to avoid popup blockers) */
      var waMessage =
        "*Orthomechsis White-Label Early Partner Inquiry*\n" +
        "Name: " + fullName + "\n" +
        "Clinic/Lab: " + organization + "\n" +
        "City/State: " + location + "\n" +
        "Phone: " + phone + "\n" +
        "Email: " + email + "\n" +
        "Intent to Join: Confirmed \u2705";

      var waUrl = "https://wa.me/" + ORTHOMECHSIS_WHATSAPP + "?text=" + encodeURIComponent(waMessage);

      window.open(waUrl, "_blank", "noopener,noreferrer");

      if (wlFallbackWaLink) {
        wlFallbackWaLink.href = waUrl;
      }
      wlForm.hidden = true;
      if (wlSuccess) {
        wlSuccess.hidden = false;
      }
    });
  }
})();
