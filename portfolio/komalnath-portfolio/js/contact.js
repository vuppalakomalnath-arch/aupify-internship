import { PROFILE } from '../data/profile.js';

/**
 * Contact Form Validation & Submission Handling
 * - Starts completely empty with zero errors visible on load
 * - Validates only after interaction (blur) or on form submission
 * - Clears error state immediately during input once resolved
 * - Includes hidden honeypot spam protection
 */
export function initContact() {
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('contact-feedback');
  const submitBtn = document.getElementById('contact-submit');
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const honeypot = document.getElementById('contact-website');

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(PROFILE.email);
        copyEmailBtn.textContent = 'COPIED';
        setTimeout(() => {
          copyEmailBtn.textContent = 'COPY';
        }, 2000);
      } catch {
        window.location.href = `mailto:${PROFILE.email}`;
      }
    });
  }

  if (!form) return;

  const dirtyFields = new WeakMap();
  const controls = Array.from(form.querySelectorAll('input:not([name="_gotcha"]), textarea'));

  function linkError(control, showError) {
    const errorId = control.dataset.error;
    if (!errorId) return;
    const errorEl = document.getElementById(errorId);
    if (errorEl) errorEl.hidden = !showError;

    const describedBy = (control.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);

    if (showError) describedBy.push(errorId);
    if (describedBy.length > 0) {
      control.setAttribute('aria-describedby', describedBy.join(' '));
    } else {
      control.removeAttribute('aria-describedby');
    }
  }

  // Ensure initial clean state on page load (no premature error state)
  controls.forEach((control) => {
    control.value = '';
    control.classList.remove('user-invalid-fallback', 'user-valid-fallback');
    control.removeAttribute('aria-invalid');
    linkError(control, false);
  });
  if (feedback) feedback.hidden = true;

  function validateField(control) {
    const valid = control.checkValidity();
    control.classList.toggle('user-invalid-fallback', !valid);
    control.classList.toggle('user-valid-fallback', valid);
    control.setAttribute('aria-invalid', valid ? 'false' : 'true');
    linkError(control, !valid);
    return valid;
  }

  controls.forEach((control) => {
    control.addEventListener('input', () => {
      dirtyFields.set(control, true);
      if (control.getAttribute('aria-invalid') === 'true') {
        validateField(control);
      }
    });

    control.addEventListener('blur', () => {
      if (dirtyFields.get(control) || control.value.trim() !== '') {
        validateField(control);
      }
    });
  });

  function showFeedback(type, message, mailtoHref = '') {
    if (!feedback) return;
    feedback.className = `form-feedback is-${type}`;
    feedback.replaceChildren();

    const p = document.createElement('p');
    p.textContent = message;
    feedback.appendChild(p);

    if (mailtoHref) {
      const actions = document.createElement('div');
      actions.className = 'form-feedback-actions';

      const mailLink = document.createElement('a');
      mailLink.href = mailtoHref;
      mailLink.className = 'btn-square btn-ink';
      mailLink.textContent = 'OPEN IN EMAIL CLIENT';
      actions.appendChild(mailLink);
      feedback.appendChild(actions);
    }

    feedback.hidden = false;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    // Reject automated bot submissions silently if honeypot was filled
    if (honeypot && honeypot.value.trim() !== '') {
      return;
    }

    let firstInvalid = null;
    controls.forEach((control) => {
      dirtyFields.set(control, true);
      const ok = validateField(control);
      if (!ok && !firstInvalid) firstInvalid = control;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      showFeedback('error', 'Please review the highlighted fields before submitting.');
      return;
    }

    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const subject = form.elements.subject.value.trim();
    const message = form.elements.message.value.trim();

    if (!PROFILE.contactEndpoint) {
      const mailtoHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
        `[Portfolio] ${subject}`
      )}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;

      showFeedback(
        'info',
        `Direct form submission requires a configured form endpoint in data/profile.js. Your message is validated and ready to send via your email client to ${PROFILE.email}.`,
        mailtoHref
      );
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'SENDING...';
    }

    try {
      const response = await fetch(PROFILE.contactEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ name, email, subject, message }),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      form.reset();
      controls.forEach((c) => {
        c.classList.remove('user-valid-fallback', 'user-invalid-fallback');
        c.removeAttribute('aria-invalid');
        linkError(c, false);
      });
      showFeedback('success', 'Your message has been sent. Thank you for reaching out.');
    } catch {
      showFeedback(
        'error',
        `Unable to submit through the form endpoint right now. Please email ${PROFILE.email} directly.`
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'SEND MESSAGE';
      }
    }
  });
}
