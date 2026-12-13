/* ==========================================================================
   NAGDEV PRODUCTS — SHARED SITE JAVASCRIPT
   Handles: Header scroll, mobile drawer, fade-up animations, toast
   ========================================================================== */

(function () {
  'use strict';

  // ── Header scroll behaviour & reading progress bar ────────────────────────
  const header = document.getElementById('site-header');
  if (header) {
    const topBar = document.querySelector('.top-bar');
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const topBarH = (topBar && topBar.offsetHeight) ? topBar.offsetHeight : 35;
          header.classList.toggle('scrolled', window.scrollY > topBarH);
          const docH = document.documentElement.scrollHeight - window.innerHeight;
          const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
          header.style.setProperty('--scroll-pct', pct.toFixed(2) + '%');
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ── Homepage Application & Formulation Matrix Filter ─────────────────────
  const matrixTabs = document.querySelectorAll('.matrix-tab-btn[data-matrix-sector]');
  const matrixCards = document.querySelectorAll('.matrix-grade-row[data-sectors]');
  if (matrixTabs.length && matrixCards.length) {
    matrixTabs.forEach(btn => {
      btn.addEventListener('click', () => {
        const sector = btn.getAttribute('data-matrix-sector');
        matrixTabs.forEach(t => {
          const isActive = t === btn;
          t.classList.toggle('active', isActive);
          t.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
        matrixCards.forEach(row => {
          const sectors = (row.getAttribute('data-sectors') || '').split(',');
          const match = sector === 'all' || sectors.includes(sector);
          row.style.display = match ? '' : 'none';
        });
      });
    });
  }

  // ── Template Hydration for Mega-Menu & Mobile Navigation (Performance) ──
  function hydrateMobileProducts() {
    const container = document.getElementById('mobile-products-body');
    const tpl = document.getElementById('mobile-products-template');
    if (container && tpl) {
      container.appendChild(tpl.content.cloneNode(true));
      tpl.remove();
    }
  }

  function hydrateDesktopMega() {
    const container = document.getElementById('desktop-mega-container');
    const tpl = document.getElementById('desktop-mega-template');
    if (container && tpl) {
      container.appendChild(tpl.content.cloneNode(true));
      tpl.remove();
    }
  }

  // ── Mobile drawer ────────────────────────────────────────────────────────
  const mobileToggle   = document.getElementById('mobile-toggle');
  const mobileDrawer   = document.getElementById('mobile-drawer');
  const mobileBackdrop = document.getElementById('mobile-backdrop');
  const mobileClose    = document.getElementById('mobile-drawer-close');

  function openDrawer() {
    hydrateMobileProducts();
    if (!mobileDrawer) return;
    mobileDrawer.classList.add('open');
    mobileBackdrop.classList.add('open');
    document.body.classList.add('drawer-open');
    document.body.style.overflow = 'hidden';
    if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'true');
  }
  function closeDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove('open');
    mobileBackdrop.classList.remove('open');
    document.body.classList.remove('drawer-open');
    document.body.style.overflow = '';
    if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'false');
  }

  if (mobileToggle) {
    mobileToggle.addEventListener('click', openDrawer);
    mobileToggle.addEventListener('pointerenter', hydrateMobileProducts, { once: true });
    mobileToggle.addEventListener('touchstart', hydrateMobileProducts, { once: true, passive: true });
  }
  if (mobileClose)    mobileClose.addEventListener('click', closeDrawer);
  if (mobileBackdrop) mobileBackdrop.addEventListener('click', closeDrawer);

  const mobileAccordion = document.querySelector('.mobile-products-accordion');
  if (mobileAccordion) {
    mobileAccordion.addEventListener('toggle', hydrateMobileProducts, { once: true });
    mobileAccordion.addEventListener('click', hydrateMobileProducts, { once: true });
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeDrawer();
  });

  // ── Active nav link ──────────────────────────────────────────────────────
  const rawPath = window.location.pathname.replace(/\/$/, '').split('/').pop() || '';
  const currentPath = (rawPath === '' || rawPath === 'index.html') ? '' : rawPath.replace(/\.html$/, '');
  const currentHash = window.location.hash;
  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
    const rawHref = link.getAttribute('href') || '';
    const hrefClean = (rawHref.split('#')[0].replace(/\/$/, '').split('/').pop() || '').replace(/\.html$/, '');
    const hrefHash = rawHref.includes('#') ? '#' + rawHref.split('#')[1] : '';

    if (hrefHash) {
      if (currentHash && hrefHash === currentHash) {
        link.classList.add('active');
      }
    } else if (hrefClean === currentPath || (currentPath === '' && (rawHref === '/' || hrefClean === ''))) {
      link.classList.add('active');
    }
  });

  // ── Mega-Menu: Navigation, Hover, Keyboard & Touch Support (Phase 11) ────
  const dropdownItem = document.querySelector('.nav-item-has-dropdown');
  if (dropdownItem) {
    const dropdownToggle = dropdownItem.querySelector('.nav-link-dropdown');
    const megaMenu = dropdownItem.querySelector('.mega-menu');
    let closeTimer = null;

    function openMenu() {
      hydrateDesktopMega();
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      dropdownItem.classList.add('is-open');
      dropdownItem.classList.add('touch-open');
      if (dropdownToggle) dropdownToggle.setAttribute('aria-expanded', 'true');
    }

    function closeMenu(immediate = false) {
      if (immediate) {
        if (closeTimer) {
          clearTimeout(closeTimer);
          closeTimer = null;
        }
        dropdownItem.classList.remove('is-open');
        dropdownItem.classList.remove('touch-open');
        if (dropdownToggle) dropdownToggle.setAttribute('aria-expanded', 'false');
      } else {
        if (closeTimer) clearTimeout(closeTimer);
        closeTimer = setTimeout(() => {
          dropdownItem.classList.remove('is-open');
          dropdownItem.classList.remove('touch-open');
          if (dropdownToggle) dropdownToggle.setAttribute('aria-expanded', 'false');
          closeTimer = null;
        }, 300);
      }
    }

    // HOVER (fine pointer): opens the mega-menu; stays open while pointer is on trigger or panel, closes 300ms after leaving
    dropdownItem.addEventListener('mouseenter', () => {
      hydrateDesktopMega();
      if (window.matchMedia('(pointer: fine)').matches) {
        openMenu();
      }
    });

    dropdownItem.addEventListener('mouseleave', () => {
      if (window.matchMedia('(pointer: fine)').matches) {
        closeMenu(false); // 300ms delay
      }
    });

    if (dropdownToggle) {
      dropdownToggle.addEventListener('focus', hydrateDesktopMega, { once: true });
      dropdownToggle.addEventListener('pointerenter', hydrateDesktopMega, { once: true });

      // CLICK on "Products":
      // Fine pointer (mouse) -> navigates to /products directly (default anchor navigation)
      // Touch (coarse pointer): the FIRST tap opens the menu; a tap outside closes it.
      dropdownToggle.addEventListener('click', (e) => {
        const isCoarse = window.matchMedia('(pointer: coarse)').matches;
        const isOpen = dropdownItem.classList.contains('is-open');
        if (isCoarse) {
          if (!isOpen) {
            e.preventDefault();
            openMenu();
          }
          // If already open on touch, clicking again navigates to /products
        }
        // Fine pointer: default action (navigates to /products) proceeds!
      });

      // KEYBOARD:
      // Enter on "Products" navigates to /products (default anchor navigation)
      // ArrowDown / Space opens the menu and focuses the first link; Esc closes it
      dropdownToggle.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          // Navigates to /products (default action)
        } else if (e.key === 'ArrowDown' || e.key === ' ') {
          e.preventDefault();
          openMenu();
          const firstLink = megaMenu ? megaMenu.querySelector('a') : null;
          if (firstLink) firstLink.focus();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          closeMenu(true);
        }
      });
    }

    // Touch / click outside closes menu
    document.addEventListener('click', (e) => {
      if (!dropdownItem.contains(e.target)) {
        closeMenu(true);
      }
    });
    document.addEventListener('touchstart', (e) => {
      if (!dropdownItem.contains(e.target)) {
        closeMenu(true);
      }
    }, { passive: true });

    // Escape closes menu anywhere
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && dropdownItem.classList.contains('is-open')) {
        closeMenu(true);
        if (dropdownToggle) dropdownToggle.focus();
      }
    });

    // Clicking any link inside mega menu closes immediately
    if (megaMenu) {
      megaMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          closeMenu(true);
        });
      });
    }

    // Column arrow-key navigation inside megaMenu
    dropdownItem.addEventListener('keydown', (e) => {
      if (megaMenu && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        const target = e.target;
        if (target && target.tagName === 'A' && megaMenu.contains(target)) {
          const cols = Array.from(megaMenu.querySelectorAll('.mega-col'));
          const currentCol = target.closest('.mega-col');
          if (currentCol) {
            const colIndex = cols.indexOf(currentCol);
            const colLinks = Array.from(currentCol.querySelectorAll('a'));
            const linkIndex = colLinks.indexOf(target);

            if (e.key === 'ArrowDown') {
              if (linkIndex >= 0 && linkIndex < colLinks.length - 1) {
                e.preventDefault();
                colLinks[linkIndex + 1].focus();
              } else if (linkIndex === colLinks.length - 1) {
                const footerFirst = megaMenu.querySelector('.mega-menu-bottom a');
                if (footerFirst) {
                  e.preventDefault();
                  footerFirst.focus();
                }
              }
            } else if (e.key === 'ArrowUp') {
              if (linkIndex > 0) {
                e.preventDefault();
                colLinks[linkIndex - 1].focus();
              } else if (linkIndex === 0) {
                e.preventDefault();
                const topLink = megaMenu.querySelector('.mega-top-link');
                if (topLink && target !== topLink) {
                  topLink.focus();
                } else if (dropdownToggle) {
                  dropdownToggle.focus();
                }
              }
            } else if (e.key === 'ArrowRight' && colIndex < cols.length - 1) {
              e.preventDefault();
              const nextColLinks = Array.from(cols[colIndex + 1].querySelectorAll('a'));
              const targetIdx = Math.min(linkIndex, nextColLinks.length - 1);
              if (targetIdx >= 0 && nextColLinks[targetIdx]) {
                nextColLinks[targetIdx].focus();
              }
            } else if (e.key === 'ArrowLeft' && colIndex > 0) {
              e.preventDefault();
              const prevColLinks = Array.from(cols[colIndex - 1].querySelectorAll('a'));
              const targetIdx = Math.min(linkIndex, prevColLinks.length - 1);
              if (targetIdx >= 0 && prevColLinks[targetIdx]) {
                prevColLinks[targetIdx].focus();
              }
            }
          } else if (target.closest('.mega-menu-bottom')) {
            const footerLinks = Array.from(megaMenu.querySelectorAll('.mega-menu-bottom a'));
            const fIndex = footerLinks.indexOf(target);
            if (e.key === 'ArrowRight' && fIndex < footerLinks.length - 1) {
              e.preventDefault();
              footerLinks[fIndex + 1].focus();
            } else if (e.key === 'ArrowLeft' && fIndex > 0) {
              e.preventDefault();
              footerLinks[fIndex - 1].focus();
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              const lastColLinks = Array.from(cols[0].querySelectorAll('a'));
              if (lastColLinks.length) lastColLinks[lastColLinks.length - 1].focus();
            }
          } else if (target.classList.contains('mega-top-link')) {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              const firstColLink = megaMenu.querySelector('.mega-col a');
              if (firstColLink) firstColLink.focus();
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              if (dropdownToggle) dropdownToggle.focus();
            }
          }
        }
      }
    });
  }

  // ── Scroll fade-up animations ────────────────────────────────────────────
  const fadeEls = document.querySelectorAll('.fade-up');
  if (fadeEls.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px 140px 0px' });
    fadeEls.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 140) {
        el.classList.add('visible');
      } else {
        observer.observe(el);
      }
    });
  } else {
    fadeEls.forEach(el => el.classList.add('visible'));
  }

  // ── Toast system ─────────────────────────────────────────────────────────
  window.showToast = function (msg, type) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  };

  // ── Enquiry form (contact page) ──────────────────────────────────────────
  const enquiryForm = document.getElementById('enquiry-form');
  const alertContainer = document.getElementById('enquiry-alert-container');

  // Set initial form timestamp for spam protection
  const formTsInput = document.getElementById('form-timestamp');
  if (formTsInput) formTsInput.value = Date.now().toString();

  function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  function renderEnquirySuccess(refNum, product, company, name, email) {
    if (!alertContainer) return;
    const safeRef = escapeHtml(refNum);
    const safeProd = escapeHtml(product || 'General Commercial Product');
    const safeCo = escapeHtml(company || '');
    const safeName = escapeHtml(name || '');
    const safeEmail = escapeHtml(email || 'your email');

    const waText = encodeURIComponent(
      `Hello Nagdev Products Sales Desk, I have submitted an official enquiry (Ref: ${refNum}) for ${product}${company ? ' on behalf of ' + company : ''}. Please confirm receipt and share quotation.`
    );
    const waUrl = `https://wa.me/916352098306?text=${waText}`;

    alertContainer.style.display = 'block';
    alertContainer.innerHTML = `
      <div style="background:#f4f6f2;border:2px solid var(--forest);border-radius:10px;padding:2rem;margin-bottom:2rem;box-shadow:0 4px 16px rgba(11,61,30,0.08);">
        <div style="display:flex;align-items:flex-start;gap:1rem;margin-bottom:1.5rem;">
          <div style="width:48px;height:48px;border-radius:50%;background:var(--forest);color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="24" height="24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <div>
            <div style="font-size:0.75rem;font-weight:700;color:var(--gold-text, #6B5628);text-transform:uppercase;letter-spacing:0.08em;margin-bottom:0.25rem;">Enquiry Successfully Received</div>
            <h3 style="font-family:var(--font-display);font-size:1.6rem;color:var(--forest);margin:0 0 0.25rem 0;">Thank You, ${safeName || 'Valued Buyer'}</h3>
            <p style="margin:0;color:var(--text-muted);font-size:0.9rem;">Your commercial inquiry has been logged in our enterprise dispatch system.</p>
          </div>
        </div>

        <div style="background:#fff;border:1px solid var(--border-light);border-radius:8px;padding:1.25rem;margin-bottom:1.5rem;">
          <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:1rem;font-size:0.875rem;">
            <div>
              <span style="color:var(--text-muted);display:block;font-size:0.75rem;text-transform:uppercase;letter-spacing:0.05em;">Reference Number</span>
              <strong style="color:var(--forest);font-family:monospace;font-size:1.05rem;">${safeRef}</strong>
            </div>
            <div>
              <span style="color:var(--text-muted);display:block;font-size:0.75rem;text-transform:uppercase;letter-spacing:0.05em;">Product Required</span>
              <strong>${safeProd}</strong>
            </div>
            <div>
              <span style="color:var(--text-muted);display:block;font-size:0.75rem;text-transform:uppercase;letter-spacing:0.05em;">Registered Email</span>
              <span>${safeEmail}</span>
            </div>
            <div>
              <span style="color:var(--text-muted);display:block;font-size:0.75rem;text-transform:uppercase;letter-spacing:0.05em;">Commercial Desk SLA</span>
              <strong style="color:#27ae60;">We usually respond within 1–2 working days.</strong>
            </div>
          </div>
        </div>

        <div style="display:flex;gap:0.75rem;flex-wrap:wrap;align-items:center;">
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" style="background:#25D366;border-color:#25D366;color:#fff;">
            Confirm on WhatsApp &rarr;
          </a>
          <button type="button" id="btn-reset-enquiry" class="btn btn-outline btn-sm" style="color:var(--forest);">
            Submit Another Inquiry
          </button>
        </div>
      </div>
    `;

    document.getElementById('btn-reset-enquiry')?.addEventListener('click', function () {
      alertContainer.style.display = 'none';
      if (enquiryForm) {
        enquiryForm.style.display = 'block';
        enquiryForm.reset();
        const tsInput = document.getElementById('form-timestamp');
        if (tsInput) tsInput.value = Date.now().toString();
      }
    });

    alertContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function showEnquiryError(name, company, product, message) {
    const errContainer = document.getElementById('enquiry-error-container');
    if (errContainer) {
      const summary = `Hello Nagdev Products Sales Desk, my website enquiry could not be sent online. Here are my details:\nName: ${name || ''}\nCompany: ${company || ''}\nProduct: ${product || ''}\nMessage: ${message || 'Quotation request'}`;
      const waBtn = errContainer.querySelector('#error-whatsapp-btn');
      if (waBtn) {
        waBtn.href = `https://wa.me/916352098306?text=${encodeURIComponent(summary)}`;
      }
      errContainer.style.display = 'block';
      errContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    window.showToast('Sorry, your enquiry could not be sent. Please WhatsApp us at +91 63520 98306 or email nagdevproducts@gmail.com.');
  }

  if (enquiryForm) {
    enquiryForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      const errContainer = document.getElementById('enquiry-error-container');
      if (errContainer) errContainer.style.display = 'none';

      // Basic validation
      const requiredFields = this.querySelectorAll('[required]');
      let valid = true;
      requiredFields.forEach(field => {
        field.style.borderColor = '';
        if (!field.value.trim()) {
          field.style.borderColor = '#c0392b';
          valid = false;
        }
      });

      const emailInput = this.querySelector('input[name="email"]');
      if (emailInput && emailInput.value.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailInput.value.trim())) {
          emailInput.style.borderColor = '#c0392b';
          valid = false;
          window.showToast('Please provide a valid email address.');
          return;
        }
      }

      if (!valid) {
        window.showToast('Please fill in all required fields marked with *');
        return;
      }

      const btn = this.querySelector('[type="submit"]');
      const originalBtnText = btn.innerHTML;
      btn.innerHTML = `<span style="display:inline-block;width:14px;height:14px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;animation:spin 0.6s linear infinite;margin-right:6px;vertical-align:middle;"></span> Sending enquiry…`;
      btn.disabled = true;

      const nameVal = (this.querySelector('input[name="name"]')?.value || '').trim();
      const companyVal = (this.querySelector('input[name="company"]')?.value || '').trim();
      const emailVal = (this.querySelector('input[name="email"]')?.value || '').trim();
      const phoneVal = (this.querySelector('input[name="phone"]')?.value || '').trim();
      const countryVal = (this.querySelector('input[name="country"]')?.value || '').trim();
      const enquiryTypeVal = (this.querySelector('select[name="enquiry_type"]')?.value || '').trim();
      
      // Multi-product table aggregation
      const tableRows = this.querySelectorAll('.enquiry-product-row');
      let productVal = '';
      let quantityVal = '';
      let sampleList = [];

      if (tableRows && tableRows.length > 0) {
        const prodParts = [];
        const qtyParts = [];
        tableRows.forEach(r => {
          const pSelect = r.querySelector('.enquiry-product-select');
          const qInput = r.querySelector('.enquiry-qty-input');
          const uSelect = r.querySelector('.enquiry-uom-select');
          if (pSelect && pSelect.value) {
            const pText = pSelect.options[pSelect.selectedIndex]?.text || pSelect.value;
            const cleanName = pText.split('—')[1]?.trim() || pText.split('(')[0]?.trim() || pSelect.value;
            const qVal = (qInput?.value || '').trim();
            const uVal = (uSelect?.value || '').trim();
            if (qVal && uVal) {
              prodParts.push(`${cleanName} (${qVal} ${uVal})`);
              qtyParts.push(`${qVal} ${uVal}`);
            } else if (uVal) {
              prodParts.push(`${cleanName} (${uVal})`);
              qtyParts.push(uVal);
            } else {
              prodParts.push(cleanName);
              if (qVal) qtyParts.push(qVal);
            }
            if (uVal.includes('Sample') || enquiryTypeVal.includes('Sample')) {
              sampleList.push(cleanName);
            }
          }
        });
        if (prodParts.length > 0) {
          productVal = prodParts.join(', ');
          quantityVal = qtyParts.join(', ');
        }
      }

      if (!productVal) {
        productVal = (this.querySelector('select[name="product"]')?.value || '').trim();
      }
      if (!quantityVal) {
        quantityVal = (this.querySelector('input[name="quantity"]')?.value || '').trim();
      }

      const packingVal = (this.querySelector('select[name="packing"]')?.value || '').trim();
      const messageVal = (this.querySelector('textarea[name="message"]')?.value || '').trim();

      const sampleHidden = document.getElementById('sample-products-hidden');
      const sampleSlugsVal = (sampleList.length > 0 ? sampleList.join(', ') : (sampleHidden ? sampleHidden.value : '')) || '';

      const updatesChecked = !!document.getElementById('contact-updates')?.checked;
      let finalMessage = messageVal;
      if (updatesChecked) {
        finalMessage = (finalMessage ? finalMessage + '\n' : '') + '[User opted in to occasional product and price updates]';
      }

      const payload = {
        name: nameVal,
        company: companyVal,
        email: emailVal,
        phone: phoneVal,
        country: countryVal,
        enquiry_type: enquiryTypeVal,
        product: productVal,
        quantity: quantityVal,
        packing: packingVal,
        message: finalMessage,
        updates_opt_in: updatesChecked,
        sample_products: sampleSlugsVal,
        _honey: (this.querySelector('input[name="_honey"]')?.value || '').trim(),
        _timestamp: (document.getElementById('form-timestamp')?.value || Date.now().toString()).trim(),
        page_url: window.location.href,
        utm_source: new URLSearchParams(window.location.search).get('utm_source') || ''
      };

      try {
        const response = await fetch('/api/enquiry', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        const resData = await response.json().catch(() => ({}));

        if (response.ok && resData.ok === true) {
          const serverRef = resData.ref;
          window.showToast(`Enquiry ${serverRef} received!`);
          enquiryForm.style.display = 'none';
          renderEnquirySuccess(serverRef, productVal, companyVal, nameVal, emailVal);

          let formType = 'quote';
          if (enquiryTypeVal.includes('Sample') || sampleSlugsVal) formType = 'sample';
          else if (enquiryTypeVal.includes('TDS') || enquiryTypeVal.includes('Specification')) formType = 'sds';
          else if (enquiryTypeVal.includes('Quote') || enquiryTypeVal.includes('Bulk')) formType = 'quote';
          else formType = 'general';

          window.dispatchEvent(new CustomEvent('nagdev_lead_success', {
            detail: {
              ref: serverRef,
              form_type: formType,
              product_slug: sampleSlugsVal || productVal,
              product_slugs: sampleSlugsVal || productVal,
              country: countryVal
            }
          }));

          if (typeof window.clearSampleCart === 'function') {
            window.clearSampleCart();
          }
        } else {
          showEnquiryError(nameVal, companyVal, productVal, messageVal);
        }
      } catch (err) {
        console.error('Enquiry dispatch error:', err);
        showEnquiryError(nameVal, companyVal, productVal, messageVal);
      } finally {
        btn.innerHTML = originalBtnText;
        btn.disabled = false;
      }
    });
  }

  // ── WhatsApp Floating Button ─────────────────────────────────────────────────
