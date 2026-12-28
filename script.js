// Skål International Mujeres Puerto Morelos - JavaScript

document.addEventListener('DOMContentLoaded', () => {
    // Mobile menu toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            mobileMenuBtn.classList.toggle('active');
        });

        // Close menu when clicking a link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                mobileMenuBtn.classList.remove('active');
            });
        });
    }

    // Header scroll effect
    const header = document.querySelector('.main-header');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;

        if (currentScroll > 100) {
            header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.15)';
        } else {
            header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
        }

        lastScroll = currentScroll;
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Form submission handling
    const contactForm = document.querySelector('.contact-form form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Gracias por tu mensaje. Nos pondremos en contacto contigo pronto.');
            contactForm.reset();
        });
    }

    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Animate sections on scroll
    document.querySelectorAll('section').forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(section);
    });

    // Don't animate hero section
    const hero = document.querySelector('.hero');
    if (hero) {
        hero.style.opacity = '1';
        hero.style.transform = 'translateY(0)';
    }

    // Don't animate page header
    const pageHeader = document.querySelector('.page-header');
    if (pageHeader) {
        pageHeader.style.opacity = '1';
        pageHeader.style.transform = 'translateY(0)';
    }

    initRsvpForm();
    initContactForm();

    console.log('Skål International Mujeres Puerto Morelos - Website loaded');
});

const FORMS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzBkUBFLg3y_faTZGcoQ1qyZQIKY5hB0KLWQ6TQhrfkk4xSxfQbeZcRG5Ps2usnrNs/exec';

const TURNSTILE_SITE_KEY = '0x4AAAAAAHGQ76PLPlurJmZM';

// Adds the Cloudflare check above the form's submit button. Returns a reset function.
function addTurnstile(form) {
    const box = document.createElement('div');
    box.style.marginBottom = '20px';
    form.querySelector('button[type="submit"]').before(box);
    let widget;
    const render = () => {
        widget = window.turnstile.render(box, { sitekey: TURNSTILE_SITE_KEY, language: 'es', size: 'flexible' });
    };
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onload = render;
    document.head.appendChild(script);
    return () => { if (widget !== undefined) window.turnstile.reset(widget); };
}

// Sends the form to the Google script, which checks Turnstile and saves to the sheet.
function sendForm(form, formulario) {
    const data = new URLSearchParams(new FormData(form));
    if (!data.get('cf-turnstile-response')) return Promise.reject(new Error('captcha'));
    data.set('formulario', formulario);
    return fetch(FORMS_SCRIPT_URL, { method: 'POST', body: data })
        .then(response => response.json())
        .then(result => { if (!result.ok) throw new Error('rejected'); });
}

function errorText(error) {
    return error.message === 'captcha'
        ? 'Completa la verificación de seguridad y vuelve a enviar.'
        : 'Hubo un error. Por favor intenta de nuevo o contáctanos directamente.';
}

function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const resetTurnstile = addTurnstile(form);
    const message = document.getElementById('form-message');

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const button = form.querySelector('button[type="submit"]');
        const label = button.textContent;
        button.textContent = 'Enviando...';
        button.disabled = true;

        sendForm(form, 'contacto')
            .then(() => {
                message.style.color = '#27ae60';
                message.textContent = '¡Gracias! Recibimos tu mensaje.';
                form.reset();
            })
            .catch(error => {
                message.style.color = '#e74c3c';
                message.textContent = errorText(error);
            })
            .finally(() => {
                message.style.display = 'block';
                resetTurnstile();
                button.textContent = label;
                button.disabled = false;
            });
    });
}

function isEventPast(eventDate) {
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Cancun' }).format(new Date());
    return today > eventDate;
}

function closeRsvpForm(form) {
    form.style.display = 'none';

    const container = form.closest('.rsvp-form-container');
    if (!container || container.querySelector('.rsvp-closed-message')) return;

    const closedMessage = document.createElement('p');
    closedMessage.className = 'rsvp-closed-message';
    closedMessage.textContent = 'El periodo de confirmación para este evento ha finalizado.';
    container.appendChild(closedMessage);
}

function initRsvpForm() {
    const form = document.getElementById('rsvp-form');
    if (!form) return;

    const eventDate = form.dataset.eventDate;
    if (eventDate && isEventPast(eventDate)) {
        closeRsvpForm(form);
        return;
    }

    const resetTurnstile = addTurnstile(form);
    const tipoAsistencia = document.querySelectorAll('input[name="tipo_asistencia"]');
    const guestFields = document.getElementById('guest-fields');
    const guestInputs = guestFields ? guestFields.querySelectorAll('input') : [];
    const formMessage = document.getElementById('form-message');

    tipoAsistencia.forEach(radio => {
        radio.addEventListener('change', function() {
            if (this.value === 'con_invitado') {
                guestFields.classList.add('visible');
                guestInputs.forEach(input => input.required = true);
            } else {
                guestFields.classList.remove('visible');
                guestInputs.forEach(input => {
                    input.required = false;
                    input.value = '';
                });
            }
        });
    });

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        if (eventDate && isEventPast(eventDate)) {
            closeRsvpForm(form);
            return;
        }

        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Enviando...';
        submitBtn.disabled = true;

        sendForm(form, 'rsvp')
        .then(() => {
            formMessage.style.display = 'block';
            formMessage.style.color = '#27ae60';
            formMessage.textContent = '¡Gracias! Tu asistencia ha sido confirmada. Te enviaremos más detalles pronto.';
            form.reset();
            guestFields.classList.remove('visible');
            guestInputs.forEach(input => input.required = false);
        })
        .catch(error => {
            formMessage.style.display = 'block';
            formMessage.style.color = '#e74c3c';
            formMessage.textContent = errorText(error);
        })
        .finally(() => {
            resetTurnstile();
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        });
    });
}
