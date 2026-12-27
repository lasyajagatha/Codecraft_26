function getRemindersSectionHTML() {
    return `
    <div id="section-reminders" class="section-view">
        <h2>Clinic & Medication Reminders</h2>

        <p style="color: var(--text-muted); margin-bottom: 1.5rem;">
            Never miss your scheduled appointments or prescription intake.
        </p>

        <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 2rem;">

            <div class="card">
                <h3>Add New Reminder</h3>

                <form id="reminder-form" onsubmit="addReminder(event)" style="margin-top: 1rem;">

                    <div class="form-group">
                        <label>Reminder Title</label>
                        <input type="text" id="rem-title"
                        placeholder="Enter reminder title" required>
                    </div>

                    <div class="form-group">
                        <label>Time</label>
                        <input type="time" id="rem-time" required>
                    </div>

                    <button type="submit" class="btn-primary" style="width: 100%;">
                        Set Reminder
                    </button>

                </form>
            </div>

            <div class="card">
                <h3>Active Reminders</h3>

                <div id="reminders-list"
                style="margin-top: 1rem; display: flex; flex-direction: column; gap: 0.8rem;">
                    <p style="color: var(--text-muted);">
                        Loading reminders...
                    </p>
                </div>

            </div>
        </div>
    </div>
    `;
}


// Load saved reminders
function loadReminders() {

    const list = document.getElementById('reminders-list');

    if (!list) return;

    const reminders = JSON.parse(
        localStorage.getItem('swasthya_reminders') || '[]'
    );

    list.innerHTML = '';

    if (reminders.length === 0) {
        list.textContent = 'No reminders added yet.';
        return;
    }

    reminders.forEach(reminder => {

        const item = document.createElement('div');

        item.style.cssText =
            'padding: 0.8rem; background: #f1f5f9; border-radius: 6px; display: flex; justify-content: space-between; align-items: center;';

        const details = document.createElement('div');

        const title = document.createElement('strong');
        title.textContent = reminder.title;

        const time = document.createElement('div');
        time.style.cssText =
            'font-size: 0.85rem; color: var(--text-muted);';

        time.textContent = `Scheduled at ${reminder.time}`;

        details.append(title, time);

        const status = document.createElement('span');
        status.style.cssText =
            'color: var(--success); font-weight: 600; font-size: 0.9rem;';

        status.textContent = 'Active';

        item.append(details, status);

        list.appendChild(item);
    });
}


// Add new reminder
function addReminder(e) {

    e.preventDefault();

    const title = document.getElementById('rem-title').value.trim();
    const time = document.getElementById('rem-time').value;

    if (!title || !time) return;

    const reminders = JSON.parse(
        localStorage.getItem('swasthya_reminders') || '[]'
    );

    reminders.push({
        title: title,
        time: time
    });

    localStorage.setItem(
        'swasthya_reminders',
        JSON.stringify(reminders)
    );

    loadReminders();

    document.getElementById('reminder-form').reset();

    alert('Reminder successfully added!');
}