

function getLiveTrackingSectionHTML() {
    return `
    <div id="section-tracking" class="section-view">

        <h2>Live Token & Queue Tracking</h2>

        <p style="color: var(--text-muted); margin-bottom: 1.5rem;">
            Monitor your clinic queue and check your estimated waiting time.
        </p>

        <!-- PATIENT NOTIFICATION -->

        <div id="patient-notification"
             style="display:none;
                    padding:15px;
                    margin-bottom:20px;
                    border-radius:10px;
                    font-weight:600;">
        </div>


        <div style="display:grid;
                    grid-template-columns:repeat(auto-fit,minmax(280px,1fr));
                    gap:1.5rem;
                    margin-bottom:2rem;">

            <!-- CURRENT TOKEN -->

            <div class="card"
                 style="text-align:center;
                        background:linear-gradient(135deg,#f0fdf4 0%,#dcfce7 100%);">

                <h3 style="color:var(--success);">
                    Currently Serving Token
                </h3>

                <div id="current-token"
                     style="font-size:3.5rem;
                            font-weight:bold;
                            color:#15803d;
                            margin:1rem 0;">
                    --
                </div>

                <p style="color:var(--text-muted);">
                    Currently being served
                </p>

            </div>


            <!-- ASSIGNED TOKEN -->

            <div class="card"
                 style="text-align:center;
                        background:linear-gradient(135deg,#e0f2fe 0%,#bae6fd 100%);">

                <h3>Your Assigned Token</h3>

                <div id="assigned-token"
                     style="font-size:3.5rem;
                            font-weight:bold;
                            color:var(--primary-dark);
                            margin:1rem 0;">
                    --
                </div>

                <p id="estimated-wait"
                   style="color:var(--text-muted);">
                    Waiting for appointment information
                </p>

            </div>

        </div>


        <!-- QUEUE STATUS -->

        <div class="card">

            <h3>Queue Status Breakdown</h3>

            <div id="queue-list"
                 style="margin-top:1rem;
                        display:flex;
                        flex-direction:column;
                        gap:0.5rem;">

                <p style="color:var(--text-muted);">
                    Queue information will appear here.
                </p>

            </div>


            <!-- CANCEL APPOINTMENT -->

            <button id="cancel-appointment-btn"
                    onclick="cancelPatientAppointment()"
                    style="margin-top:20px;
                           padding:12px 20px;
                           background:#dc2626;
                           color:white;
                           border:none;
                           border-radius:8px;
                           cursor:pointer;">

                Cancel Appointment

            </button>

        </div>

    </div>
    `;
}



// ==========================================
// NOTIFICATION FUNCTION
// ==========================================

let previousAppointmentStatus = {};

function showPatientNotification(message, type = "success") {

    const notification =
        document.getElementById('patient-notification');

    if (!notification) return;

    notification.style.display = 'block';

    if (type === "success") {

        notification.style.background = '#dcfce7';
        notification.style.color = '#166534';

    } else if (type === "warning") {

        notification.style.background = '#fef3c7';
        notification.style.color = '#92400e';

    } else {

        notification.style.background = '#fee2e2';
        notification.style.color = '#991b1b';

    }

    notification.textContent = message;

}



// ==========================================
// TRACKING DISPLAY FUNCTION
// ==========================================

function updateTracking(
    currentToken,
    assignedToken,
    consultationMinutes = 10
) {

    const currentElement =
        document.getElementById('current-token');

    const assignedElement =
        document.getElementById('assigned-token');

    const waitElement =
        document.getElementById('estimated-wait');

    const queueElement =
        document.getElementById('queue-list');


    if (!currentElement || !assignedElement ||
        !waitElement || !queueElement) {
        return;
    }


    if (
        !Number.isInteger(currentToken) ||
        !Number.isInteger(assignedToken) ||
        currentToken < 0 ||
        assignedToken < 1
    ) {

        currentElement.textContent = '--';
        assignedElement.textContent = '--';

        waitElement.textContent =
            'Valid appointment information is not available.';

        queueElement.textContent =
            'No queue information available.';

        return;
    }


    currentElement.textContent =
        `Token #${String(currentToken).padStart(2, '0')}`;

    assignedElement.textContent =
        `Token #${String(assignedToken).padStart(2, '0')}`;


    const peopleAhead =
        Math.max(0, assignedToken - currentToken - 1);

    const waitingMinutes =
        peopleAhead * consultationMinutes;


    waitElement.textContent =
        peopleAhead === 0
            ? 'You are next!'
            : `Estimated Wait: ~${waitingMinutes} minutes`;


    queueElement.replaceChildren();


    if (assignedToken <= currentToken) {

        const message = document.createElement('p');

        message.textContent =
            'Your token has already been reached or passed.';

        queueElement.appendChild(message);

        return;
    }


    for (
        let token = currentToken + 1;
        token < assignedToken;
        token++
    ) {

        const row = document.createElement('div');

        row.style.cssText = `
            display:flex;
            justify-content:space-between;
            gap:1rem;
            flex-wrap:wrap;
            padding:0.6rem;
            background:#f8fafc;
            border-radius:6px;
        `;


        const tokenLabel = document.createElement('span');

        tokenLabel.textContent =
            `Token #${String(token).padStart(2, '0')}`;


        const status = document.createElement('span');

        status.textContent = 'Waiting';


        row.append(tokenLabel, status);

        queueElement.appendChild(row);

    }


    const yourRow = document.createElement('div');

    yourRow.style.cssText = `
        display:flex;
        justify-content:space-between;
        gap:1rem;
        padding:0.6rem;
        background:#e0f2fe;
        border-radius:6px;
    `;

    yourRow.textContent =
        `Token #${String(assignedToken).padStart(2, '0')} - Your Appointment`;

    queueElement.appendChild(yourRow);

}



