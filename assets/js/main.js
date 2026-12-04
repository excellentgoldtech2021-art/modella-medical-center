/* ==========================================================================
   Modella Medical Center (MMC) — Interactive Scripts
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  // 1. Sticky Header Shadow & Mobile Menu
  const header = document.querySelector('.site-header');
  const mobileToggle = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 12);
    }
  });

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  // 2. Full-Width 6-Image Hero Slideshow
  const heroSection = document.getElementById('heroSection');
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.slide-dot');
  const prevBtn = document.getElementById('slidePrev');
  const nextBtn = document.getElementById('slideNext');
  const captionEl = document.getElementById('heroSlideCaption');

  if (slides.length > 0) {
    let currentSlide = 0;
    let slideTimer = null;

    const showSlide = (index) => {
      currentSlide = (index + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('active', i === currentSlide));
      dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
      if (captionEl) {
        const cap = slides[currentSlide].getAttribute('data-caption');
        if (cap) captionEl.textContent = cap;
      }
    };

    const startAutoSlide = () => {
      stopAutoSlide();
      slideTimer = setInterval(() => showSlide(currentSlide + 1), 5500);
    };

    const stopAutoSlide = () => {
      if (slideTimer) clearInterval(slideTimer);
    };

    if (prevBtn) prevBtn.addEventListener('click', () => { showSlide(currentSlide - 1); startAutoSlide(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { showSlide(currentSlide + 1); startAutoSlide(); });

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        showSlide(idx);
        startAutoSlide();
      });
    });

    if (heroSection) {
      heroSection.addEventListener('mouseenter', stopAutoSlide);
      heroSection.addEventListener('mouseleave', startAutoSlide);
    }

    showSlide(0);
    startAutoSlide();
  }

  // 3. Quick Hero Appointment Form (index.html)
  const quickForm = document.getElementById('quickBookingForm');
  const quickConfirm = document.getElementById('quickBookingConfirm');

  if (quickForm && quickConfirm) {
    const quickDate = quickForm.querySelector('input[type="date"]');
    if (quickDate) {
      const todayISO = new Date().toISOString().split('T')[0];
      quickDate.min = todayISO;
      quickDate.value = todayISO;
    }

    quickForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = quickForm.querySelector('[name="fullName"]').value.trim();
      const phone = quickForm.querySelector('[name="phone"]').value.trim();
      const dept = quickForm.querySelector('[name="department"]').value;
      const date = quickForm.querySelector('[name="date"]').value;
      const ref = 'MMC-' + Math.floor(100000 + Math.random() * 900000);

      quickConfirm.innerHTML = `
        <span class="booking-ref">Ref: ${ref}</span>
        <h4>Appointment Request Received!</h4>
        <p style="font-size:0.88rem;color:#14532d;margin-bottom:10px;">
          Thank you, <strong>${name}</strong>. Your request for <strong>${dept}</strong> on <strong>${date}</strong> has been logged. Our front desk will reach out on <strong>${phone}</strong>.
        </p>
        <a href="booking.html?service=${encodeURIComponent(dept)}" class="btn btn-primary" style="padding:8px 14px;font-size:0.82rem;">Open Full Booking Calendar →</a>
      `;
      quickConfirm.classList.add('show');
      quickForm.reset();
    });
  }

  // 4. Services Page Department Filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const serviceCards = document.querySelectorAll('.service-detail-card');

  if (filterBtns.length > 0 && serviceCards.length > 0) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');

        serviceCards.forEach((card) => {
          const cat = card.getAttribute('data-category');
          if (filter === 'all' || cat === filter) {
            card.style.display = 'flex';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // 5. Interactive Booking Calendar & Consultation Form (booking.html)
  const calDaysEl = document.getElementById('calDays');
  const calMonthLabel = document.getElementById('calMonthLabel');
  const calPrevBtn = document.getElementById('calPrev');
  const calNextBtn = document.getElementById('calNext');
  const selectedDateInput = document.getElementById('selectedDateInput');
  const selectedDateDisplay = document.getElementById('selectedDateDisplay');
  const selectedTimeInput = document.getElementById('selectedTimeInput');
  const timeSlots = document.querySelectorAll('.time-slot');
  const consultTabs = document.querySelectorAll('.consult-tab');
  const consultTypeInput = document.getElementById('consultTypeInput');
  const fullBookingForm = document.getElementById('fullBookingForm');
  const fullBookingConfirm = document.getElementById('fullBookingConfirm');

  if (calDaysEl && calMonthLabel) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let viewYear = today.getFullYear();
    let viewMonth = today.getMonth();
    let chosenDate = new Date(today);

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const formatReadableDate = (d) => {
      return d.toLocaleDateString('en-NG', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    };

    const syncDateFields = (d) => {
      const formatted = formatReadableDate(d);
      if (selectedDateInput) selectedDateInput.value = formatted;
      if (selectedDateDisplay) selectedDateDisplay.textContent = formatted;
    };

    const renderCalendar = () => {
      calMonthLabel.textContent = `${monthNames[viewMonth]} ${viewYear}`;
      calDaysEl.innerHTML = '';

      const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay();
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

      for (let i = 0; i < firstDayIndex; i++) {
        const empty = document.createElement('button');
        empty.type = 'button';
        empty.className = 'cal-day empty';
        empty.disabled = true;
        calDaysEl.appendChild(empty);
      }

      for (let day = 1; day <= daysInMonth; day++) {
        const dateObj = new Date(viewYear, viewMonth, day);
        dateObj.setHours(0, 0, 0, 0);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cal-day';
        btn.textContent = day;

        if (dateObj.getTime() === today.getTime()) {
          btn.classList.add('today');
        }
        if (dateObj.getTime() === chosenDate.getTime()) {
          btn.classList.add('selected');
        }
        if (dateObj < today) {
          btn.disabled = true;
        } else {
          btn.addEventListener('click', () => {
            chosenDate = dateObj;
            syncDateFields(chosenDate);
            renderCalendar();
          });
        }
        calDaysEl.appendChild(btn);
      }
    };

    if (calPrevBtn) {
      calPrevBtn.addEventListener('click', () => {
        viewMonth--;
        if (viewMonth < 0) {
          viewMonth = 11;
          viewYear--;
        }
        renderCalendar();
      });
    }

    if (calNextBtn) {
      calNextBtn.addEventListener('click', () => {
        viewMonth++;
        if (viewMonth > 11) {
          viewMonth = 0;
          viewYear++;
        }
        renderCalendar();
      });
    }

    syncDateFields(chosenDate);
    renderCalendar();
  }

  // Time Slot Selection
  if (timeSlots.length > 0) {
    timeSlots.forEach((slot) => {
      slot.addEventListener('click', () => {
        timeSlots.forEach((s) => s.classList.remove('selected'));
        slot.classList.add('selected');
        if (selectedTimeInput) {
          selectedTimeInput.value = slot.getAttribute('data-time') || slot.textContent.trim();
        }
      });
    });
  }

  // Consultation Mode Tabs
  if (consultTabs.length > 0) {
    consultTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        consultTabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        if (consultTypeInput) {
          consultTypeInput.value = tab.getAttribute('data-mode');
        }
      });
    });
  }

  // Pre-select service from URL ?service=...
  const urlParams = new URLSearchParams(window.location.search);
  const serviceParam = urlParams.get('service');
  const serviceSelect = document.getElementById('bookingServiceSelect');
  if (serviceParam && serviceSelect) {
    for (let i = 0; i < serviceSelect.options.length; i++) {
      if (serviceSelect.options[i].value.toLowerCase() === serviceParam.toLowerCase()) {
        serviceSelect.selectedIndex = i;
        break;
      }
    }
  }

  // Full Booking & Consultation Form Submit
  if (fullBookingForm && fullBookingConfirm) {
    fullBookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(fullBookingForm);
      const patientName = formData.get('patientName');
      const phone = formData.get('patientPhone');
      const email = formData.get('patientEmail') || 'Not provided';
      const service = formData.get('service');
      const mode = formData.get('consultMode');
      const date = formData.get('appointmentDate');
      const time = formData.get('appointmentTime');
      const notes = formData.get('notes') || 'None';
      const ref = 'MMC-' + Math.floor(100000 + Math.random() * 900000);

      const mailSubject = encodeURIComponent(`Appointment Booking (${ref}) - ${patientName}`);
      const mailBody = encodeURIComponent(
        `Booking Reference: ${ref}\n` +
        `Patient Name: ${patientName}\n` +
        `Phone: ${phone}\n` +
        `Email: ${email}\n` +
        `Consultation Mode: ${mode}\n` +
        `Department/Service: ${service}\n` +
        `Preferred Date: ${date}\n` +
        `Preferred Time: ${time}\n` +
        `Symptoms / Notes: ${notes}`
      );

      fullBookingConfirm.innerHTML = `
        <span class="booking-ref">Booking Reference: ${ref}</span>
        <h4>Your ${mode} is Confirmed!</h4>
        <p style="font-size:0.92rem;color:#14532d;margin-bottom:14px;">
          Thank you, <strong>${patientName}</strong>. We have scheduled your <strong>${service}</strong> request for <strong>${date} at ${time}</strong>.
          Our patient care team at Modella Medical Center will contact you at <strong>${phone}</strong>.
        </p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <a href="mailto:Modellamedicalcenter@gmail.com?subject=${mailSubject}&body=${mailBody}" class="btn btn-primary" style="padding:9px 16px;font-size:0.85rem;">Send Copy via Email</a>
          <a href="tel:08029637857" class="btn btn-outline" style="padding:9px 16px;font-size:0.85rem;">Call Front Desk: 08029637857</a>
        </div>
      `;
      fullBookingConfirm.classList.add('show');
      fullBookingConfirm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      fullBookingForm.reset();
    });
  }

  // 6. Newsletter Subscription Feedback
  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input[type="email"]');
      const btn = newsletterForm.querySelector('button');
      if (btn && input) {
        btn.textContent = 'Subscribed ✓';
        input.value = '';
        setTimeout(() => {
          btn.textContent = 'Subscribe →';
        }, 3500);
      }
    });
  }

  // 7. Scroll Progress Bar, Back-to-Top Pill & Floating WhatsApp Button
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  document.body.appendChild(progressBar);

  const backToTop = document.createElement('button');
  backToTop.className = 'back-to-top';
  backToTop.type = 'button';
  backToTop.setAttribute('aria-label', 'Back to top');
  backToTop.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>`;
  document.body.appendChild(backToTop);

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  if (!document.querySelector('.whatsapp-float')) {
    const waLink = document.createElement('a');
    waLink.className = 'whatsapp-float';
    waLink.href = 'https://wa.me/2348029637857?text=' + encodeURIComponent('Hello Modella Medical Center, I would like to book a consultation or make an inquiry.');
    waLink.target = '_blank';
    waLink.rel = 'noopener noreferrer';
    waLink.setAttribute('aria-label', 'Chat with Modella Medical Center on WhatsApp');
    waLink.innerHTML = `
      <span class="whatsapp-tooltip">Chat on WhatsApp • 24/7</span>
      <span class="whatsapp-btn-circle">
        <svg width="28" height="28" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
          <path d="M16.004 3C8.82 3 3 8.82 3 16.004c0 2.29.6 4.525 1.74 6.494L3 29l6.68-1.71A12.94 12.94 0 0 0 16.004 29C23.185 29 29 23.185 29 16.004S23.185 3 16.004 3zm7.588 18.41c-.32.9-1.87 1.72-2.58 1.82-.66.1-1.5.14-2.42-.15-.56-.18-1.28-.42-2.2-.82-3.87-1.67-6.4-5.57-6.59-5.83-.19-.26-1.57-2.09-1.57-3.99 0-1.9.99-2.83 1.35-3.22.35-.39.77-.49 1.03-.49h.74c.24 0 .56-.09.88.67.32.77 1.1 2.68 1.19 2.88.1.19.16.42.03.68-.13.26-.19.42-.39.65-.19.23-.41.51-.58.68-.19.19-.39.4-.17.78.23.39 1.01 1.66 2.16 2.69 1.49 1.33 2.74 1.74 3.13 1.94.39.19.61.16.84-.1.23-.26.97-1.13 1.23-1.52.26-.39.52-.32.87-.19.35.13 2.26 1.06 2.65 1.26.39.19.65.29.74.45.1.16.1.94-.22 1.84z"/>
        </svg>
      </span>
    `;
    document.body.appendChild(waLink);

    setTimeout(() => {
      waLink.classList.add('peek');
      setTimeout(() => waLink.classList.remove('peek'), 3500);
    }, 1800);
  }

  const updateScrollUI = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    progressBar.style.width = pct + '%';
    backToTop.classList.toggle('show', scrollTop > 320);
  };
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // 8. Scroll-Reveal Animations Across All Pages
  const revealSelectors = [
    '.highlight-item',
    '.service-card',
    '.service-detail-card',
    '.team-card',
    '.value-card',
    '.feature-item',
    '.testimonial-card',
    '.contact-design-card',
    '.map-frame-card',
    '.map-directions-card',
    '.booking-calendar-card',
    '.booking-form-card',
    '.section-header',
    '.about-split-img',
    '.about-split-content',
    '.cta-banner',
    '.newsletter-banner',
    '.footer-brand',
    '.footer-col'
  ];

  const revealTargets = document.querySelectorAll(revealSelectors.join(','));
  if ('IntersectionObserver' in window && revealTargets.length > 0) {
    revealTargets.forEach((el) => {
      el.classList.add('reveal-item');
      const siblings = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.matches(revealSelectors.join(','))) : [];
      const idx = siblings.indexOf(el);
      if (idx > 0 && idx < 8) {
        el.style.transitionDelay = `${idx * 70}ms`;
      }
    });

    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    revealTargets.forEach((el) => revealObserver.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  // 9. Toast Notification & Copy-to-Clipboard Actions
  const toastEl = document.createElement('div');
  toastEl.className = 'mmc-toast';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');
  document.body.appendChild(toastEl);

  let toastTimer = null;
  const showToast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  };

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      const label = btn.getAttribute('data-copy-label') || 'Copied';
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(value);
        } else {
          const tmp = document.createElement('textarea');
          tmp.value = value;
          document.body.appendChild(tmp);
          tmp.select();
          document.execCommand('copy');
          tmp.remove();
        }
        showToast(`${label} copied: ${value}`);
      } catch {
        showToast(`${label}: ${value}`);
      }
    });
  });

  // 10. Pointer-Driven 3D Card Tilt (Desktop Fine Pointer Only)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const tiltTargets = document.querySelectorAll('.service-card, .service-detail-card, .team-card, .value-card, .contact-design-card, .highlight-item');
  tiltTargets.forEach((card) => {
    card.classList.add('tilt-card');
    let rafId = null;
    card.addEventListener('pointermove', (e) => {
      if (!finePointer.matches || reduceMotion.matches || e.pointerType === 'touch') return;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty('--tilt-x', `${(-y * 4).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${(x * 4).toFixed(2)}deg`);
      });
    });
    const resetTilt = () => {
      if (rafId) cancelAnimationFrame(rafId);
      card.style.removeProperty('--tilt-x');
      card.style.removeProperty('--tilt-y');
    };
    card.addEventListener('pointerleave', resetTilt);
    card.addEventListener('pointercancel', resetTilt);
  });

  // 11. Interactive Image Lightbox Preview
  const zoomableImages = document.querySelectorAll('.about-split-img img, .service-detail-img, .team-card img');
  if (zoomableImages.length > 0) {
    const lightbox = document.createElement('div');
    lightbox.className = 'mmc-lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Image preview');
    lightbox.innerHTML = `
      <button type="button" class="mmc-lightbox-close" aria-label="Close preview">&times;</button>
      <img src="" alt="" />
      <p class="mmc-lightbox-caption"></p>
    `;
    document.body.appendChild(lightbox);

    const lbImg = lightbox.querySelector('img');
    const lbCap = lightbox.querySelector('.mmc-lightbox-caption');
    const lbClose = lightbox.querySelector('.mmc-lightbox-close');

    const closeLightbox = () => lightbox.classList.remove('open');

    zoomableImages.forEach((img) => {
      img.addEventListener('click', () => {
        lbImg.src = img.src;
        lbImg.alt = img.alt || 'Modella Medical Center';
        lbCap.textContent = img.alt || 'Modella Medical Center';
        lightbox.classList.add('open');
      });
    });

    lbClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
    });
  }
});
