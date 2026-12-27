function getAppointmentSectionHTML() {
    return `
    <div id="section-appointment" class="section-view">
        <div class="card" style="max-width: 600px; margin: 0 auto; padding: 2.5rem;">

            <h2 style="margin-bottom: 1.5rem; text-align: center; color: var(--primary-dark);">
                <i class="fa-solid fa-calendar-check"></i> Book Clinic Appointment
            </h2>

            <form id="appointment-form" onsubmit="handleBooking(event)">

                <div class="form-group">
                    <label>Full Name</label>
                    <input type="text" id="pat-name"
                        placeholder="Enter patient full name" required>
                </div>

                <div class="form-group">
                    <label>Select Doctor & Specialty</label>
                    <select id="doc-select" required>
                        <option value="">Loading doctors...</option>
                    </select>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">

                    <div class="form-group">
                        <label>Appointment Date</label>
                        <input type="date" id="appointment-date" required>
                    </div>

                    <div class="form-group">
                        <label>Preferred Time Slot</label>
                        <select id="appointment-time" required>
                            <option value="09:00">9:00 AM - 9:30 AM</option>
                            <option value="09:30">9:30 AM - 10:00 AM</option>
                            <option value="10:00">10:00 AM - 10:30 AM</option>
                            <option value="10:30">10:30 AM - 11:00 AM</option>
                            <option value="11:00">11:00 AM - 11:30 AM</option>
                            <option value="11:30">11:30 AM - 12:00 PM</option>
                            <option value="12:00">12:00 PM - 12:30 PM</option>
                            <option value="12:30">12:30 PM - 1:00 PM</option>
                        </select>
                    </div>

                </div>

                <div id="booking-message"
                    role="status"
                    style="margin-top: 1rem; text-align: center;">
                </div>

                <button type="submit" id="booking-btn"
                    class="btn-primary"
                    style="width: 100%; margin-top: 1rem; padding: 0.8rem;">
                    Confirm & Generate Token
                </button>

            </form>
        </div>
    </div>
    `;
}


// Set minimum appointment date to today
function setAppointmentMinimumDate() {
    const dateInput = document.getElementById('appointment-date');

    if (!dateInput) return;

    const today = new Date();
    const localDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0')
    ].join('-');

    dateInput.min = localDate;
}


// Load logged-in patient's name
async function loadPatientBookingDetails() {
    try {
        const { data: { session }, error: sessionError } =
            await supabaseClient.auth.getSession();

        if (sessionError) throw sessionError;

        if (!session) return;

        const { data, error } = await supabaseClient
            .from('profiles')
            .select('full_name')
            .eq('id', session.user.id)
            .single();

        if (error) throw error;

        const nameInput = document.getElementById('pat-name');

        if (nameInput && data) {
            nameInput.value = data.full_name || '';
        }

    } catch (error) {
        console.error('Patient details error:', error);
    }
}


// Handle appointment booking
async function handleBooking(event) {
    event.preventDefault();

    const doctorId = document.getElementById('doc-select').value;
    const appointmentDate = document.getElementById('appointment-date').value;
    const appointmentTime = document.getElementById('appointment-time').value;

    const message = document.getElementById('booking-message');
    const button = document.getElementById('booking-btn');

    message.textContent = '';

    if (!doctorId || !appointmentDate || !appointmentTime) {
        message.style.color = 'red';
        message.textContent = 'Please complete all appointment details.';
        return;
    }

    const today = new Date();
    const localToday = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0')
    ].join('-');

    if (appointmentDate < localToday) {
        message.style.color = 'red';
        message.textContent = 'Please select today or a future date.';
        return;
    }

    button.disabled = true;
    button.textContent = 'Booking...';

    try {
        const { data: { session }, error: sessionError } =
            await supabaseClient.auth.getSession();

        if (sessionError) throw sessionError;

        if (!session) {
            throw new Error('Please log in again.');
        }

        const { data: token, error } = await supabaseClient.rpc(
            'book_appointment',
            {
                p_doctor_id: doctorId,
                p_appointment_date: appointmentDate,
                p_appointment_time: appointmentTime
            }
        );

        if (error) throw error;

        message.style.color = 'green';
        message.innerHTML = `
            <h3>Appointment Booked Successfully!</h3>
            <p>Your Token Number: <strong>#${token}</strong></p>
            <p>Please arrive at the clinic on your scheduled date.</p>
        `;

        document.getElementById('appointment-form').reset();

        setAppointmentMinimumDate();

        loadPatientBookingDetails();

    } catch (error) {
        console.error('Appointment booking error:', error);

        message.style.color = 'red';
        message.textContent =
            error.message || 'Unable to book appointment. Please try again.';

    } finally {
        button.disabled = false;
        button.textContent = 'Confirm & Generate Token';
    }
}