// ==========================================
// LOAD PATIENT TRACKING
// ==========================================



async function loadPatientTracking() {
    try {
        const { data: { user }, error: authError } =
            await supabaseClient.auth.getUser();

        if (authError || !user) {
            console.error("Patient not logged in");
            return;
        }

        // Fetch latest appointment and doctor's consultation duration
        const { data, error } = await supabaseClient
            .from('appointments')
            .select(`
                id,
                token_number,
                doctor_id,
                appointment_date,
                appointment_time,
                status,
                doctors (
                    consultation_duration
                )
            `)
            .eq('patient_id', user.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            console.log("No appointment found");
            return;
        }

        const currentStatus = (data.status || '').toLowerCase();

        // Notifications
        const previousStatus = previousAppointmentStatus[data.id];

        if (currentStatus !== previousStatus) {
            const messages = {
                booked: ['Your appointment has been booked successfully.', 'success'],
                confirmed: ['Your appointment has been confirmed.', 'success'],
                serving: ['Your token is being called! Please proceed to the doctor.', 'success'],
                completed: ['Your appointment has been completed successfully!', 'success'],
                cancelled: ['Your appointment has been cancelled.', 'warning']
            };

            if (messages[currentStatus]) {
                showPatientNotification(...messages[currentStatus]);
            }
        }

        previousAppointmentStatus[data.id] = currentStatus;

        // Display assigned token
        const tokenElement = document.getElementById('assigned-token');

        if (tokenElement) {
            tokenElement.textContent =
                `Token #${String(data.token_number).padStart(2, '0')}`;
        }

        // Fetch currently serving token
        const { data: servingToken, error: servingError } =
            await supabaseClient.rpc(
                'get_current_serving_token',
                {
                    p_doctor_id: data.doctor_id,
                    p_appointment_date: data.appointment_date
                }
            );

        if (servingError) throw servingError;

        const currentToken = Number(servingToken) || 0;

        const currentElement = document.getElementById('current-token');

        if (currentElement) {
            currentElement.textContent = currentToken > 0
                ? `Token #${String(currentToken).padStart(2, '0')}`
                : 'No patient being served';
        }

        // Stop waiting-time calculation for finished appointments
        const waitElement = document.getElementById('estimated-wait');

        if (currentStatus === 'completed') {
            if (waitElement) waitElement.textContent = 'Appointment Completed';
            return;
        }

        if (currentStatus === 'cancelled') {
            if (waitElement) waitElement.textContent = 'Appointment Cancelled';
            return;
        }

        if (currentStatus === 'serving') {
            if (waitElement) waitElement.textContent = 'Doctor is currently serving you!';
            return;
        }

        // Fetch actual patients ahead
        const { data: patientsAhead, error: queueError } =
            await supabaseClient.rpc(
                'get_patients_ahead',
                {
                    p_doctor_id: data.doctor_id,
                    p_appointment_date: data.appointment_date,
                    p_token_number: data.token_number
                }
            );

        if (queueError) throw queueError;

        const ahead = Number(patientsAhead) || 0;

        // Get doctor's actual consultation duration
        const consultationMinutes =
            Number(data.doctors?.consultation_duration) || 10;

        const waitingTime = ahead * consultationMinutes;

        // Display estimated waiting time
        if (waitElement) {
            waitElement.textContent = ahead === 0
                ? 'You are next! Estimated waiting time: 0 minutes'
                : `Estimated waiting time: approximately ${waitingTime} minutes`;
        }

        // Display queue position
        const queueElement = document.getElementById('queue-list');

        if (queueElement) {
            queueElement.replaceChildren();

            const position = document.createElement('p');
            position.textContent = `Patients ahead of you: ${ahead}`;

            const estimate = document.createElement('p');
            estimate.textContent =
                `Estimated waiting time: approximately ${waitingTime} minutes`;

            queueElement.append(position, estimate);
        }

    } catch (error) {
        console.error("Tracking error:", error);
    }
}

// ==========================================
// CANCEL PATIENT APPOINTMENT
// ==========================================

async function cancelPatientAppointment() {

    try {

        const confirmed = confirm(
            "Are you sure you want to cancel your appointment?"
        );


        if (!confirmed) return;


        const { data: { user }, error: authError } =
            await supabaseClient.auth.getUser();


        if (authError || !user) {

            alert("Please log in again.");

            return;
        }


        const { data: appointment, error: fetchError } =
            await supabaseClient
                .from('appointments')
                .select('id, status')
                .eq('patient_id', user.id)
                .in('status', ['booked', 'confirmed'])
                .order('created_at', { ascending: false })
                .limit(1)
                .maybeSingle();


        if (fetchError || !appointment) {

            alert("No cancellable appointment found.");

            return;
        }


        const { error } = await supabaseClient
            .from('appointments')
            .update({
                status: 'cancelled'
            })
            .eq('id', appointment.id);


        if (error) {

            alert(
                "Cancellation failed: " + error.message
            );

            return;
        }


        showPatientNotification(
            'Your appointment has been cancelled successfully.',
            'warning'
        );


        alert("Appointment cancelled successfully!");


        await loadPatientTracking();


    } catch (error) {

        console.error(
            "Cancellation error:",
            error
        );

        alert("Something went wrong.");

    }

}
