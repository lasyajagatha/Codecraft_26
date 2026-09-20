document.addEventListener("DOMContentLoaded", () => {
    const session = JSON.parse(localStorage.getItem('swasthya_session'));
    if (!session || !session.loggedIn) {
        window.location.href = 'login.html';
        return;
    }
});
const translations = {
    en: {
        nav_home: "Home",
        nav_about: "About Us",
        nav_doctors: "Doctors",
        nav_reminders: "Reminders",
        nav_tracking: "Live Tracking",
        btn_book: "Book Appointment",
        hero_title: "Smart Clinic Appointments & Queue Interference Prevention",
        hero_desc: "Say goodbye to long waiting hours at clinics. Track live tokens, schedule consultations, and manage your health seamlessly.",
        explore_btn: "Explore More",
        contact_title: "Contact Us",
        send_msg: "Send Message"
    },
    te: {
        nav_home: "హోమ్",
        nav_about: "మా గురించి",
        nav_doctors: "వైద్యులు",
        nav_reminders: "రిమైండర్‌లు",
        nav_tracking: "లైవ్ ట్రాకింగ్",
        btn_book: "అపాయింట్‌మెంట్ బుక్ చేయండి",
        hero_title: "స్మార్ట్ క్లినిక్ అపాయింట్‌మెంట్‌లు & క్యూ మేనేజ్‌మెంట్",
        hero_desc: "క్లినిక్‌లలో ఎక్కువ సమయం వేచి ఉండాల్సిన అవసరం లేదు. లైవ్ టోకెన్‌లను ట్రాక్ చేయండి మరియు మీ అపాయింట్‌మెంట్‌లను నిర్వహించండి.",
        explore_btn: "మరిన్ని వివరాలు",
        contact_title: "మమ్మల్ని సంప్రదించండి",
        send_msg: "संदేశం పంపండి"
    }
};

let currentLang = 'en';
document.addEventListener("DOMContentLoaded", () => {
    loadAllSections();
    setupNavigation();
    setupLanguageToggle();
});

// Load section partial views into the main container
function loadAllSections() {
    const mainContainer = document.getElementById('main-container');
    mainContainer.innerHTML = `
        ${getHomeSectionHTML()}
        ${getAboutSectionHTML()}
        ${getDoctorsSectionHTML()}
        ${getRemindersSectionHTML()}
        ${getLiveTrackingSectionHTML()}
        ${getAppointmentSectionHTML()}
    `;
    switchSection('home');
}

function setupNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const target = item.getAttribute('data-target');
            switchSection(target);
            document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
        });
    });
}

function switchSection(sectionId) {
    document.querySelectorAll('.section-view').forEach(sec => sec.classList.remove('active'));
    const targetSec = document.getElementById(`section-${sectionId}`);
    if (targetSec) targetSec.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setupLanguageToggle() {
    const btn = document.getElementById('lang-toggle-btn');
    btn.addEventListener('click', () => {
        currentLang = currentLang === 'en' ? 'te' : 'en';
        document.getElementById('lang-text').innerText = currentLang === 'en' ? 'తెలుగు' : 'English';
        updateTranslations();
    });
}

function updateTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[currentLang][key]) {
            el.innerText = translations[currentLang][key];
        }
    });
}
// --- ADD THIS FUNCTION IN script.js ---
function handleLogout() {
    localStorage.removeItem('swasthya_session');
    window.location.href = 'login.html';
}
document.addEventListener("DOMContentLoaded", () => {
    // 1. Guard check: Redirect to login if session doesn't exist
    const session = JSON.parse(localStorage.getItem('swasthya_session'));
    if (!session || !session.loggedIn) {
        window.location.href = 'login.html';
        return;
    }

    // 2. If session belongs to a doctor accessing index.html, redirect them to their dashboard
    if (session.role === 'doctor') {
        window.location.href = 'doctor-dashboard.html';
        return;
    }

    // 3. Populate Patient Profile Details dynamically
    if (session.role === 'patient') {
        const nameEl = document.getElementById('prof-name-val');
        const contactEl = document.getElementById('prof-contact-val');
        const emailEl = document.getElementById('prof-email-val');

        if (nameEl) nameEl.innerText = session.name;
        if (contactEl) contactEl.innerText = session.contact;
        if (emailEl) emailEl.innerText = session.email;
    }
});

// Logout function to clear session and redirect back to login page
function handleLogout() {
    localStorage.removeItem('swasthya_session');
    window.location.href = 'login.html';
}