const studyCalendar = (() => {
    const KEY = "careerrise-calendar-v1";

   function isValidEvent(event) {

    return safeStorage.isObject(event) &&

        safeStorage.isText(event.id) &&

        safeStorage.isText(event.title) &&

        safeStorage.isDate(event.date) &&

        [
            "Study Session",
            "Revision",
            "Mock Test",
            "Exam",
            "Interview",
            "Deadline",
            "Personal"
        ].includes(event.type);
}

function read(key, fallback = []) {

    return safeStorage.loadArray(
        key,
        fallback,
        item => {

            if (!safeStorage.isObject(item)) {
                return false;
            }

            if (key === KEY) {
                return isValidEvent(item);
            }

            if (key === "careerrise-jobs-v1") {

                return safeStorage.isText(item.company) &&

                    safeStorage.isText(item.role) &&

                    safeStorage.isText(item.status) &&

                    [
                        item.deadline,
                        item.eventDate,
                        item.followUpDate
                    ].every(date =>
                        date === "" ||
                        safeStorage.isDate(date)
                    );
            }

            if (key === "careerrise-revision-v1") {

                return safeStorage.isText(item.subject) &&

                    safeStorage.isText(item.name) &&

                    Array.isArray(item.schedule) &&

                    item.schedule.every(stage =>

                        safeStorage.isObject(stage) &&

                        typeof stage.completed === "boolean" &&

                        safeStorage.isDate(stage.dueDate)
                    );
            }

            if (key === "careerrise-projects-v1") {

                return safeStorage.isText(item.title) &&

                    (
                        item.deadline === "" ||
                        safeStorage.isDate(item.deadline)
                    );
            }

            return false;
        }
    );
}

    const today = () => {

    const parts = new Intl.DateTimeFormat("en-GB", {

        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"

    }).formatToParts(new Date());

    const values = {};

    parts.forEach(part => {
        values[part.type] = part.value;
    });

    return `${values.year}-${values.month}-${values.day}`;
};

    const escape = value => String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");

    let events = read(KEY);
    let selectedDate = today();

    let currentMonth = new Date(selectedDate + "T12:00:00");
    currentMonth.setDate(1);

    function dateKey(year, month, day) {
        return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }

    function getAllEvents() {
        const combined = [...events];

        read("careerrise-jobs-v1").forEach(job => {
            if (["Accepted", "Rejected", "Withdrawn"].includes(job.status)) return;

            [
                ["deadline", "Deadline"],
                ["eventDate", "Assessment / Interview"],
                ["followUpDate", "Follow-up"]
            ].forEach(([key, type]) => {
                if (job[key]) {
                    combined.push({
                        title: `${job.company} - ${job.role}`,
                        date: job[key],
                        type,
                        source: "Job Tracker"
                    });
                }
            });
        });

        read("careerrise-revision-v1").forEach(topic => {
            const next = topic.schedule?.find(stage => !stage.completed);

            if (next) {
                combined.push({
                    title: `${topic.subject}: ${topic.name}`,
                    date: next.dueDate,
                    type: "Revision",
                    source: "Revision Tracker"
                });
            }
        });

        read("careerrise-projects-v1").forEach(project => {
            if (project.deadline) {
                combined.push({
                    title: project.title,
                    date: project.deadline,
                    type: "Project Deadline",
                    source: "Project Tracker"
                });
            }
        });

        return combined;
    }

    function getStats() {
        return {
            total: events.length,
            today: getAllEvents().filter(e => e.date === today()).length,
            upcoming: getAllEvents().filter(e => e.date >= today()).length
        };
    }

    function render(container) {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();

        const firstDay = new Date(year, month, 1).getDay();
        const totalDays = new Date(year, month + 1, 0).getDate();

        const allEvents = getAllEvents();

        container.innerHTML = `
            <div class="planner-heading">
                <div>
                    <h1>📅 Study Calendar</h1>
                    <p>Manage study plans, exams, revisions and deadlines.</p>
                </div>
            </div>

            <div class="panel">
                <div class="calendar-toolbar">
                    <button id="calendar-prev"
                        class="secondary-button">❮</button>

                    <h2>${currentMonth.toLocaleDateString("en-IN", {
                        month: "long",
                        year: "numeric"
                    })}</h2>

                    <button id="calendar-next"
                        class="secondary-button">❯</button>

                    <button id="calendar-today"
                        class="primary-button">Today</button>
                </div>

                <div class="calendar-grid">
                    ${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
                        .map(day => `
                            <div class="calendar-weekday">${day}</div>
                        `).join("")}

                    ${Array.from({length: firstDay}, () =>
                        `<div class="calendar-empty"></div>`
                    ).join("")}

                    ${Array.from({length: totalDays}, (_, i) => {
                        const day = i + 1;
                        const date = dateKey(year, month, day);
                        const count = allEvents.filter(e => e.date === date).length;

                        return `
                            <button class="calendar-day
                                ${date === today() ? "calendar-current" : ""}
                                ${date === selectedDate ? "calendar-selected" : ""}"
                                data-calendar-date="${date}">

                                <strong>${day}</strong>
                                ${count ? `<small>${count} event(s)</small>` : ""}
                            </button>
                        `;
                    }).join("")}
                </div>
            </div>

            <h2 class="section-title">
                Events — ${escape(selectedDate)}
            </h2>

            <div class="panel final-stack">
                ${allEvents.filter(e => e.date === selectedDate)
                    .map(event => `
                        <div class="calendar-event">
                            <div>
                                <strong>${escape(event.title)}</strong>
                                <p>${escape(event.type)}</p>
                                <small>${escape(event.source || "Personal Event")}</small>
                            </div>

                            ${event.id ? `
                                <button class="danger-button"
                                    data-delete-event="${escape(event.id)}">
                                    Delete
                                </button>
                            ` : ""}
                        </div>
                    `).join("") || "<p>No events scheduled.</p>"}
            </div>

            <div class="panel practice-form-panel final-spacing">
                <h3>Add Calendar Event</h3>

                <form id="calendar-form">
                    <div class="practice-form-grid">
                        <label class="practice-label">
                            Event Title
                            <input id="calendar-title" required>
                        </label>

                        <label class="practice-label">
                            Date
                            <input type="date" id="calendar-date"
                                value="${selectedDate}" required>
                        </label>

                        <label class="practice-label">
                            Event Type
                            <select id="calendar-type">
                                <option>Study Session</option>
                                <option>Revision</option>
                                <option>Mock Test</option>
                                <option>Exam</option>
                                <option>Interview</option>
                                <option>Deadline</option>
                                <option>Personal</option>
                            </select>
                        </label>
                    </div>

                    <button class="primary-button" type="submit">
                        Add Event
                    </button>
                </form>
            </div>
        `;

        container.querySelector("#calendar-prev").onclick = () => {
            currentMonth.setMonth(currentMonth.getMonth() - 1);
            render(container);
        };

        container.querySelector("#calendar-next").onclick = () => {
            currentMonth.setMonth(currentMonth.getMonth() + 1);
            render(container);
        };

        container.querySelector("#calendar-today").onclick = () => {
            selectedDate = today();
            currentMonth = new Date(selectedDate + "T12:00:00");
            currentMonth.setDate(1);
            render(container);
        };

        container.querySelectorAll("[data-calendar-date]").forEach(button => {
            button.onclick = () => {
                selectedDate = button.dataset.calendarDate;
                render(container);
            };
        });

        container.querySelector("#calendar-form").onsubmit = event => {
            event.preventDefault();

            const title = container.querySelector("#calendar-title").value.trim();
            const date = container.querySelector("#calendar-date").value;
            const type = container.querySelector("#calendar-type").value;

           const newEvent = {
    id: crypto.randomUUID(),
    title,
    date,
    type
};

if (!isValidEvent(newEvent)) {

    alert("Enter valid event details.");

    return;
}

const updatedEvents = [...events, newEvent];

if (!safeStorage.save(KEY, updatedEvents)) {

    alert("Unable to save calendar event.");

    return;
}

events = updatedEvents;

            selectedDate = date;
            currentMonth = new Date(date + "T12:00:00");
            currentMonth.setDate(1);

            render(container);
        };

        container.querySelectorAll("[data-delete-event]").forEach(button => {
            button.onclick = () => {
                if (!confirm("Delete this event?")) return;

                const updatedEvents = events.filter(
    e => e.id !== button.dataset.deleteEvent
);

if (!safeStorage.save(KEY, updatedEvents)) {

    alert("Unable to delete calendar event.");

    return;
}

events = updatedEvents;
                render(container);
            };
        });
    }

    return { render, getStats, getAllEvents };
})();