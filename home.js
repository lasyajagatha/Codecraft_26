function getHomeSectionHTML() {
    return `
    <div id="section-home" class="section-view">
        <section class="hero">
            <h1 data-i18n="hero_title">Book Track Care</h1>
           <p data-i18n="hero_desc">
    We don't just manage appointments—we manage the patient's entire clinic journey.
</p>
            <div class="hero-actions">
                <button class="btn-primary" onclick="switchSection('appointment')">Book Appointment</button>
                <button class="btn-secondary" onclick="scrollToFeatures()"><span data-i18n="explore_btn">Explore More</span> <i class="fa-solid fa-arrow-down"></i></button>
            </div>
        </section>
    <div class="card" style="margin-bottom: 1.5rem;">
    <h2 id="patient-welcome">
        Welcome to SwasthyaSync!
    </h2>
    <p style="color: var(--text-muted);">
        Your clinic journey starts here.
    </p>
</div>
        <!-- Key Features Section (Destination for Explore More) -->
        <div id="key-features" style="margin-top: 3rem;">
            <h2 style="text-align: center; margin-bottom: 1.5rem;">Key System Features</h2>
            <div class="grid-cards">
                <div class="card" onclick="switchSection('doctors')" style="cursor: pointer;">
                    <i class="fa-solid fa-user-doctor fa-2x" style="color:var(--primary); margin-bottom: 0.8rem;"></i>
                    <h3>Qualified Doctors</h3>
                    <p style="color:var(--text-muted); margin-top: 0.5rem;">Browse specialist doctors, view schedules, and book direct consultations.</p>
                </div>
                <div class="card" onclick="switchSection('tracking')" style="cursor: pointer;">
                    <i class="fa-solid fa-people-line fa-2x" style="color:var(--primary); margin-bottom: 0.8rem;"></i>
                    <h3>Live Token Tracking</h3>
                    <p style="color:var(--text-muted); margin-top: 0.5rem;">Monitor real-time queue movement to avoid clinic overcrowding and interference.</p>
                </div>
                <div class="card" onclick="switchSection('reminders')" style="cursor: pointer;">
                    <i class="fa-solid fa-bell fa-2x" style="color:var(--primary); margin-bottom: 0.8rem;"></i>
                    <h3>Smart Reminders</h3>
                    <p style="color:var(--text-muted); margin-top: 0.5rem;">Never miss a dose or an appointment with automated timely alerts.</p>
                </div>
            </div>
        </div>

        <!-- Contact Us Section -->
        <div style="margin-top: 4rem; background: white; padding: 2.5rem; border-radius: 12px; border: 1px solid var(--border-color);">
            <h2 style="margin-bottom: 1rem;" data-i18n="contact_title">Contact Us</h2>
            <form onsubmit="event.preventDefault(); alert('Message sent successfully!');">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                    <div class="form-group">
                        <label>Your Name</label>
                        <input type="text" placeholder="Enter your name" required>
                    </div>
                    <div class="form-group">
                        <label>Email Address</label>
                        <input type="email" placeholder="Enter your email" required>
                    </div>
                </div>
                <div class="form-group">
                    <label>Message</label>
                    <textarea rows="4" placeholder="How can we help you?"></textarea>
                </div>
                <button type="submit" class="btn-primary" data-i18n="send_msg">Send Message</button>
            </form>
        </div>
    </div>
    `;
}


function scrollToFeatures() {
    const features = document.getElementById('key-features');

    if (features) {
        features.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}
async function loadPatientWelcome() {
    const welcome = document.getElementById('patient-welcome');

    if (!welcome) return;

    try {
        const { data: { session }, error: sessionError } =
            await supabaseClient.auth.getSession();

        if (sessionError) throw sessionError;

        if (!session) {
            welcome.textContent = 'Welcome to SwasthyaSync!';
            return;
        }

        const { data: profile, error } = await supabaseClient
            .from('profiles')
            .select('full_name, role')
            .eq('id', session.user.id)
            .single();

        if (error) throw error;

        if (profile.role === 'patient') {
            welcome.textContent = `Welcome, ${profile.full_name}!`;
        }

    } catch (error) {
        console.error('Welcome message error:', error);
        welcome.textContent = 'Welcome to SwasthyaSync!';
    }
}