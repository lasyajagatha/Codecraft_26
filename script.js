document.addEventListener("DOMContentLoaded", async () => {
    try {
        const { data: { session }, error } =
            await supabaseClient.auth.getSession();

        if (error || !session) {
            window.location.href = 'login.html';
            return;
        }

        const { data: profile, error: profileError } =
            await supabaseClient
                .from('profiles')
                .select('role')
                .eq('id', session.user.id)
                .single();

        if (profileError || !profile || profile.role !== 'patient') {
            await supabaseClient.auth.signOut();
            localStorage.removeItem('swasthya_session');
            window.location.href = 'login.html';
            return;
        }

    } catch (error) {
        console.error('Session verification failed:', error);
        window.location.href = 'login.html';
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
function getAppointmentHistorySectionHTML() {
    return `
    <div id="section-history" class="section-view">
        <h2>Appointment History</h2>
        <p style="color: var(--text-muted); margin-bottom: 20px;">
            View all your previous and upcoming appointments.
        </p>

        <div class="card">
            <div id="appointment-history-list">
                <p>Loading appointment history...</p>
            </div>
        </div>
    </div>
    `;
}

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
        ${getAppointmentHistorySectionHTML()}
    `;

    switchSection('home');

    // Patient dashboard data
    loadPatientWelcome();
    loadPatientTracking();
    loadAppointmentHistory();

    // Appointment initialization
    setAppointmentMinimumDate();
    loadPatientBookingDetails();

    // Existing data loading
    loadReminders();
    loadDoctorsFromAPI();
    loadDoctorsForAppointment();

    // Refresh patient tracking every 5 seconds
    setInterval(() => {
        loadPatientTracking();
    }, 5000);

    console.log("All patient dashboard sections loaded.");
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
    document.querySelectorAll('.section-view').forEach(sec => {
        sec.classList.remove('active');
    });

    const targetSec = document.getElementById(`section-${sectionId}`);
    
    if (sectionId === 'appointment') {
    console.log("Appointment element:", targetSec);
    console.log("Parent element:", targetSec?.parentElement);
    console.log("Appointment HTML:", targetSec?.outerHTML);
    console.log("Appointment children:", targetSec?.children.length);
}

    console.log("Requested section:", sectionId);
    console.log("Target found:", targetSec);

    if (targetSec) {
    targetSec.classList.add('active');

    console.log("Appointment content:", targetSec.innerHTML);
    console.log("Display:", window.getComputedStyle(targetSec).display);
    console.log("Height:", targetSec.getBoundingClientRect().height);
}

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setupLanguageToggle() {
    const btn = document.getElementById('lang-toggle-btn');
    const langText = document.getElementById('lang-text');

    if (!btn || !langText) {
        return;
    }

    btn.addEventListener('click', () => {
        currentLang = currentLang === 'en' ? 'te' : 'en';

        langText.innerText =
            currentLang === 'en' ? 'తెలుగు' : 'English';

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

async function loadDoctorsFromAPI() {
    const doctorsGrid = document.getElementById('doctors-grid');

    if (!doctorsGrid) return;

    try {
        const response = await fetch('https://swasthyasync-backend-kxpo.onrender.com/doctors');

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.error || 'Unable to load doctors');
        }

        doctorsGrid.innerHTML = '';

        if (result.doctors.length === 0) {
            doctorsGrid.innerHTML = '<p>No doctors available currently.</p>';
            return;
        }

        result.doctors.forEach(doctor => {
            const card = document.createElement('div');
            card.className = 'card doc-card';

            const specialty = document.createElement('p');
            specialty.style.color = 'var(--primary)';
            specialty.style.fontWeight = '500';
            specialty.textContent =
                `${doctor.specialty} (${doctor.qualification || 'Qualification not provided'})`;

            const duration = document.createElement('p');
            duration.style.color = 'var(--text-muted)';
            duration.style.fontSize = '0.9rem';
            duration.style.marginTop = '0.5rem';
            duration.textContent =
                `Consultation duration: ${doctor.consultation_duration} minutes`;

            const button = document.createElement('button');
            button.className = 'btn-primary';
            button.style.marginTop = '1rem';
            button.style.width = '100%';
            button.textContent = 'Book Consultation';
            button.addEventListener('click', () => {
                switchSection('appointment');
            });

            card.append(specialty, duration, button);
            doctorsGrid.appendChild(card);
        });

    } catch (error) {
        console.error('Doctor loading error:', error);
        doctorsGrid.textContent =
            'Unable to load doctors. Please try again later.';
    }
}
async function loadDoctorsForAppointment() {
    const doctorSelect = document.getElementById('doc-select');

    if (!doctorSelect) return;

    try {
        const response = await fetch('https://swasthyasync-backend-kxpo.onrender.com/doctors');

        if (!response.ok) {
            throw new Error('Unable to fetch doctors');
        }

        const result = await response.json();

        doctorSelect.innerHTML =
            '<option value="">Select a doctor</option>';

        result.doctors.forEach(doctor => {
            const option = document.createElement('option');

            option.value = doctor.id;
            option.textContent =
                `${doctor.specialty} (${doctor.qualification || 'Qualification not provided'})`;

            doctorSelect.appendChild(option);
        });

    } catch (error) {
        console.error('Doctor dropdown error:', error);

        doctorSelect.innerHTML =
            '<option value="">Unable to load doctors</option>';
    }
}
async function handleLogout() {
    try {
        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            console.error("Patient logout error:", error);
            alert("Unable to logout. Please try again.");
            return;
        }

        localStorage.removeItem('swasthya_session');

        window.location.href = 'login.html';

    } catch (error) {
        console.error("Unexpected logout error:", error);
        alert("Something went wrong during logout.");
    }
}


async function loadAppointmentHistory() {
    const container = document.getElementById(
        'appointment-history-list'
    );

    if (!container) return;

    container.textContent = 'Loading appointments...';

    try {
        // Get logged-in patient
        const {
            data: { user },
            error: authError
        } = await supabaseClient.auth.getUser();

        if (authError) throw authError;

        if (!user) {
            container.textContent = 'Please log in again.';
            return;
        }

        // Fetch appointments from Supabase
        const { data, error } = await supabaseClient
            .from('appointments')
            .select(`
                appointment_date,
                appointment_time,
                token_number,
                status,
                doctors (
                    specialty
                )
            `)
            .eq('patient_id', user.id)
            .order('appointment_date', {
                ascending: false
            });

        if (error) throw error;

        // No appointments
        if (!data || data.length === 0) {
            container.textContent = 'No appointments found.';
            return;
        }

        // Clear previous history
        container.replaceChildren();

        // Display appointments
        data.forEach(appointment => {

            const card = document.createElement('div');

            card.style.cssText = `
                padding: 15px;
                margin-bottom: 12px;
                border: 1px solid #e2e8f0;
                border-radius: 8px;
            `;

            const details = document.createElement('p');

            details.textContent =
                `Token #${appointment.token_number} | ` +
                `${appointment.doctors?.specialty || 'Doctor information unavailable'} | ` +
                `${appointment.appointment_date} | ` +
                `${appointment.appointment_time}`;

            const status = document.createElement('p');

            status.style.marginTop = '8px';

            status.textContent =
                `Status: ${(appointment.status || 'unknown').toUpperCase()}`;

            card.appendChild(details);
            card.appendChild(status);

            container.appendChild(card);
        });

    } catch (error) {

        console.error('Appointment history error:', error);

        container.textContent =
            'Unable to load appointment history.';
    }
}