(function () {
  const waPhone = '916352098306'; // +91 63520 98306
  const waMsg = encodeURIComponent('Hello Nagdev Products, I am interested in your castor oil / derivatives. Please share product specifications, MOQ and pricing.');
  const waUrl = `https://wa.me/${waPhone}?text=${waMsg}`;

  const btn = document.createElement('a');
  btn.href = waUrl;
  btn.target = '_blank';
  btn.rel = 'noopener noreferrer';
  btn.setAttribute('aria-label', 'Chat with Nagdev Products on WhatsApp');
  btn.setAttribute('title', 'WhatsApp Commercial Enquiry');
  btn.id = 'whatsapp-fab';
  btn.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" width="26" height="26" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
    <path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.554 4.116 1.527 5.845L0 24l6.335-1.502A11.94 11.94 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.794 9.794 0 01-5.003-1.373l-.36-.214-3.724.883.936-3.617-.235-.373A9.79 9.79 0 012.182 12C2.182 6.575 6.575 2.182 12 2.182S21.818 6.575 21.818 12 17.425 21.818 12 21.818z"/>
  </svg>`;

  // WhatsApp FAB styling moved to css/main.css
  function appendFab() {
    if (!document.getElementById('whatsapp-fab') && document.body) {
      document.body.appendChild(btn);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', appendFab);
  } else {
    appendFab();
  }
})();


  // ── Dynamic TDS Generator Loader (P0-4) ──────────────────────────────────
  window.downloadProductTDS = function (productId, targetBtn) {
    if (window._realDownloadProductTDS) {
      return window._realDownloadProductTDS(productId);
    }

    const btn = targetBtn || (window.event && window.event.currentTarget) || document.getElementById('print-tds-btn');
    let origHtml = '';
    if (btn) {
      origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.style.pointerEvents = 'none';
      btn.innerHTML = '<span style="display:inline-block;width:13px;height:13px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;animation:spin 0.6s linear infinite;margin-right:6px;vertical-align:middle;"></span> Generating TDS...';
    }

    const script = document.createElement('script');
    script.src = '/js/tds-generator.js';
    script.async = true;
    script.onload = function () {
      if (btn) {
        btn.innerHTML = origHtml;
        btn.disabled = false;
        btn.style.pointerEvents = '';
      }
      if (typeof window.downloadProductTDS === 'function' && window.downloadProductTDS !== window._stubDownloadProductTDS) {
        window.downloadProductTDS(productId);
      }
    };
    script.onerror = function () {
      if (btn) {
        btn.innerHTML = origHtml;
        btn.disabled = false;
        btn.style.pointerEvents = '';
      }
      if (typeof window.showToast === 'function') {
        window.showToast('Could not load TDS generator. Please try again.');
      }
    };
    document.head.appendChild(script);
  };
  window._stubDownloadProductTDS = window.downloadProductTDS;


  // ── Multi-Sample Request Flow (Phase 13 Feature B2) ──────────────────────────
  const SAMPLE_STORAGE_KEY = 'nagdev_sample_cart';

  function getSampleCart() {
    try {
      const data = localStorage.getItem(SAMPLE_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  function saveSampleCart(items) {
    try {
      localStorage.setItem(SAMPLE_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {}
  }

  function addSampleItem(slug, name) {
    const cart = getSampleCart();
    if (cart.some(item => item.slug === slug)) {
      return { success: true, count: cart.length };
    }
    if (cart.length >= 5) {
      if (typeof window.showToast === 'function') {
        window.showToast('Maximum 5 sample grades per request. Remove a grade to add another.');
      } else {
        alert('Maximum 5 sample grades per request. Remove a grade to add another.');
      }
      return { success: false, count: cart.length, limitReached: true };
    }
    cart.push({ slug: slug, name: name || slug });
    saveSampleCart(cart);
    updateSampleUI();
    if (typeof window.showToast === 'function') {
      window.showToast(`Added ${name} to sample request (${cart.length}/5)`);
    }
    return { success: true, count: cart.length };
  }

  function removeSampleItem(slug) {
    let cart = getSampleCart();
    const removedItem = cart.find(item => item.slug === slug);
    cart = cart.filter(item => item.slug !== slug);
    saveSampleCart(cart);
    updateSampleUI();
    if (removedItem && typeof window.showToast === 'function') {
      window.showToast(`Removed ${removedItem.name} from sample request`);
    }
    return cart.length;
  }

  function clearSampleCart() {
    try {
      localStorage.removeItem(SAMPLE_STORAGE_KEY);
    } catch (e) {}
    updateSampleUI();
  }

  window.clearSampleCart = clearSampleCart;
  window.getSampleCart = getSampleCart;
  window.addSampleItem = addSampleItem;
  window.removeSampleItem = removeSampleItem;

  function updateSampleUI() {
    const cart = getSampleCart();
    const count = cart.length;
    const inCartSlugs = new Set(cart.map(i => i.slug));

    // 1. Update toggle buttons sitewide
    document.querySelectorAll('.btn-sample-toggle').forEach(btn => {
      const slug = btn.getAttribute('data-slug');
      if (!slug) return;
      const isSelected = inCartSlugs.has(slug);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      if (isSelected) {
        btn.classList.add('in-cart');
        if (btn.classList.contains('btn-sample-toggle-sm')) {
          btn.innerHTML = '✓ Added';
        } else {
          btn.innerHTML = '✓ Added to request (Remove)';
        }
      } else {
        btn.classList.remove('in-cart');
        if (btn.classList.contains('btn-sample-toggle-sm')) {
          btn.innerHTML = '+ Sample';
        } else {
          btn.innerHTML = '+ Add to sample request';
        }
      }
    });

    // 2. Floating sticky drawer disabled (sample request integrated into /contact enquiry form)
    let drawer = document.getElementById('sample-request-drawer');
    if (drawer) drawer.style.display = 'none';

    // 3. Update chips on /contact if present
    renderContactChips();
  }

  function renderContactChips() {
    const wrap = document.getElementById('sample-chips-wrap');
    if (!wrap) return;
    const list = document.getElementById('sample-chips-list');
    const hidden = document.getElementById('sample-products-hidden');
    const select = document.getElementById('contact-product');
    const enquiryTypeSelect = document.getElementById('contact-enquiry-type');

    const cart = getSampleCart();
    if (cart.length === 0) {
      wrap.style.display = 'none';
      if (hidden) hidden.value = '';
      if (select) {
        const customOpt = select.querySelector('option[data-multi-sample="true"]');
        if (customOpt) customOpt.remove();
      }
      return;
    }

    wrap.style.display = 'block';

    // Auto-select Sample Request option in enquiry type
    if (enquiryTypeSelect && !enquiryTypeSelect.value.includes('Sample')) {
      for (let i = 0; i < enquiryTypeSelect.options.length; i++) {
        if (enquiryTypeSelect.options[i].value.includes('Sample')) {
          enquiryTypeSelect.selectedIndex = i;
          break;
        }
      }
    }

    const slugStr = cart.map(i => i.slug).join(',');
    const nameStr = cart.map(i => i.name).join(', ');
    if (hidden) hidden.value = slugStr;

    // Update select element with multi-sample option
    if (select) {
      let customOpt = select.querySelector('option[data-multi-sample="true"]');
      if (!customOpt) {
        customOpt = document.createElement('option');
        customOpt.setAttribute('data-multi-sample', 'true');
        select.prepend(customOpt);
      }
      customOpt.value = `Multi-Sample (${cart.length} grades): ${slugStr}`;
      customOpt.textContent = `🧪 Multi-Sample (${cart.length} grades): ${nameStr}`;
      select.value = customOpt.value;
    }

    if (list) {
      list.innerHTML = cart.map(item => `
        <div class="sample-chip" role="listitem" data-slug="${escapeHtml(item.slug)}">
          <span>${escapeHtml(item.name)}</span>
          <button type="button" class="btn-remove-chip" aria-label="Remove ${escapeHtml(item.name)} from sample request" data-slug="${escapeHtml(item.slug)}">&times;</button>
        </div>
      `).join('');

      list.querySelectorAll('.btn-remove-chip').forEach(btn => {
        btn.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          const slug = this.getAttribute('data-slug');
          removeSampleItem(slug);
        });
      });
    }
  }

  // Handle URL parameters on /contact (e.g. ?type=sample&products=fsg,commercial)
  function initContactUrlParams() {
    if (!window.location.pathname.includes('/contact')) return;
    try {
      const url = new URL(window.location.href);
      const params = url.searchParams;
      const typeParam = params.get('type') || params.get('inquiry') || '';
      const prodParam = params.get('products') || params.get('product') || '';

      if (prodParam && (typeParam === 'sample' || params.get('type') === 'sample')) {
        const slugs = prodParam.split(',').map(s => s.trim()).filter(Boolean);
        slugs.forEach(slug => {
          const formattedName = slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
          addSampleItem(slug, formattedName);
        });
      }
      const noteParam = params.get('note');
      if (noteParam) {
        const msgBox = document.getElementById('enquiry-message') || document.getElementById('message');
        if (msgBox && !msgBox.value) msgBox.value = noteParam;
      }
    } catch (e) {}
  }

  // Delegate click event for sample toggle buttons
  document.addEventListener('click', function(e) {
    const btn = e.target.closest('.btn-sample-toggle');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const slug = btn.getAttribute('data-slug');
    const name = btn.getAttribute('data-name') || slug;
    const cart = getSampleCart();
    if (cart.some(item => item.slug === slug)) {
      removeSampleItem(slug);
    } else {
      addSampleItem(slug, name);
    }
  });

  // Initialize sample UI on page load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      initContactUrlParams();
      updateSampleUI();
    });
  } else {
    initContactUrlParams();
    updateSampleUI();
  }


// ── Secret 5-Click Logo Symbol Admin Panel Trigger ──────────────────────────
(function () {
  let logoClickCount = 0;
  let resetTimer = null;
  const RESET_TIMEOUT_MS = 3500;
  const REQUIRED_CLICKS = 5;
  // Authentication is handled server-side via HTTP Basic Auth on /blog-admin

  function getAdminUrl() {
    return '/blog-admin.html';
  }

  function showAdminModal() {
    let modal = document.getElementById('nagdev-admin-trigger-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'nagdev-admin-trigger-modal';
      modal.innerHTML = `
        <div style="position:fixed;inset:0;background:rgba(7,40,20,0.85);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:99999;padding:1rem;">
          <div style="background:#ffffff;border-radius:14px;max-width:400px;width:100%;padding:2rem;box-shadow:0 25px 50px rgba(0,0,0,0.4);border:2px solid #B8841A;text-align:center;position:relative;font-family:'Inter',-apple-system,sans-serif;">
            <button id="admin-trigger-close" style="position:absolute;top:14px;right:16px;background:none;border:none;font-size:1.4rem;color:#888;cursor:pointer;line-height:1;" aria-label="Close">✕</button>
            <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:1.75rem;font-weight:600;color:#0B3D1E;margin-bottom:0.25rem;">Admin Studio</div>
            <p style="font-size:0.85rem;color:#666;margin-bottom:1.5rem;">Enter administrative credentials to open Editorial Studio</p>
            <form id="admin-trigger-form" autocomplete="off" style="text-align:left;">
              <div style="margin-bottom:1rem;">
                <label style="display:block;font-size:0.8rem;font-weight:600;color:#222;margin-bottom:0.3rem;">Login ID</label>
                <input type="text" id="trigger-login-id" style="width:100%;padding:0.7rem 0.85rem;border-radius:6px;border:1px solid #ddd;font-size:0.95rem;box-sizing:border-box;outline:none;" placeholder="Enter ID (Admin)" required autocomplete="username">
              </div>
              <div style="margin-bottom:1.25rem;">
                <label style="display:block;font-size:0.8rem;font-weight:600;color:#222;margin-bottom:0.3rem;">PIN Code</label>
                <input type="password" id="trigger-login-pin" maxlength="10" style="width:100%;padding:0.7rem 0.85rem;border-radius:6px;border:1px solid #ddd;font-size:0.95rem;box-sizing:border-box;outline:none;" placeholder="Enter 6-digit PIN" required autocomplete="current-password">
              </div>
              <div id="trigger-error" style="display:none;color:#c0392b;font-size:0.825rem;font-weight:600;margin-bottom:1rem;padding:0.4rem 0.6rem;background:#fee;border-radius:4px;border:1px solid #fcc;">
                Invalid Login ID or PIN.
              </div>
              <button type="submit" style="width:100%;padding:0.75rem;border-radius:6px;background:#0B3D1E;color:#fff;border:none;font-weight:600;font-size:0.95rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:0.5rem;">
                Unlock Studio →
              </button>
            </form>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      const closeBtn = modal.querySelector('#admin-trigger-close');
      closeBtn.addEventListener('click', () => { modal.style.display = 'none'; });

      const form = modal.querySelector('#admin-trigger-form');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        // Redirect to /blog-admin — HTTP Basic Auth handled server-side
        if (window.showToast) window.showToast('Redirecting to Blog Studio…');
        setTimeout(() => { window.location.href = getAdminUrl(); }, 200);
      });
    }

    modal.style.display = 'block';
    const idInput = modal.querySelector('#trigger-login-id');
    const pinInput = modal.querySelector('#trigger-login-pin');
    const errEl = modal.querySelector('#trigger-error');
    if (errEl) errEl.style.display = 'none';
    if (idInput) { idInput.value = ''; idInput.focus(); }
    if (pinInput) pinInput.value = '';
  }

  function handleSymbolClick(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (resetTimer) clearTimeout(resetTimer);

    logoClickCount++;

    if (logoClickCount >= REQUIRED_CLICKS) {
      logoClickCount = 0;

      // Check if already authenticated
      // Server-side auth — just navigate
      if (window.showToast) window.showToast('Opening Admin Studio…');
      setTimeout(() => { window.location.href = getAdminUrl(); }, 200);
    } else {
      resetTimer = setTimeout(() => {
        logoClickCount = 0;
      }, RESET_TIMEOUT_MS);
    }
  }

  function setupLogoTriggers() {
    const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    if (!isLocal) return; // Keep admin triggers local-only; disabled on public production

    // 1. Desktop / Header logo
    const headerLogos = document.querySelectorAll('.header-logo');
    headerLogos.forEach(logo => {
      logo.style.position = 'relative';

      let hotspot = logo.querySelector('.logo-symbol-hotspot');
      if (!hotspot) {
        hotspot = document.createElement('span');
        hotspot.className = 'logo-symbol-hotspot';
        hotspot.setAttribute('aria-hidden', 'true');
        logo.appendChild(hotspot);
      }

      hotspot.addEventListener('click', (e) => {
        handleSymbolClick(e);
      });

      // Coordinate detection fallback on the <a> link itself
      logo.addEventListener('click', (e) => {
        if (e.target !== hotspot) {
          const img = logo.querySelector('img') || logo;
          const rect = img.getBoundingClientRect();
          if (!rect || rect.width <= 0) return;
          const clickX = e.clientX - rect.left;
          const ratio = clickX / rect.width;

          // The symbol is located in the left 32% of the logo
          if (clickX >= 0 && ratio <= 0.32) {
            e.preventDefault();
            e.stopPropagation();
            handleSymbolClick(e);
            return;
          }
          // If clicked outside the symbol (on the text 'NAGDEV PRODUCTS'),
          // allow standard browser navigation to home page '/'!
        }
      });
    });

    // 2. Mobile drawer header logo
    const drawerHeaders = document.querySelectorAll('.mobile-drawer-header');
    drawerHeaders.forEach(header => {
      const img = header.querySelector('img');
      if (!img) return;

      let wrapper = header.querySelector('.mobile-logo-wrapper');
      if (!wrapper) {
        wrapper = document.createElement('a');
        wrapper.href = '/';
        wrapper.className = 'mobile-logo-wrapper';
        wrapper.setAttribute('aria-label', 'Nagdev Products Home');
        wrapper.style.position = 'relative';
        wrapper.style.display = 'inline-flex';
        wrapper.style.alignItems = 'center';
        img.parentNode.insertBefore(wrapper, img);
        wrapper.appendChild(img);

        const hotspot = document.createElement('span');
        hotspot.className = 'logo-symbol-hotspot';
        hotspot.style.width = '35px';
        hotspot.style.height = '36px';
        hotspot.setAttribute('aria-hidden', 'true');
        wrapper.appendChild(hotspot);

        hotspot.addEventListener('click', (e) => {
          handleSymbolClick(e);
        });

        wrapper.addEventListener('click', (e) => {
          if (e.target !== hotspot) {
            const rect = img.getBoundingClientRect();
            if (!rect || rect.width <= 0) return;
            const clickX = e.clientX - rect.left;
            if (clickX >= 0 && clickX / rect.width <= 0.32) {
              e.preventDefault();
              e.stopPropagation();
              handleSymbolClick(e);
            }
          }
        });
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupLogoTriggers);
  } else {
    setupLogoTriggers();
  }
})();

  // ── Container Payload & Export Packing Estimator ([data-export-calc]) ────
  document.querySelectorAll('[data-export-calc]').forEach((root) => {
    const GRADES = {
      fsg:   { label: 'First Special Grade (NDEVOLEO™ FSG)', form: 'liquid', slug: 'first-special-grade-castor-oil' },
      comm:  { label: 'Commercial Castor Oil (NDEVOLEO™ COMM)', form: 'liquid', slug: 'commercial-castor-oil' },
      dco:   { label: 'Dehydrated Castor Oil (NDEVOLEO™ DCO)', form: 'liquid', slug: 'dehydrated-castor-oil' },
      hco:   { label: 'Hydrogenated Castor Oil (NDEVWAX™ HCO)', form: 'solid', slug: 'hydrogenated-castor-oil' },
      cake:  { label: 'Expeller Castor Cake (NDEVAGRO™ CAKE)', form: 'solid', slug: 'castor-cake' }
    };
    const PACKS = {
      drums:    { name: '200L Steel Drums (180 kg Net)', allowed: ['liquid', 'solid'] },
      totes:    { name: '950 kg IBC Totes', allowed: ['liquid'] },
      flexibag: { name: 'Bulk Polyethylene Flexitank', allowed: ['liquid'] },
      isotank:  { name: 'Dedicated Stainless ISO Tank', allowed: ['liquid'] },
      bags:     { name: '25 kg Moisture-Barrier Bags', allowed: ['solid'] }
    };
    const ZONES = {
      europe:   { label: 'Europe (Rotterdam / Hamburg / Antwerp / Genoa)', hubs: 'Rotterdam · Hamburg · Antwerp' },
      americas: { label: 'North America (Houston / NY-NJ / Savannah)', hubs: 'Houston · NY/NJ · Savannah' },
      eastasia: { label: 'East Asia (Shanghai / Ningbo / Busan / Yokohama)', hubs: 'Shanghai · Ningbo · Busan' },
      gcc_sea:  { label: 'SE Asia & Middle East (Singapore / Jebel Ali / Dammam)', hubs: 'Singapore · Jebel Ali · Dammam' }
    };

    const state = { grade: 'fsg', pack: 'drums', size: '20ft', pallet: true, zone: 'europe' };

    const gradeBtns = root.querySelectorAll('[data-calc-grade]');
    const packBtns = root.querySelectorAll('[data-calc-pack]');
    const sizeBtns = root.querySelectorAll('[data-calc-size]');
    const palletBtn = root.querySelector('[data-calc-pallet]');
    const zoneBtns = root.querySelectorAll('[data-calc-zone]');

    const elNet = root.querySelector('[data-calc-out="net"]');
    const elUnits = root.querySelector('[data-calc-out="units"]');
    const elPorts = root.querySelector('[data-calc-out="ports"]');
    const elFillLbl = root.querySelector('[data-calc-out="fill-label"]');
    const elSectionLbl = root.querySelector('[data-calc-out="section-label"]');
    const elBar = root.querySelector('[data-calc-out="bar"]');
    const elDiagram = root.querySelector('[data-calc-out="diagram"]');
    const elDiaFill = root.querySelector('[data-calc-out="diagram-fill"]');
    const elDiaUnit = root.querySelector('[data-calc-out="diagram-unit"]');
    const elDiaNet = root.querySelector('[data-calc-out="diagram-net"]');
    const elCta = root.querySelector('[data-calc-out="cta"]');

    function render() {
      const g = GRADES[state.grade];
      // Ensure active packing fits form (liquid vs solid)
      if (!PACKS[state.pack].allowed.includes(g.form)) {
        state.pack = g.form === 'liquid' ? 'drums' : 'bags';
      }
      // Flexibag and ISO Tank run as single-unit 20ft-footprint modules
      if ((state.pack === 'flexibag' || state.pack === 'isotank') && state.size === '40ft') {
        state.size = '20ft';
      }

      gradeBtns.forEach(b => {
        const on = b.getAttribute('data-calc-grade') === state.grade;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      packBtns.forEach(b => {
        const pk = b.getAttribute('data-calc-pack');
        const ok = PACKS[pk].allowed.includes(g.form);
        b.disabled = !ok;
        const on = ok && pk === state.pack;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      sizeBtns.forEach(b => {
        const sz = b.getAttribute('data-calc-size');
        const ok = !(sz === '40ft' && (state.pack === 'flexibag' || state.pack === 'isotank'));
        b.disabled = !ok;
        const on = ok && sz === state.size;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (palletBtn) {
        palletBtn.setAttribute('aria-pressed', state.pallet ? 'true' : 'false');
        const pill = palletBtn.querySelector('.calc-pallet-pill');
        if (pill) pill.textContent = state.pallet ? 'ISPM-15 ON' : 'LOOSE / FLOOR';
      }
      zoneBtns.forEach(b => {
        const on = b.getAttribute('data-calc-zone') === state.zone;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });

      let net = '14.4 – 16.0', units = '80 × 180 kg Drums', pct = 74;
      if (state.pack === 'drums') {
        if (state.size === '20ft') {
          net = state.pallet ? '14.4' : '14.4 – 16.0';
          units = state.pallet ? '80 Drums (Palletized)' : '80 – 88 Drums';
          pct = state.pallet ? 72 : 78;
        } else {
          net = '22.0 – 24.0';
          units = '122 – 133 Drums';
          pct = 90;
        }
      } else if (state.pack === 'totes') {
        if (state.size === '20ft') {
          net = '19.0'; units = '20 × 950 kg IBC Totes'; pct = 86;
        } else {
          net = '22.8 – 24.7'; units = '24 – 26 × 950 kg IBC Totes'; pct = 92;
        }
      } else if (state.pack === 'flexibag') {
        net = '20.0 – 22.0'; units = '1 × 20ft Bulk Flexitank'; pct = 94;
      } else if (state.pack === 'isotank') {
        net = '20.0 – 24.0'; units = '1 × Stainless ISO Tank'; pct = 96;
      } else if (state.pack === 'bags') {
        if (state.size === '20ft') {
          net = state.pallet ? '16.0 – 18.0' : '16.0 – 20.0';
          units = state.pallet ? '640 – 720 Bags (Palletized)' : '640 – 800 × 25 kg Bags';
          pct = state.pallet ? 78 : 86;
        } else {
          net = '22.0 – 25.0'; units = '880 – 1,000 × 25 kg Bags'; pct = 93;
        }
      }

      if (elNet) elNet.innerHTML = `${net} <span>MT</span>`;
      if (elUnits) elUnits.textContent = units;
      if (elPorts) elPorts.textContent = ZONES[state.zone].hubs;
      if (elFillLbl) elFillLbl.textContent = `${net} MT (${pct}% Load Profile)`;
      if (elSectionLbl) elSectionLbl.textContent = state.size === '40ft' ? "40' High Cube FCL Profile" : (state.pack === 'isotank' ? 'ISO Tank Container Profile' : "20' Standard FCL Profile");
      if (elBar) elBar.style.width = `${pct}%`;
      if (elDiaFill) elDiaFill.style.width = `${pct}%`;
      if (elDiagram) elDiagram.style.width = state.size === '40ft' ? '100%' : '82%';
      if (elDiaUnit) elDiaUnit.textContent = PACKS[state.pack].name;
      if (elDiaNet) elDiaNet.textContent = `${net} MT`;
      if (elCta) {
        const note = `Export enquiry: ${g.label} | Packing: ${units} | Load: ${net} MT (${state.size === '40ft' ? '40ft HC FCL' : '20ft Standard FCL'}) | Destination: ${ZONES[state.zone].label}`;
        elCta.setAttribute('href', `/contact?type=quote&product=${encodeURIComponent(g.slug)}&note=${encodeURIComponent(note)}`);
      }
    }

    gradeBtns.forEach(b => b.addEventListener('click', () => { state.grade = b.getAttribute('data-calc-grade'); render(); }));
    packBtns.forEach(b => b.addEventListener('click', () => { state.pack = b.getAttribute('data-calc-pack'); render(); }));
    sizeBtns.forEach(b => b.addEventListener('click', () => { state.size = b.getAttribute('data-calc-size'); render(); }));
    if (palletBtn) palletBtn.addEventListener('click', () => { state.pallet = !state.pallet; render(); });
    zoneBtns.forEach(b => b.addEventListener('click', () => { state.zone = b.getAttribute('data-calc-zone'); render(); }));
    render();
  });

  // ── Executive Cursor Spotlight, 3D Tilt & Magnetic Pull (Desktop only) ──
  if (
    window.matchMedia &&
    window.matchMedia('(pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    const SPOT_SEL = '.portfolio-card, .industry-item, .matrix-grade-row, .product-card, .product-hero-media-card, .product-summary-tile, .product-app-card, .qe-pillar-card, .export-market-card, .dossier-card, .incoterm-card, .export-pack-card, .chem-stage-card, .chem-prod-card, .why-item, .blog-card';
    const TILT_SEL = '.product-hero-media-card, .portfolio-card, .product-card, .qe-pillar-card, .export-market-card, .export-pack-card, .chem-stage-card, .chem-prod-card';
    const PHOTO_SEL = '.hero-image, .origin-image, .manufacturing-img-wrap, .about-snippet-img, .plant-process-img, .portfolio-card-img, .product-card-img-wrap, .product-media-img-frame, .qe-photo-frame, .refinery-photo-frame';
    const BTN_SEL = '.btn-primary, .btn-gold, .btn-outline, .btn-secondary';

    let lastCard = null;
    let lastBtn = null;

    document.addEventListener('pointermove', (e) => {
      // Spotlight & 3D Tilt on Cards
      const card = e.target.closest(SPOT_SEL);
      if (lastCard && lastCard !== card) {
        lastCard.style.setProperty('--rx', '0deg');
        lastCard.style.setProperty('--ry', '0deg');
        lastCard.style.setProperty('--ty', '0px');
      }
      lastCard = card;
      if (card) {
        const r = card.getBoundingClientRect();
        const lx = e.clientX - r.left;
        const ly = e.clientY - r.top;
        card.style.setProperty('--mx', lx.toFixed(1) + 'px');
        card.style.setProperty('--my', ly.toFixed(1) + 'px');
        if (card.matches(TILT_SEL)) {
          const nx = Math.max(-1, Math.min(1, (lx / Math.max(1, r.width) - 0.5) * 2));
          const ny = Math.max(-1, Math.min(1, (ly / Math.max(1, r.height) - 0.5) * 2));
          card.style.setProperty('--rx', (-ny * 4.5).toFixed(2) + 'deg');
          card.style.setProperty('--ry', (nx * 4.5).toFixed(2) + 'deg');
          card.style.setProperty('--ty', '-3px');
        }
      }

      // Photo Pan + Zoom (Hero, Product Media Card, Portfolio Cards, Origin)
      const frame = e.target.closest(PHOTO_SEL) || (card ? card.querySelector('.portfolio-card-img, .product-card-img-wrap, .product-media-img-frame') : null);
      if (frame) {
        const img = frame.querySelector('img');
        if (img) {
          const r = frame.getBoundingClientRect();
          const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2));
          const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2));
          const range = (frame.classList.contains('hero-image') || frame.classList.contains('origin-image') || frame.classList.contains('product-media-img-frame')) ? 10 : 7;
          img.style.setProperty('--px', (-nx * range).toFixed(2) + 'px');
          img.style.setProperty('--py', (-ny * range).toFixed(2) + 'px');
          img.style.setProperty('--ps', '1.055');
        }
      }

      // Magnetic CTA Button Pull
      const btn = e.target.closest(BTN_SEL);
      if (lastBtn && lastBtn !== btn) {
        lastBtn.style.setProperty('--bx', '0px');
        lastBtn.style.setProperty('--by', '0px');
      }
      lastBtn = btn;
      if (btn) {
        const r = btn.getBoundingClientRect();
        const dx = Math.max(-7, Math.min(7, (e.clientX - (r.left + r.width / 2)) * 0.2));
        const dy = Math.max(-5, Math.min(5, (e.clientY - (r.top + r.height / 2)) * 0.2));
        btn.style.setProperty('--bx', dx.toFixed(1) + 'px');
        btn.style.setProperty('--by', dy.toFixed(1) + 'px');
      }
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      if (lastCard) {
        lastCard.style.setProperty('--rx', '0deg');
        lastCard.style.setProperty('--ry', '0deg');
        lastCard.style.setProperty('--ty', '0px');
        lastCard = null;
      }
      if (lastBtn) {
        lastBtn.style.setProperty('--bx', '0px');
        lastBtn.style.setProperty('--by', '0px');
        lastBtn = null;
      }
    });

    document.querySelectorAll(PHOTO_SEL + ', ' + TILT_SEL).forEach((el) => {
      el.addEventListener('pointerleave', () => {
        if (el.matches(TILT_SEL)) {
          el.style.setProperty('--rx', '0deg');
          el.style.setProperty('--ry', '0deg');
          el.style.setProperty('--ty', '0px');
        }
        const img = el.matches(PHOTO_SEL) ? el.querySelector('img') : el.querySelector('.portfolio-card-img img, .product-card-img-wrap img, .product-media-img-frame img');
        if (img) {
          img.style.setProperty('--px', '0px');
          img.style.setProperty('--py', '0px');
          img.style.setProperty('--ps', '1');
        }
      });
    });

    document.querySelectorAll(BTN_SEL).forEach((btn) => {
      btn.addEventListener('pointerleave', () => {
        btn.style.setProperty('--bx', '0px');
        btn.style.setProperty('--by', '0px');
      });
    });
  }


  // ── Verified 32-Product Catalog Registry (for Ctrl+K Search, Compare & Sizing) ──
  const NAGDEV_CATALOG = [{"slug":"commercial-castor-oil","name":"Commercial Castor Oil","code":"NDEVOLEO™ COMM","status":"regular_supply","statusLabel":"Regular Supply","cas":"8001-79-4","hs":"1515.30","form":"Viscous Liquid","pack":"Drums, IBCs, flexitanks, ISO tanks · Dispatch: Deodar, Vav-Tharad district, Gujarat","apps":"Industrial Lubricants & Greases · Alkyd Resins & Protective Paints"},{"slug":"first-special-grade-castor-oil","name":"First Special Grade (FSG) Castor Oil","code":"NDEVOLEO™ FSG","status":"regular_supply","statusLabel":"Regular Supply","cas":"8001-79-4","hs":"1515.30","form":"Viscous Transparent Liquid","pack":"Drums, IBCs, flexitanks, ISO tanks · Dispatch: Deodar, Vav-Tharad district, Gujarat","apps":"Urethane Elastomers & Adhesives · Cosmetics & Personal Care"},{"slug":"fpd-castor-oil","name":"First Pressed Degummed (FPD) Castor Oil","code":"NDEVOLEO™ FPD","status":"regular_supply","statusLabel":"Regular Supply","cas":"8001-79-4","hs":"1515.30","form":"Viscous Liquid","pack":"Drums, IBCs, flexitanks, ISO tanks · Dispatch: Deodar, Vav-Tharad district, Gujarat","apps":"Industrial Lubricants · Industrial lubricant formulations"},{"slug":"castor-cake","name":"Castor Cake","code":"NDEVAGRO™ CAKE","status":"regular_supply","statusLabel":"Regular Supply","cas":"—","hs":"2306.90","form":"Solid (Expeller Cake / Meal / Pellets)","pack":"50 kg bags, jumbo bags · Dispatch: Deodar, Vav-Tharad district, Gujarat","apps":"Organic Soil Input & Manure · Commercial Fertilizer Blending"},{"slug":"hydrogenated-castor-oil","name":"Hydrogenated Castor Oil (HCO)","code":"NDEVWAX™ HCO","status":"regular_supply","statusLabel":"Regular Supply","cas":"8001-78-3","hs":"1516.20","form":"Solid (White Flakes / Powder)","pack":"25 kg bags, jumbo bags · Dispatch: Deodar, Vav-Tharad district, Gujarat","apps":"Lithium Complex Lubricating Greases · Thixotropic Rheology in Coatings"},{"slug":"dehydrated-castor-oil","name":"Dehydrated Castor Oil (DCO)","code":"NDEVOLEO™ DCO","status":"regular_supply","statusLabel":"Regular Supply","cas":"64147-40-6","hs":"1518.00","form":"Viscous Liquid","pack":"Drums, IBCs, flexitanks, ISO tanks · Dispatch: Deodar, Vav-Tharad district, Gujarat","apps":"Architectural Paints & Varnishes · Quick-Set Printing Inks"},{"slug":"dco-fatty-acid","name":"DCO Fatty Acid","code":"NDEVACID™ DCO-FA","status":"regular_supply","statusLabel":"Regular Supply","cas":"61789-45-5","hs":"3823.19","form":"Pale Yellow Liquid","pack":"Drums, IBCs, flexitanks, ISO tanks · Dispatch: Deodar, Vav-Tharad district, Gujarat","apps":"High-Solids Alkyd Enamels · Stoving & Baking Enamels"},{"slug":"ppg-castor-oil","name":"Pale Pressed Grade (PPG) Castor Oil","code":"NDEVOLEO™ PPG","status":"on_enquiry","statusLabel":"On Enquiry","cas":"8001-79-4","hs":"1515.30","form":"Viscous Liquid","pack":"Drums, IBCs, flexitanks, ISO tanks · Dispatch: Deodar, Vav-Tharad district, Gujarat","apps":"Urethane resins and adhesives where low colour is required · Lubricant blends"},{"slug":"cold-pressed-castor-oil","name":"Cold Pressed Castor Oil","code":"NDEVOLEO™ CP","status":"on_enquiry","statusLabel":"On Enquiry","cas":"8001-79-4","hs":"1515.30","form":"Viscous Virgin Liquid","pack":"Drums, IBCs, flexitanks, ISO tanks · Dispatch: Deodar, Vav-Tharad district, Gujarat","apps":"Cosmetic & Personal-Care Formulations · Skin-Care Formulation Bases"},{"slug":"castor-oil-bp93","name":"Castor Oil BP","code":"NDEVOLEO™ BP","status":"on_enquiry","statusLabel":"On Enquiry","cas":"8001-79-4","hs":"1515.30","form":"Viscous Liquid","pack":"Drums, IBCs · Dispatch: Deodar, Vav-Tharad district, Gujarat","apps":"Pharmaceutical Excipients · Topical Ointments & Liniments"},{"slug":"castor-oil-usp-nf","name":"Castor Oil USP-NF","code":"NDEVOLEO™ USP","status":"on_enquiry","statusLabel":"On Enquiry","cas":"8001-79-4","hs":"1515.30","form":"Viscous Liquid","pack":"Drums, IBCs · Dispatch: Deodar, Vav-Tharad district, Gujarat","apps":"USP-NF Compendial Compounding · Lipid-Based Carrier Systems"},{"slug":"castor-oil-ph-eur","name":"Castor Oil Ph. Eur.","code":"NDEVOLEO™ EP","status":"on_enquiry","statusLabel":"On Enquiry","cas":"8001-79-4","hs":"1515.30","form":"Viscous Liquid","pack":"Drums, IBCs · Dispatch: Deodar, Vav-Tharad district, Gujarat","apps":"European Pharmacopoeia Compounding · Dermatological Preparations"},{"slug":"castor-oil-ip","name":"Castor Oil IP","code":"NDEVOLEO™ IP","status":"on_enquiry","statusLabel":"On Enquiry","cas":"8001-79-4","hs":"1515.30","form":"Viscous Liquid","pack":"Drums, IBCs · Dispatch: Deodar, Vav-Tharad district, Gujarat","apps":"Indian Pharmacopoeia Compounding · Topical & Medicinal Ointments"},{"slug":"castor-oil-jp","name":"Castor Oil JP","code":"NDEVOLEO™ JP","status":"on_enquiry","statusLabel":"On Enquiry","cas":"8001-79-4","hs":"1515.30","form":"Viscous Liquid","pack":"Drums, IBCs · Dispatch: Deodar, Vav-Tharad district, Gujarat","apps":"Japanese Pharmacopoeia Compounding · Liquid Formulations"},{"slug":"cosmetic-grade-castor-oil","name":"Cosmetic Grade Castor Oil","code":"NDEVOLEO™ COS","status":"on_enquiry","statusLabel":"On Enquiry","cas":"8001-79-4","hs":"1515.30","form":"Viscous Liquid","pack":"Drums, IBCs · Dispatch: Deodar, Vav-Tharad district, Gujarat","apps":"Lip Balms & Color Cosmetics · Hair Care Products"},{"slug":"ricinoleic-acid","name":"Ricinoleic Acid","code":"NDEVACID™ RIC","status":"under_development","statusLabel":"Under Development","cas":"141-22-0","hs":"2918.19","form":"Viscous Liquid","pack":"Target packaging (to be confirmed)","apps":"Metalworking Soluble Oils · Bio-Based Polyurethane Polyols"},{"slug":"12-hydroxystearic-acid","name":"12-Hydroxystearic Acid (12-HSA)","code":"NDEVACID™ 12-HSA","status":"under_development","statusLabel":"Under Development","cas":"106-14-9","hs":"2918.19","form":"Solid (Creamish Flakes / Powder)","pack":"Target packaging (to be confirmed)","apps":"Lithium Complex Greases · Coating Rheology Modifiers"},{"slug":"sebacic-acid","name":"Sebacic Acid","code":"NDEVACID™ SEB","status":"under_development","statusLabel":"Under Development","cas":"111-20-6","hs":"2917.13","form":"Solid (White Powder / Crystals)","pack":"Target packaging (to be confirmed)","apps":"Bio-Based Engineering Polyamides · Synthetic Lubricant Diesters"},{"slug":"high-protein-castor-meal","name":"High-Protein Castor Meal","code":"NDEVAGRO™ HPRO","status":"under_development","statusLabel":"Under Development","cas":"—","hs":"2306.90","form":"Solid (De-oiled Meal / Powder)","pack":"Target packaging (to be confirmed)","apps":"High-Nitrogen Organic Farming · Organic Soil Input"},{"slug":"crude-glycerin","name":"Crude Glycerin","code":"NDEVGLY™ CRUDE","status":"under_development","statusLabel":"Under Development","cas":"56-81-5","hs":"1520.00","form":"Viscous Liquid","pack":"Target packaging (to be confirmed)","apps":"Commercial Glycerin Distillation (Target) · Anaerobic Biogas Fermentation (Target)"},{"slug":"refined-glycerin","name":"Refined Glycerin","code":"NDEVGLY™ REF","status":"under_development","statusLabel":"Under Development","cas":"56-81-5","hs":"2905.45","form":"Viscous Liquid","pack":"Target packaging (to be confirmed)","apps":"Alkyd Resins & Surface Coatings (Target) · Polyurethane Foam Chain Extender (Target)"},{"slug":"bio-polyurethane-polyols","name":"Bio-Polyurethane Polyols","code":"NDEVPOL™ BIO","status":"under_development","statusLabel":"Under Development","cas":"8001-79-4 / 61789-44-4","hs":"3907.29","form":"Viscous Liquid","pack":"Target packaging (to be confirmed)","apps":"Rigid Insulation Polyurethane Foams · Flexible & Integral Skin Foams"},{"slug":"sodium-sulphate-anhydrous","name":"Sodium Sulphate Anhydrous","code":"NDEVCHEM™ NA2SO4","status":"under_development","statusLabel":"Under Development","cas":"7757-82-6","hs":"2833.11","form":"Solid (White Crystalline Powder)","pack":"Target packaging (to be confirmed)","apps":"Powdered Laundry Detergents · Container & Flat Glass Refining"},{"slug":"dioctyl-sebacate","name":"Dioctyl Sebacate (DOS)","code":"NDEVEST™ DOS","status":"under_development","statusLabel":"Under Development","cas":"122-62-3","hs":"2917.13","form":"Liquid","pack":"Target packaging (to be confirmed)","apps":"Synthetic Lubricants (Target) · Cold-Resistant Cable Sheathing (Target)"},{"slug":"dibutyl-sebacate","name":"Dibutyl Sebacate (DBS)","code":"NDEVEST™ DBS","status":"under_development","statusLabel":"Under Development","cas":"109-43-3","hs":"2917.13","form":"Liquid","pack":"Target packaging (to be confirmed)","apps":"Safety Glass PVB Interlayers (Target) · Cellulose Films & Coatings (Target)"},{"slug":"methyl-12-hydroxystearate","name":"Methyl 12-Hydroxystearate","code":"NDEVEST™ M12H","status":"under_development","statusLabel":"Under Development","cas":"141-23-1","hs":"2918.19","form":"Solid (White Flakes / Powder)","pack":"Target packaging (to be confirmed)","apps":"Low-Melting Grease Precursors · Plasticizers & Slip Additives"},{"slug":"methyl-ricinoleate","name":"Methyl Ricinoleate","code":"NDEVEST™ MR","status":"under_development","statusLabel":"Under Development","cas":"141-24-2","hs":"2918.19","form":"Liquid","pack":"Target packaging (to be confirmed)","apps":"Synthetic Ester Lubricants (Target) · Leather Fatliquoring Oils (Target)"},{"slug":"lithium-12-hydroxystearate","name":"Lithium 12-Hydroxystearate","code":"NDEVSOAP™ LI12","status":"under_development","statusLabel":"Under Development","cas":"7620-77-1","hs":"2918.19","form":"Solid (White Powder / Granules)","pack":"Target packaging (to be confirmed)","apps":"Pre-Formed Grease Thickener Soap · Multipurpose Industrial Greases"},{"slug":"calcium-12-hydroxystearate","name":"Calcium 12-Hydroxystearate","code":"NDEVSOAP™ CA12","status":"under_development","statusLabel":"Under Development","cas":"3159-62-4","hs":"2918.19","form":"Solid (Fine White Powder)","pack":"Target packaging (to be confirmed)","apps":"Water-Resistant Lubricating Greases · Rigid PVC Extrusion Lubrication"},{"slug":"zinc-undecylenate","name":"Zinc Undecylenate","code":"NDEVSOAP™ ZNU","status":"under_development","statusLabel":"Under Development","cas":"557-08-4","hs":"2918.19","form":"Solid (Fine White Powder)","pack":"Target packaging (to be confirmed)","apps":"Personal-Care Formulations (Target) · Industrial Uses (Target)"},{"slug":"zinc-ricinoleate","name":"Zinc Ricinoleate","code":"NDEVSOAP™ ZNR","status":"under_development","statusLabel":"Under Development","cas":"13040-19-2","hs":"2918.19","form":"Solid (Fine Powder / Pellets)","pack":"Target packaging (to be confirmed)","apps":"Cosmetic Deodorants & Body Sprays · Household Fabric & Pet Odor Control"},{"slug":"blown-oxidized-castor-oil","name":"Blown (Oxidized) Castor Oil","code":"NDEVOX™ BLO","status":"under_development","statusLabel":"Under Development","cas":"68187-84-8","hs":"1518.00","form":"Heavy Viscous Liquid","pack":"Target packaging (to be confirmed)","apps":"Lithographic Printing Inks · Hydraulic Fluid Formulations"}];

  // ── 1. Global Ctrl+K Grade Search Palette ────────────────────────────────
  (function initSearchPalette() {
    const PAGES = [
      { title: 'All 32 Products & TDS Catalog', sub: 'Filter by supply status, industry or grade', url: '/products', badge: 'CATALOG' },
      { title: 'Process Flow & Seed-to-Derivative Architecture', sub: 'Mechanical crushing, refining & catalysis', url: '/process-flow', badge: 'PROCESS' },
      { title: 'Castor Chemistry Tree (5 Synthesis Pathways)', sub: 'Interactive chemical taxonomy across 32 grades', url: '/chemistry-tree', badge: 'TREE' },
      { title: 'Our Plant (50 TPD Deodar Facility)', sub: 'Integrated crushing & refining operations', url: '/plant', badge: 'PLANT' },
      { title: 'Quality Assurance & Analytical QC', sub: 'Lot COA, TDS, SDS & 3rd-party inspection', url: '/quality', badge: 'QUALITY' },
      { title: 'Global Export & Container Calculator', sub: 'Kandla, Mundra, JNPT & Incoterms 2020', url: '/castor-oil-exporter-india', badge: 'EXPORT' },
      { title: 'Request Quote or Sample Dispatch', sub: 'Commercial enquiries & buyer qualification', url: '/contact', badge: 'CONTACT' }
    ];

    const SEARCH_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';

    // Inject subtle search button inside desktop .header-cta and mobile drawer
    const cta = document.querySelector('.header-cta');
    if (cta && !cta.querySelector('.header-search-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'header-search-btn';
      btn.setAttribute('aria-label', 'Search 32 grades (Ctrl+K)');
      btn.setAttribute('title', 'Search 32 grades, CAS or HS code (Ctrl+K)');
      btn.innerHTML = SEARCH_SVG + '<span class="header-search-label">Search</span><kbd class="header-search-kbd">Ctrl K</kbd>';
      btn.addEventListener('click', openPalette);
      cta.insertBefore(btn, cta.firstChild);
    }
    const mobileList = document.querySelector('.mobile-nav-list');
    if (mobileList && !document.querySelector('.mobile-search-btn')) {
      const mBtn = document.createElement('button');
      mBtn.type = 'button';
      mBtn.className = 'mobile-search-btn';
      mBtn.innerHTML = '<span>Search 32 Grades &amp; CAS</span>' + SEARCH_SVG;
      mBtn.addEventListener('click', () => {
        if (typeof closeDrawer === 'function') closeDrawer();
        openPalette();
      });
      mobileList.parentNode.insertBefore(mBtn, mobileList);
    }

    let backdrop = null, inputEl = null, listEl = null, selIdx = 0;

    function buildModal() {
      backdrop = document.createElement('div');
      backdrop.className = 'search-palette-backdrop';
      backdrop.setAttribute('hidden', '');
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.setAttribute('aria-label', 'Search Nagdev Products catalog and pages');
      backdrop.innerHTML = `
        <div class="search-palette-modal">
          <div class="search-palette-input-row">
            ${SEARCH_SVG}
            <input type="text" placeholder="Search 32 grades, brand code (FSG, HCO, 12-HSA), CAS or HS..." aria-label="Search grades or CAS">
            <span class="header-search-kbd">ESC</span>
          </div>
          <div class="search-palette-list"></div>
        </div>
      `;
      document.body.appendChild(backdrop);
      inputEl = backdrop.querySelector('input');
      listEl = backdrop.querySelector('.search-palette-list');

      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closePalette();
      });
      inputEl.addEventListener('input', () => {
        selIdx = 0;
        renderResults(inputEl.value);
      });
      inputEl.addEventListener('keydown', (e) => {
        const items = Array.from(listEl.querySelectorAll('.search-palette-item'));
        if (e.key === 'ArrowDown' && items.length) {
          e.preventDefault();
          selIdx = (selIdx + 1) % items.length;
          items.forEach((el, i) => el.classList.toggle('is-selected', i === selIdx));
          items[selIdx].scrollIntoView({ block: 'nearest' });
        } else if (e.key === 'ArrowUp' && items.length) {
          e.preventDefault();
          selIdx = (selIdx - 1 + items.length) % items.length;
          items.forEach((el, i) => el.classList.toggle('is-selected', i === selIdx));
          items[selIdx].scrollIntoView({ block: 'nearest' });
        } else if (e.key === 'Enter' && items[selIdx]) {
          e.preventDefault();
          window.location.href = items[selIdx].getAttribute('href');
        }
      });
    }

    function escapeH(s) {
      return String(s || '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[m]);
    }

    function renderResults(qRaw) {
      const q = (qRaw || '').trim().toLowerCase();
      const prods = q
        ? NAGDEV_CATALOG.filter(p =>
            p.name.toLowerCase().includes(q) ||
            p.code.toLowerCase().includes(q) ||
            p.cas.toLowerCase().includes(q) ||
            p.hs.toLowerCase().includes(q) ||
            p.form.toLowerCase().includes(q) ||
            p.apps.toLowerCase().includes(q)
          ).slice(0, 10)
        : NAGDEV_CATALOG.slice(0, 7);

      const pgs = q
        ? PAGES.filter(p => p.title.toLowerCase().includes(q) || p.sub.toLowerCase().includes(q) || p.badge.toLowerCase().includes(q))
        : PAGES.slice(0, 5);

      let html = '';
      if (prods.length) {
        html += `<div class="search-palette-group">${q ? 'Matching Grades' : 'Regular Supply & Featured Grades'} (${prods.length})</div>`;
        prods.forEach((p, idx) => {
          html += `
            <a href="/products/${p.slug}" class="search-palette-item${idx === 0 ? ' is-selected' : ''}">
              <div class="search-palette-item-main">
                <span class="search-palette-item-title">${escapeH(p.name)}</span>
                <span class="search-palette-item-sub">${escapeH(p.code)} · CAS ${escapeH(p.cas)} · HS ${escapeH(p.hs)}</span>
              </div>
              <span class="search-palette-item-badge">${escapeH(p.statusLabel)}</span>
            </a>`;
        });
      }
      if (pgs.length) {
        html += `<div class="search-palette-group">Site Sections</div>`;
        pgs.forEach((p, idx) => {
          const activeFirst = !prods.length && idx === 0;
          html += `
            <a href="${p.url}" class="search-palette-item${activeFirst ? ' is-selected' : ''}">
              <div class="search-palette-item-main">
                <span class="search-palette-item-title">${escapeH(p.title)}</span>
                <span class="search-palette-item-sub">${escapeH(p.sub)}</span>
              </div>
              <span class="search-palette-item-badge">${escapeH(p.badge)}</span>
            </a>`;
        });
      }
      if (!prods.length && !pgs.length) {
        html = '<div style="padding:1.5rem;text-align:center;font-size:0.85rem;color:var(--text-muted);">No matching grades or pages found. Try CAS 8001-79-4, FSG, HCO, or DCO.</div>';
      }
      listEl.innerHTML = html;
    }

    function openPalette() {
      if (!backdrop) buildModal();
      backdrop.removeAttribute('hidden');
      inputEl.value = '';
      selIdx = 0;
      renderResults('');
      setTimeout(() => inputEl.focus(), 20);
    }

    function closePalette() {
      if (backdrop) backdrop.setAttribute('hidden', '');
    }

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (backdrop && !backdrop.hasAttribute('hidden')) closePalette();
        else openPalette();
      } else if (e.key === 'Escape' && backdrop && !backdrop.hasAttribute('hidden')) {
        closePalette();
      }
    });
  })();

  // ── 2. Product Detail Order Tonnage & Packing Breakdown Slider ───────────
  (function initProductTonnageSlider() {
    const summaryStrip = document.querySelector('.product-summary-strip .container');
    if (!summaryStrip) return;
    const slug = (window.location.pathname.replace(/\/+$/, '').split('/').pop() || '').replace(/\.html$/, '');
    const prod = NAGDEV_CATALOG.find(p => p.slug === slug);
    if (!prod) return;

    const isSolid = /solid|flake|powder|cake|meal|pellet|soap|crystal/i.test(prod.form);
    const isDev = prod.status === 'under_development';
    const headingText = isDev
      ? 'Development Batch &amp; Packaging Sizing Reference'
      : 'Bulk Volume &amp; Packaging Breakdown';
    const subEyebrow = isDev
      ? 'UNDER DEVELOPMENT · TECHNICAL ENQUIRY SIZING'
      : 'INTERACTIVE DISPATCH &amp; PACKING ESTIMATOR';

    const box = document.createElement('div');
    box.className = 'tonnage-widget';
    box.innerHTML = `
      <div class="tonnage-head">
        <div>
          <span class="tonnage-eyebrow">${subEyebrow}</span>
          <h3 class="tonnage-title">${headingText}</h3>
        </div>
        <div style="font-family:var(--font-mono);font-size:0.85rem;font-weight:700;color:var(--forest);" data-tonnage-out="mt-top">16 MT Net</div>
      </div>
      <input type="range" class="tonnage-slider" min="1" max="24" step="1" value="16" aria-label="Order tonnage 1 to 24 MT">
      <div class="tonnage-scale"><span>1 MT</span><span>16 MT (~80 Drums)</span><span>20–22 MT (Flexitank)</span><span>24 MT</span></div>
      <div class="tonnage-metrics">
        <div class="tonnage-metric"><span>${isSolid ? '25 kg Bag Count' : '180 kg Steel Drums'}</span><strong data-tonnage-out="u1">—</strong></div>
        <div class="tonnage-metric"><span>${isSolid ? 'Jumbo / Super Sacks' : '950 kg IBC Totes'}</span><strong data-tonnage-out="u2">—</strong></div>
        <div class="tonnage-metric"><span>Suggested FCL Setup</span><strong data-tonnage-out="fcl">—</strong></div>
      </div>
      <a href="/contact?type=quote&product=${encodeURIComponent(prod.slug)}" class="btn btn-primary btn-sm" data-tonnage-out="cta">
        Request Quotation for 16 MT →
      </a>
    `;
    summaryStrip.appendChild(box);

    const slider = box.querySelector('.tonnage-slider');
    const outTop = box.querySelector('[data-tonnage-out="mt-top"]');
    const out1 = box.querySelector('[data-tonnage-out="u1"]');
    const out2 = box.querySelector('[data-tonnage-out="u2"]');
    const outFcl = box.querySelector('[data-tonnage-out="fcl"]');
    const outCta = box.querySelector('[data-tonnage-out="cta"]');

    function update() {
      const mt = Number(slider.value) || 16;
      outTop.textContent = `${mt} MT Net (${prod.code})`;
      if (isSolid) {
        const bags = Math.ceil((mt * 1000) / 25);
        const jumbos = Math.ceil((mt * 1000) / 500);
        out1.textContent = `${bags.toLocaleString()} × 25 kg Bags`;
        out2.textContent = `~${jumbos} × 500 kg Bags`;
        outFcl.textContent = mt <= 16 ? '1 × 20ft FCL (Palletized)' : (mt <= 20 ? '1 × 20ft FCL (Max Payload)' : '1 × 40ft HC FCL');
      } else {
        const drums = Math.ceil((mt * 1000) / 180);
        const totes = Math.ceil((mt * 1000) / 950);
        out1.textContent = `~${drums} × 180 kg Drums`;
        out2.textContent = `~${totes} × 950 kg IBCs`;
        outFcl.textContent = mt < 14 ? 'Palletized Drums / LCL' : (mt <= 19 ? '1 × 20ft FCL (Drums / IBC)' : '20ft Flexitank / ISO Tank');
      }
      outCta.textContent = isDev ? `Enquire Development Volume (${mt} MT) →` : `Request Quotation for ${mt} MT →`;
      const note = `${prod.name} (${prod.code}) — Volume estimate: ${mt} MT (${outFcl.textContent})`;
      outCta.setAttribute('href', `/contact?type=quote&product=${encodeURIComponent(prod.slug)}&note=${encodeURIComponent(note)}`);
    }
    slider.addEventListener('input', update);
    update();
  })();

  // ── 3. Catalog Side-by-Side 3-Grade Comparison Bar & Modal (/products) ───
  (function initCatalogCompare() {
    const grid = document.getElementById('products-grid');
    if (!grid) return;

    const PRESETS = [
      { label: 'Oils: FSG vs Commercial vs PPG', slugs: ['first-special-grade-castor-oil', 'commercial-castor-oil', 'ppg-castor-oil'] },
      { label: 'Waxes & Grease: HCO vs 12-HSA', slugs: ['hydrogenated-castor-oil', '12-hydroxystearic-acid'] },
      { label: 'Coatings: DCO vs DCO Fatty Acid', slugs: ['dehydrated-castor-oil', 'dco-fatty-acid'] }
    ];

    let selected = [];

    // Inject Compare preset bar cleanly above #products-grid
    const bar = document.createElement('div');
    bar.className = 'compare-presets-bar';
    bar.innerHTML = '<span class="compare-presets-label">Compare Benchmarks:</span>' +
      PRESETS.map((pr, idx) => `<button type="button" class="compare-chip-btn" data-preset="${idx}">${pr.label}</button>`).join('');
    grid.parentNode.insertBefore(bar, grid);

    // Add Compare button on each card footer
    grid.querySelectorAll('.product-card').forEach((card) => {
      const slug = card.id.replace(/^card-/, '');
      const foot = card.querySelector('.product-card-footer');
      if (!foot || foot.querySelector('.compare-card-btn')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'compare-card-btn';
      btn.setAttribute('data-compare-slug', slug);
      btn.textContent = '+ Compare';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        togglePick(slug);
      });
      foot.appendChild(btn);
    });

    // Sticky tray + comparison modal
    const tray = document.createElement('div');
    tray.className = 'compare-tray';
    tray.setAttribute('hidden', '');
    document.body.appendChild(tray);

    const overlay = document.createElement('div');
    overlay.className = 'compare-modal-overlay';
    overlay.setAttribute('hidden', '');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Side-by-Side Grade Comparison');
    document.body.appendChild(overlay);

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay || e.target.closest('[data-compare-close]')) {
        overlay.setAttribute('hidden', '');
      }
    });

    bar.querySelectorAll('[data-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-preset'));
        selected = PRESETS[idx].slugs.slice(0, 3);
        syncButtons();
        openCompareModal();
      });
    });

    function togglePick(slug) {
      if (selected.includes(slug)) {
        selected = selected.filter(s => s !== slug);
      } else if (selected.length < 3) {
        selected.push(slug);
      } else {
        if (window.showToast) window.showToast('Select up to 3 grades for side-by-side comparison');
        return;
      }
      syncButtons();
    }

    function syncButtons() {
      grid.querySelectorAll('.compare-card-btn').forEach(btn => {
        const s = btn.getAttribute('data-compare-slug');
        const on = selected.includes(s);
        btn.classList.toggle('is-picked', on);
        btn.textContent = on ? '✓ Selected' : '+ Compare';
      });
      if (!selected.length) {
        tray.setAttribute('hidden', '');
      } else {
        tray.removeAttribute('hidden');
        const names = selected.map(s => (NAGDEV_CATALOG.find(p => p.slug === s) || {}).code || s).join(' · ');
        tray.innerHTML = `
          <div style="font-family:var(--font-mono);font-size:0.78rem;">
            <strong style="color:var(--gold-on-dark);">${selected.length}/3 Selected:</strong> ${names}
          </div>
          <div style="display:flex;gap:0.5rem;align-items:center;">
            <button type="button" class="btn btn-sm" style="color:#FDFAF5;border:1px solid rgba(255,255,255,0.3);padding:0.35rem 0.7rem;" data-tray-clear>Clear</button>
            <button type="button" class="btn btn-gold btn-sm" style="color:#071E0E;font-weight:700;padding:0.35rem 0.85rem;" data-tray-open>Compare Side-by-Side →</button>
          </div>
        `;
        tray.querySelector('[data-tray-clear]').addEventListener('click', () => { selected = []; syncButtons(); });
        tray.querySelector('[data-tray-open]').addEventListener('click', openCompareModal);
      }
    }

    function openCompareModal() {
      const items = selected.map(s => NAGDEV_CATALOG.find(p => p.slug === s)).filter(Boolean);
      if (!items.length) return;
      overlay.removeAttribute('hidden');
      const cols = items.map(p => `<th style="background:var(--forest);color:#FDFAF5;width:auto;">${p.name}</th>`).join('');
      const row = (label, fn) => `<tr><th>${label}</th>${items.map(p => `<td>${fn(p)}</td>`).join('')}</tr>`;
      overlay.innerHTML = `
        <div class="compare-modal">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;border-bottom:1px solid var(--border-light);padding-bottom:0.85rem;">
            <div>
              <span class="tonnage-eyebrow">Side-by-Side Technical Benchmark</span>
              <h2 style="font-family:var(--font-display);font-size:1.6rem;color:var(--forest);margin:0;">Grade Comparison Matrix</h2>
            </div>
            <button type="button" data-compare-close style="font-size:1.1rem;padding:0.35rem 0.65rem;border:1px solid var(--border);border-radius:4px;">✕</button>
          </div>
          <table class="compare-table">
            <thead><tr><th>Parameter</th>${cols}</tr></thead>
            <tbody>
              ${row('Brand Code', p => `<strong style="font-family:var(--font-mono);color:var(--gold-text);">${p.code}</strong>`)}
              ${row('Supply Status', p => p.statusLabel)}
              ${row('CAS Number', p => `<span style="font-family:var(--font-mono);">${p.cas}</span>`)}
              ${row('HS Code', p => `<span style="font-family:var(--font-mono);">${p.hs}</span>`)}
              ${row('Physical Form', p => p.form)}
              ${row('Packaging', p => p.pack)}
              ${row('Applications', p => p.apps || '—')}
              ${row('Full Specs', p => `<a href="/products/${p.slug}" class="btn btn-outline btn-sm" style="padding:0.3rem 0.7rem;font-size:0.74rem;">View TDS →</a>`)}
            </tbody>
          </table>
        </div>
      `;
    }
  })();

  // ── 4. /plant Interactive 4-Stage Refinery Showcase Tabs ─────────────────
  document.querySelectorAll('[data-refinery-showcase]').forEach((wrap) => {
    const tabs = wrap.querySelectorAll('.refinery-tab[data-stage]');
    const panels = wrap.querySelectorAll('.refinery-panel[data-stage-panel]');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const st = tab.getAttribute('data-stage');
        tabs.forEach(t => {
          const on = t === tab;
          t.classList.toggle('active', on);
          t.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        panels.forEach(p => {
          p.style.display = p.getAttribute('data-stage-panel') === st ? 'grid' : 'none';
        });
      });
    });
  });

})();
