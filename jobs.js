const jobTracker = (() => {

    const STORAGE_KEY = "careerrise-jobs-v1";

    const categories = [
        "IT Job",
        "IT Internship",
        "Banking Job",
        "Banking Internship",
        "Other"
    ];

    const statuses = [
        "Saved",
        "Applied",
        "Assessment Scheduled",
        "Assessment Completed",
        "Shortlisted",
        "Interview Scheduled",
        "Interview Completed",
        "On Hold",
        "Offer Received",
        "Accepted",
        "Rejected",
        "Withdrawn"
    ];

    const closedStatuses = [
        "Accepted",
        "Rejected",
        "Withdrawn"
    ];

    let applications = loadApplications();

    let editingId = null;
    let categoryFilter = "all";
    let statusFilter = "all";
    let searchText = "";

    // LOCAL STORAGE

    function isValidApplication(item) {

    return safeStorage.isObject(item) &&

        safeStorage.isText(item.id) &&

        safeStorage.isText(item.company) &&

        safeStorage.isText(item.role) &&

        categories.includes(item.category) &&

        statuses.includes(item.status) &&

        [
            "Not Specified",
            "On-site",
            "Remote",
            "Hybrid"
        ].includes(item.workMode) &&

        [
            item.location,
            item.source,
            item.salary,
            item.url,
            item.requirements,
            item.notes
        ].every(value => typeof value === "string") &&

        validURL(item.url) &&

        [
            item.deadline,
            item.appliedDate,
            item.eventDate,
            item.followUpDate
        ].every(value =>
            value === "" ||
            safeStorage.isDate(value)
        ) &&

        (
            !item.appliedDate ||
            item.appliedDate <= getToday()
        ) &&

        (
            ["Saved", "Withdrawn"].includes(item.status) ||
            item.appliedDate !== ""
        ) &&

        (
            ![
                "Assessment Scheduled",
                "Interview Scheduled"
            ].includes(item.status) ||
            item.eventDate !== ""
        ) &&

        (
            !item.eventDate ||
            !item.appliedDate ||
            item.eventDate >= item.appliedDate
        ) &&

        Array.isArray(item.history) &&

        item.history.length > 0 &&

        item.history.every(entry =>

            safeStorage.isObject(entry) &&

            statuses.includes(entry.status) &&

            safeStorage.isDate(entry.date)
        ) &&

        typeof item.createdAt === "string" &&

        Number.isFinite(Date.parse(item.createdAt)) &&

        typeof item.updatedAt === "string" &&

        Number.isFinite(Date.parse(item.updatedAt));
}

function loadApplications() {

    return safeStorage.loadArray(
        STORAGE_KEY,
        [],
        isValidApplication
    );
}

    function saveApplications() {

    const saved = safeStorage.save(
        STORAGE_KEY,
        applications
    );

    if (!saved) {

        alert("Unable to save application details.");
    }

    return saved;
}

    function escapeHTML(value) {

        return String(value ?? "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#39;");

    }

    // DATE UTILITIES

    function getToday() {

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

    }

    function formatDate(date) {

        if (!date) return "Not set";

        return new Date(
            date + "T00:00:00Z"
        ).toLocaleDateString("en-IN", {

            timeZone: "UTC",
            day: "numeric",
            month: "short",
            year: "numeric"

        });

    }

    function daysBetween(start, end) {

        return Math.round(

            (
                new Date(end + "T00:00:00Z") -
                new Date(start + "T00:00:00Z")
            ) / 86400000

        );

    }

    function validURL(value) {

        if (!value) return true;

        try {

            const url = new URL(value);

            return ["https:", "http:"].includes(
                url.protocol
            );

        } catch {

            return false;

        }

    }

    // APPLICATION STATISTICS

    function getStats() {

        const submitted = applications.filter(
            item => Boolean(item.appliedDate)
        );

        return {

            total: applications.length,

            saved: applications.filter(
                item => item.status === "Saved"
            ).length,

            applied: submitted.length,

            active: applications.filter(item =>

                item.status !== "Saved" &&

                !closedStatuses.includes(item.status)

            ).length,

            interviews: applications.filter(item =>

                [
                    "Interview Scheduled",
                    "Interview Completed"
                ].includes(item.status)

            ).length,

            offers: applications.filter(item =>

                [
                    "Offer Received",
                    "Accepted"
                ].includes(item.status)

            ).length,

            accepted: applications.filter(
                item => item.status === "Accepted"
            ).length,

            rejected: applications.filter(
                item => item.status === "Rejected"
            ).length,

            it: applications.filter(
                item => item.category.startsWith("IT")
            ).length,

            banking: applications.filter(
                item => item.category.startsWith("Banking")
            ).length,

            followUps: applications.filter(item =>

                item.followUpDate &&

                item.followUpDate <= getToday() &&

                !closedStatuses.includes(item.status)

            ).length

        };

    }

    // REMINDERS

    function getReminders() {

        const today = getToday();

        const reminders = [];

        applications.forEach(item => {

            if (closedStatuses.includes(item.status)) {

                return;

            }

            if (

                item.status === "Saved" &&

                item.deadline

            ) {

                const days = daysBetween(
                    today,
                    item.deadline
                );

                if (days <= 7) {

                    reminders.push({

                        title: item.company,

                        role: item.role,

                        type: "Application Deadline",

                        date: item.deadline,

                        days

                    });

                }

            }

            if (

                item.eventDate &&

                [
                    "Assessment Scheduled",
                    "Interview Scheduled"
                ].includes(item.status)

            ) {

                const days = daysBetween(
                    today,
                    item.eventDate
                );

                if (days <= 7) {

                    reminders.push({

                        title: item.company,

                        role: item.role,

                        type: item.status,

                        date: item.eventDate,

                        days

                    });

                }

            }

            if (item.followUpDate) {

                const days = daysBetween(
                    today,
                    item.followUpDate
                );

                if (days <= 7) {

                    reminders.push({

                        title: item.company,

                        role: item.role,

                        type: "Follow-up Reminder",

                        date: item.followUpDate,

                        days

                    });

                }

            }

        });

        return reminders.sort(
            (a, b) => a.date.localeCompare(b.date)
        );

    }

    function renderReminders() {

        const reminders = getReminders();

        if (!reminders.length) {

            return `

                <div class="panel empty-message">

                    <h3>No upcoming reminders</h3>

                    <p>

                        Deadlines, interviews and follow-ups

                        will appear here.

                    </p>

                </div>

            `;

        }

        return reminders.map(item => `

            <article class="panel job-reminder

                ${item.days < 0 ? "job-reminder-overdue" : ""}

            ">

                <span class="tag">

                    ${escapeHTML(item.type)}

                </span>

                <h3>${escapeHTML(item.title)}</h3>

                <p>${escapeHTML(item.role)}</p>

                <strong>${formatDate(item.date)}</strong>

                <span class="job-reminder-label">

                    ${item.days < 0

                        ? `${Math.abs(item.days)} day(s) overdue`

                        : item.days === 0

                            ? "Today"

                            : `In ${item.days} day(s)`}

                </span>

            </article>

        `).join("");

    }

    // FORM UTILITIES

    function readForm(container) {

        const value = id =>

            container.querySelector(`#${id}`).value.trim();

        return {

            company: value("job-company"),

            role: value("job-role"),

            category: value("job-category"),

            location: value("job-location"),

            workMode: value("job-work-mode"),

            source: value("job-source"),

            salary: value("job-salary"),

            url: value("job-url"),

            deadline: value("job-deadline"),

            appliedDate: value("job-applied-date"),

            status: value("job-status"),

            eventDate: value("job-event-date"),

            followUpDate: value("job-followup-date"),

            requirements: value("job-requirements"),

            notes: value("job-notes")

        };

    }

    // SAVE APPLICATION

    function saveApplication(container) {

        const data = readForm(container);

        if (!data.company || !data.role) {

            alert("Enter company name and job role.");

            return;

        }

        if (!validURL(data.url)) {

            alert("Enter a valid application URL.");

            return;

        }

        if (

            data.appliedDate &&

            data.appliedDate > getToday()

        ) {

            alert("Application date cannot be in the future.");

            return;

        }

        if (

            !["Saved", "Withdrawn"].includes(data.status) &&

            !data.appliedDate

        ) {

            alert("Enter the date you submitted the application.");

            return;

        }

        if (

            [
                "Assessment Scheduled",
                "Interview Scheduled"
            ].includes(data.status) &&

            !data.eventDate

        ) {

            alert("Enter the assessment or interview date.");

            return;

        }

        if (

            data.eventDate &&

            data.appliedDate &&

            data.eventDate < data.appliedDate

        ) {

            alert("Event date cannot be before the application date.");

            return;

        }

        const previous = JSON.stringify(applications);

        if (editingId) {

            const item = applications.find(
                application => application.id === editingId
            );

            if (!item) return;

            if (item.status !== data.status) {

                item.history.push({

                    status: data.status,

                    date: getToday()

                });

            }

            Object.assign(item, data, {

                updatedAt: new Date().toISOString()

            });

        } else {

            applications.push({

                id: crypto.randomUUID(),

                ...data,

                history: [

                    {

                        status: data.status,

                        date: getToday()

                    }

                ],

                createdAt: new Date().toISOString(),

                updatedAt: new Date().toISOString()

            });

        }

        if (!saveApplications()) {

            applications = JSON.parse(previous);

            return;

        }

        editingId = null;

        categoryFilter = "all";
        statusFilter = "all";
        searchText = "";

        render(container);

    }

    // EDIT APPLICATION

    function editApplication(id, container) {

        editingId = id;

        render(container);

        container.querySelector("#job-form-panel")

            .scrollIntoView({

                behavior: "smooth",

                block: "start"

            });

    }

    // DELETE APPLICATION

    function deleteApplication(id, container) {

        if (!confirm(

            "Delete this application and its status history?"

        )) return;

        const previous = [...applications];

        applications = applications.filter(
            item => item.id !== id
        );

        if (!saveApplications()) {

            applications = previous;

            return;

        }

        if (editingId === id) {

            editingId = null;

        }

        render(container);

    }

    // STATUS STYLING

    function getStatusClass(status) {

        if (

            ["Accepted", "Offer Received"].includes(status)

        ) {

            return "job-status-success";

        }

        if (status === "Rejected") {

            return "job-status-rejected";

        }

        if (

            [
                "Interview Scheduled",
                "Assessment Scheduled",
                "Shortlisted"
            ].includes(status)

        ) {

            return "job-status-warning";

        }

        return "job-status-normal";

    }

    // APPLICATION CARD

    function renderApplication(item) {

        return `

            <article class="panel job-card">

                <div class="panel-heading">

                    <span class="job-icon">

                        ${item.category.startsWith("Banking")

                            ? "🏦"

                            : "💼"}

                    </span>

                    <span class="job-status

                        ${getStatusClass(item.status)}

                    ">

                        ${escapeHTML(item.status)}

                    </span>

                </div>

                <h3>${escapeHTML(item.role)}</h3>

                <strong class="job-company-name">

                    ${escapeHTML(item.company)}

                </strong>

                <div class="job-tags">

                    <span class="tag">

                        ${escapeHTML(item.category)}

                    </span>

                    <span class="tag">

                        ${escapeHTML(item.workMode)}

                    </span>

                </div>

                <div class="job-information">

                    <p>

                        📍 Location:

                        ${escapeHTML(item.location || "Not specified")}

                    </p>

                    <p>

                        💰 Salary / Stipend:

                        ${escapeHTML(item.salary || "Not specified")}

                    </p>

                    <p>

                        🔎 Source:

                        ${escapeHTML(item.source || "Not specified")}

                    </p>

                </div>

                <div class="job-date-grid">

                    <div>

                        <small>Application Deadline</small>

                        <strong>

                            ${formatDate(item.deadline)}

                        </strong>

                    </div>

                    <div>

                        <small>Applied Date</small>

                        <strong>

                            ${formatDate(item.appliedDate)}

                        </strong>

                    </div>

                    <div>

                        <small>Assessment / Interview</small>

                        <strong>

                            ${formatDate(item.eventDate)}

                        </strong>

                    </div>

                    <div>

                        <small>Follow-up Date</small>

                        <strong>

                            ${formatDate(item.followUpDate)}

                        </strong>

                    </div>

                </div>

                ${item.requirements ? `

                    <details class="job-details">

                        <summary>Job Requirements</summary>

                        <p>

                            ${escapeHTML(item.requirements)}

                        </p>

                    </details>

                ` : ""}

                ${item.notes ? `

                    <details class="job-details">

                        <summary>Application Notes</summary>

                        <p>${escapeHTML(item.notes)}</p>

                    </details>

                ` : ""}

                <details class="job-details">

                    <summary>Application Status History</summary>

                    <div class="job-history">

                        ${[...item.history].reverse().map(entry => `

                            <div class="job-history-item">

                                <strong>

                                    ${escapeHTML(entry.status)}

                                </strong>

                                <small>

                                    ${formatDate(entry.date)}

                                </small>

                            </div>

                        `).join("")}

                    </div>

                </details>

                <div class="job-actions">

                    ${item.url && validURL(item.url) ? `

                        <a

                            href="${escapeHTML(item.url)}"

                            target="_blank"

                            rel="noopener noreferrer"

                            class="primary-button"

                        >

                            Open Job Listing ↗

                        </a>

                    ` : ""}

                    <button

                        class="secondary-button"

                        data-edit-job="${escapeHTML(item.id)}"

                    >

                        Edit / Update Status

                    </button>

                    <button

                        class="danger-button"

                        data-delete-job="${escapeHTML(item.id)}"

                    >

                        Delete

                    </button>

                </div>

            </article>

        `;

    }

    // FILTER APPLICATIONS

    function renderApplications(container) {

        const filtered = applications.filter(item => {

            const matchesCategory =

                categoryFilter === "all" ||

                item.category === categoryFilter;

            const matchesStatus =

                statusFilter === "all" ||

                item.status === statusFilter;

            const matchesSearch =

                `${item.company} ${item.role} ${item.location}`

                    .toLowerCase()

                    .includes(searchText);

            return matchesCategory &&

                matchesStatus &&

                matchesSearch;

        }).sort((a, b) =>

            b.updatedAt.localeCompare(a.updatedAt)

        );

        container.querySelector("#job-results-count")

            .textContent = `${filtered.length} applications`;

        container.querySelector("#job-grid")

            .innerHTML = filtered.length

                ? filtered.map(renderApplication).join("")

                : `

                    <div class="panel empty-message">

                        <h3>No applications found</h3>

                        <p>

                            Add your first opportunity

                            or change the filters.

                        </p>

                    </div>

                `;

        bindCardEvents(container);

    }

    // FORM FIELD GENERATORS

    function inputField(

        label,

        id,

        value,

        placeholder = "",

        type = "text",

        required = false

    ) {

        return `

            <label class="practice-label">

                ${label}

                <input

                    type="${type}"

                    id="${id}"

                    value="${escapeHTML(value || "")}"

                    placeholder="${escapeHTML(placeholder)}"

                    maxlength="1000"

                    ${required ? "required" : ""}

                >

            </label>

        `;

    }

    function selectField(label, id, options, selected) {

        return `

            <label class="practice-label">

                ${label}

                <select id="${id}">

                    ${options.map(option => `

                        <option

                            value="${escapeHTML(option)}"

                            ${selected === option ? "selected" : ""}

                        >

                            ${escapeHTML(option)}

                        </option>

                    `).join("")}

                </select>

            </label>

        `;

    }

    // APPLICATION BREAKDOWN

    function renderBreakdown() {

        return statuses.map(status => {

            const count = applications.filter(

                item => item.status === status

            ).length;

            const percentage = applications.length

                ? Math.round(

                    count / applications.length * 100

                )

                : 0;

            return `

                <div class="job-breakdown-item">

                    <div class="panel-heading">

                        <span>${escapeHTML(status)}</span>

                        <strong>${count}</strong>

                    </div>

                    <div class="progress-track">

                        <div

                            class="progress-fill"

                            style="width:${percentage}%"

                        ></div>

                    </div>

                </div>

            `;

        }).join("");

    }

    // MAIN PAGE

    function render(container) {

        const stats = getStats();

        const editing = applications.find(

            item => item.id === editingId

        );

        const field = key => editing?.[key] || "";

        container.innerHTML = `

            <div class="planner-heading">

                <div>

                    <h1>💼 Job & Internship Tracker</h1>

                    <p>

                        Track opportunities.

                        Prepare for interviews.

                        Manage your career journey.

                    </p>

                </div>

                <span class="tag">

                    Career Preparation

                </span>

            </div>

            <div class="stats-grid">

                <article class="stat-card">

                    <span class="stat-icon">📁</span>

                    <p>Total Opportunities</p>

                    <h2>${stats.total}</h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">📨</span>

                    <p>Applications Submitted</p>

                    <h2>${stats.applied}</h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">🎤</span>

                    <p>Interview Stage</p>

                    <h2>${stats.interviews}</h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">🏆</span>

                    <p>Offers / Accepted</p>

                    <h2>${stats.offers}</h2>

                </article>

            </div>

            <div class="panel job-overview">

                <h3>Application Overview</h3>

                <div class="job-overview-grid">

                    <div>

                        <span>IT Opportunities</span>

                        <strong>${stats.it}</strong>

                    </div>

                    <div>

                        <span>Banking Opportunities</span>

                        <strong>${stats.banking}</strong>

                    </div>

                    <div>

                        <span>Active Applications</span>

                        <strong>${stats.active}</strong>

                    </div>

                    <div>

                        <span>Rejected</span>

                        <strong>${stats.rejected}</strong>

                    </div>

                    <div>

                        <span>Saved Opportunities</span>

                        <strong>${stats.saved}</strong>

                    </div>

                    <div>

                        <span>Follow-ups Due</span>

                        <strong>${stats.followUps}</strong>

                    </div>

                </div>

            </div>

            <h2 class="section-title">

                🔔 Upcoming & Overdue Reminders

            </h2>

            <div class="job-reminder-grid">

                ${renderReminders()}

            </div>

            <div

                class="panel practice-form-panel"

                id="job-form-panel"

            >

                <h3>

                    ${editing

                        ? "✏️ Update Application"

                        : "➕ Add Job Opportunity"}

                </h3>

                <form id="job-form">

                    <div class="practice-form-grid">

                        ${inputField(

                            "Company / Organization",

                            "job-company",

                            field("company"),

                            "Enter company name",

                            "text",

                            true

                        )}

                        ${inputField(

                            "Job Role",

                            "job-role",

                            field("role"),

                            "Python Developer",

                            "text",

                            true

                        )}

                        ${selectField(

                            "Category",

                            "job-category",

                            categories,

                            field("category") || "IT Job"

                        )}

                        ${inputField(

                            "Location",

                            "job-location",

                            field("location"),

                            "Hyderabad, Bengaluru, Remote"

                        )}

                        ${selectField(

                            "Work Mode",

                            "job-work-mode",

                            [

                                "Not Specified",

                                "On-site",

                                "Remote",

                                "Hybrid"

                            ],

                            field("workMode") || "Not Specified"

                        )}

                        ${inputField(

                            "Application Source",

                            "job-source",

                            field("source"),

                            "Company careers, LinkedIn, Internshala"

                        )}

                        ${inputField(

                            "Salary / Stipend",

                            "job-salary",

                            field("salary"),

                            "e.g. ₹4 LPA or ₹10,000/month"

                        )}

                        ${inputField(

                            "Application URL",

                            "job-url",

                            field("url"),

                            "https://...",

                            "url"

                        )}

                        ${inputField(

                            "Application Deadline",

                            "job-deadline",

                            field("deadline"),

                            "",

                            "date"

                        )}

                        ${inputField(

                            "Applied Date",

                            "job-applied-date",

                            field("appliedDate"),

                            "",

                            "date"

                        )}

                        ${selectField(

                            "Application Status",

                            "job-status",

                            statuses,

                            field("status") || "Saved"

                        )}

                        ${inputField(

                            "Assessment / Interview Date",

                            "job-event-date",

                            field("eventDate"),

                            "",

                            "date"

                        )}

                        ${inputField(

                            "Follow-up Date",

                            "job-followup-date",

                            field("followUpDate"),

                            "",

                            "date"

                        )}

                    </div>

                    <label class="practice-label">

                        Job Requirements

                        <textarea

                            id="job-requirements"

                            rows="5"

                            maxlength="15000"

                            placeholder="Required skills, qualifications, eligibility criteria..."

                        >${escapeHTML(field("requirements"))}</textarea>

                    </label>

                    <label class="practice-label">

                        Application Notes

                        <textarea

                            id="job-notes"

                            rows="5"

                            maxlength="15000"

                            placeholder="Recruitment details, interview feedback, next steps..."

                        >${escapeHTML(field("notes"))}</textarea>

                    </label>

                    <div class="job-actions">

                        <button

                            type="submit"

                            class="primary-button"

                        >

                            ${editing

                                ? "Update Application"

                                : "Save Opportunity"}

                        </button>

                        ${editing ? `

                            <button

                                type="button"

                                class="secondary-button"

                                id="cancel-job-edit"

                            >

                                Cancel

                            </button>

                        ` : ""}

                    </div>

                </form>

            </div>

            <h2 class="section-title">

                📋 My Applications

            </h2>

            <div class="syllabus-filters">

                <input

                    type="search"

                    id="job-search"

                    placeholder="Search company or job role..."

                    value="${escapeHTML(searchText)}"

                    aria-label="Search applications"

                >

                <select

                    id="job-category-filter"

                    aria-label="Filter category"

                >

                    <option value="all">All Categories</option>

                    ${categories.map(category => `

                        <option

                            value="${escapeHTML(category)}"

                            ${categoryFilter === category

                                ? "selected" : ""}

                        >

                            ${escapeHTML(category)}

                        </option>

                    `).join("")}

                </select>

                <select

                    id="job-status-filter"

                    aria-label="Filter status"

                >

                    <option value="all">All Statuses</option>

                    ${statuses.map(status => `

                        <option

                            value="${escapeHTML(status)}"

                            ${statusFilter === status

                                ? "selected" : ""}

                        >

                            ${escapeHTML(status)}

                        </option>

                    `).join("")}

                </select>

            </div>

            <p id="job-results-count"></p>

            <div

                class="job-grid"

                id="job-grid"

            ></div>

            <h2 class="section-title">

                📊 Application Status Breakdown

            </h2>

            <div class="panel job-breakdown">

                ${renderBreakdown()}

            </div>

            <div class="motivation-card">

                <h3>🎯 Job Application Rule</h3>

                <p>

                    Apply consistently to relevant opportunities.

                    Verify recruitment notices, check eligibility

                    and tailor your resume before applying.

                    Never pay unverified recruiters for job offers.

                </p>

            </div>

        `;

        renderApplications(container);

        bindEvents(container);

    }

    // CARD EVENTS

    function bindCardEvents(container) {

        container.querySelectorAll("[data-edit-job]")

            .forEach(button => {

                button.onclick = () => editApplication(

                    button.dataset.editJob,

                    container

                );

            });

        container.querySelectorAll("[data-delete-job]")

            .forEach(button => {

                button.onclick = () => deleteApplication(

                    button.dataset.deleteJob,

                    container

                );

            });

    }

    // PAGE EVENTS

    function bindEvents(container) {

        container.querySelector("#job-form")

            .addEventListener("submit", event => {

                event.preventDefault();

                saveApplication(container);

            });

        container.querySelector("#cancel-job-edit")

            ?.addEventListener("click", () => {

                editingId = null;

                render(container);

            });

        container.querySelector("#job-search")

            .addEventListener("input", event => {

                searchText = event.target.value.toLowerCase();

                renderApplications(container);

            });

        container.querySelector("#job-category-filter")

            .addEventListener("change", event => {

                categoryFilter = event.target.value;

                renderApplications(container);

            });

        container.querySelector("#job-status-filter")

            .addEventListener("change", event => {

                statusFilter = event.target.value;

                renderApplications(container);

            });

    }

    return {

        render,

        getStats,

        getReminders

    };

})();