function getDoctorsSectionHTML() {
    return `
    <div id="section-doctors" class="section-view">
        <h2>Our Specialist Doctors</h2>
        <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Browse our experienced practitioners and book consultation slots instantly.</p>
        
        <div class="form-group" style="max-width: 400px; margin-bottom: 1.5rem;">
            <input type="text" id="doctor-search" placeholder="Search doctor by name or specialty..." oninput="filterDoctors()">
        </div>

        <div class="grid-cards" id="doctors-grid">
            <p>Loading doctors...</p>
        </div>
    </div>
    `;
}

function filterDoctors() {
    const searchInput = document.getElementById('doctor-search');

    if (!searchInput) return;

    const query = searchInput.value.toLowerCase().trim();

    document.querySelectorAll('.doc-card').forEach(card => {
        const doctorDetails = card.textContent.toLowerCase();

        card.style.display = doctorDetails.includes(query)
            ? 'block'
            : 'none';
    });
}