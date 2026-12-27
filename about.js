function getAboutSectionHTML() {
    return `
    <div id="section-about" class="section-view">
        <div class="card" style="padding: 2.5rem;">
            <h2 style="color: var(--primary-dark); margin-bottom: 1rem;">
                <i class="fa-solid fa-circle-info"></i> About SwasthyaSync
            </h2>

            <p style="line-height: 1.7; color: var(--text-muted); margin-bottom: 1.5rem;">
                SwasthyaSync is a Smart Clinic Appointment and Queue Management System designed to improve the entire patient experience. It helps clinics manage appointments, generate digital tokens, monitor live queues, and reduce unnecessary waiting through a centralized platform.
            </p>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-top: 2rem;">
                <div>
                    <h3 style="color: var(--primary); margin-bottom: 0.5rem;">
                        Our Mission
                    </h3>
                    <p style="color: var(--text-muted);">
                        To reduce clinic waiting times, simplify appointment management, and provide patients with a smoother and more organized healthcare experience.
                    </p>
                </div>

                <div>
                    <h3 style="color: var(--primary); margin-bottom: 0.5rem;">
                        Our Vision
                    </h3>
                    <p style="color: var(--text-muted);">
                        To make clinic operations more efficient through synchronized appointments, transparent queue tracking, and accessible digital healthcare services.
                    </p>
                </div>
            </div>
        </div>
    </div>
    `;
}