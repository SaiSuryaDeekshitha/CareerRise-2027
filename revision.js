const revisionTracker = (() => {

    const STORAGE_KEY = "careerrise-revision-v1";

    const intervals = [1, 3, 7, 15, 30];

    const subjects = {

        it: [
            "Python",
            "Logic Building",
            "DSA",
            "OOP",
            "HTML",
            "CSS",
            "JavaScript",
            "React",
            "SQL",
            "Flask",
            "DBMS",
            "Operating Systems",
            "Computer Networks",
            "Git & GitHub",
            "Cloud Computing",
            "Software Testing",
            "Technical Interview"
        ],

        banking: [
            "Quantitative Aptitude",
            "Reasoning",
            "English",
            "Banking Awareness",
            "Current Affairs",
            "Computer Knowledge",
            "IBPS SO IT"
        ]

    };

    let topics = loadTopics();

    let categoryFilter = "all";
    let statusFilter = "all";
    let searchText = "";

    // LOCAL STORAGE

    function isValidRevisionStage(stage, index) {

    return safeStorage.isObject(stage) &&

        stage.stage === index + 1 &&

        stage.day === intervals[index] &&

        safeStorage.isDate(stage.dueDate) &&

        typeof stage.completed === "boolean" &&

        typeof stage.notes === "string" &&

        (
            stage.completed
                ? safeStorage.isDate(stage.completedDate) &&
                  ["Low", "Medium", "High"]
                      .includes(stage.confidence)

                : stage.completedDate === "" &&
                  stage.confidence === ""
        );
}

function isValidRevisionHistory(item) {

    return safeStorage.isObject(item) &&

        Number.isInteger(item.stage) &&

        item.stage >= 1 &&

        item.stage <= intervals.length &&

        safeStorage.isDate(item.scheduledDate) &&

        safeStorage.isDate(item.completedDate) &&

        ["Low", "Medium", "High"]
            .includes(item.confidence) &&

        typeof item.notes === "string";
}

function isValidRevisionTopic(topic) {

    return safeStorage.isObject(topic) &&

        safeStorage.isText(topic.id) &&

        /^[a-zA-Z0-9_-]+$/.test(topic.id) &&

        ["it", "banking"].includes(topic.category) &&

        safeStorage.isText(topic.subject) &&

        safeStorage.isText(topic.name) &&

        safeStorage.isDate(topic.learnedDate) &&

        safeStorage.isDate(topic.cycleStart) &&

        ["Low", "Medium", "High"]
            .includes(topic.priority) &&

        Array.isArray(topic.schedule) &&

        topic.schedule.length === intervals.length &&

        topic.schedule.every(isValidRevisionStage) &&

        Array.isArray(topic.history) &&

        topic.history.every(isValidRevisionHistory) &&

        typeof topic.createdAt === "string" &&

        Number.isFinite(Date.parse(topic.createdAt));
}

function loadTopics() {

    return safeStorage.loadArray(
        STORAGE_KEY,
        [],
        isValidRevisionTopic
    );
}
    function saveTopics() {

    const saved = safeStorage.save(
        STORAGE_KEY,
        topics
    );

    if (!saved) {

        alert("Unable to save revision progress.");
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

    function addDays(date, days) {

        const result = new Date(
            date + "T00:00:00Z"
        );

        result.setUTCDate(
            result.getUTCDate() + days
        );

        return result.toISOString().slice(0, 10);

    }

    function formatDate(date) {

        if (!date) return "—";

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

    // REVISION SCHEDULE

    function createSchedule(date) {

        return intervals.map((day, index) => ({

            stage: index + 1,

            day,

            dueDate: addDays(date, day),

            completed: false,

            completedDate: "",

            confidence: "",

            notes: ""

        }));

    }

    function getNextRevision(topic) {

        return topic.schedule.find(
            revision => !revision.completed
        ) || null;

    }

    function getStatus(topic) {

        const next = getNextRevision(topic);

        if (!next) return "Completed";

        const today = getToday();

        if (next.dueDate < today) {

            return "Overdue";

        }

        if (next.dueDate === today) {

            return "Due Today";

        }

        return "Upcoming";

    }

    // STATISTICS

    function getStats() {

        return {

            total: topics.length,

            dueToday: topics.filter(
                topic => getStatus(topic) === "Due Today"
            ).length,

            overdue: topics.filter(
                topic => getStatus(topic) === "Overdue"
            ).length,

            upcoming: topics.filter(
                topic => getStatus(topic) === "Upcoming"
            ).length,

            completed: topics.filter(
                topic => getStatus(topic) === "Completed"
            ).length,

            revisionsCompleted: topics.reduce(

                (sum, topic) => sum +

                    topic.history.length,

                0

            )

        };

    }

    function subjectOptions(category) {

        return subjects[category].map(subject => `

            <option value="${escapeHTML(subject)}">

                ${escapeHTML(subject)}

            </option>

        `).join("");

    }

    // ADD TOPIC

    function addTopic(data) {

        const duplicate = topics.some(topic =>

            topic.category === data.category &&

            topic.subject.toLowerCase() ===
                data.subject.toLowerCase() &&

            topic.name.toLowerCase() ===
                data.name.toLowerCase()

        );

        if (duplicate) {

            alert("This topic is already in your revision tracker.");

            return false;

        }

        const topic = {

            id: crypto.randomUUID(),

            category: data.category,

            subject: data.subject,

            name: data.name,

            learnedDate: data.learnedDate,

            cycleStart: data.learnedDate,

            priority: data.priority,

            schedule: createSchedule(data.learnedDate),

            history: [],

            createdAt: new Date().toISOString()

        };

        topics.push(topic);

        if (!saveTopics()) {

            topics.pop();

            return false;

        }

        return true;

    }

    function saveNewTopic(container) {

        const value = id =>
            container.querySelector(`#${id}`).value;

        const data = {

            category: value("revision-category"),

            subject: value("revision-subject"),

            name: value("revision-topic").trim(),

            learnedDate: value("revision-learned-date"),

            priority: value("revision-priority")

        };

        if (!data.name) {

            alert("Enter a topic name.");

            return;

        }

        if (
            !data.learnedDate ||
            data.learnedDate > getToday()
        ) {

            alert("Choose a valid learning date.");

            return;

        }

        if (addTopic(data)) {

            categoryFilter = "all";

            statusFilter = "all";

            searchText = "";

            render(container);

        }

    }

    // COMPLETE REVISION

    function completeRevision(id, container) {

        const topic = topics.find(
            item => item.id === id
        );

        if (!topic) return;

        const next = getNextRevision(topic);

        if (!next) return;

        if (next.dueDate > getToday()) {

            alert("This revision is not due yet.");

            return;

        }

        const card = container.querySelector(
            `[data-revision-card="${id}"]`
        );

        const confidence = card.querySelector(
            ".revision-confidence"
        ).value;

        const notes = card.querySelector(
            ".revision-session-notes"
        ).value.trim();

        if (!confidence) {

            alert("Select your confidence level.");

            return;

        }

        const previous = JSON.stringify(topic);

        next.completed = true;

        next.completedDate = getToday();

        next.confidence = confidence;

        next.notes = notes;

        topic.history.push({

            stage: next.stage,

            scheduledDate: next.dueDate,

            completedDate: next.completedDate,

            confidence,

            notes

        });

        // Reschedule remaining revisions after
        // delayed completion or low confidence.

        const remaining = topic.schedule.filter(
            revision => !revision.completed
        );

        if (remaining.length) {

            if (confidence === "Low") {

                const firstDay = remaining[0].day;

                remaining.forEach(revision => {

                    revision.dueDate = addDays(

                        getToday(),

                        1 + revision.day - firstDay

                    );

                });

            } else {

                const delay = Math.max(

                    0,

                    daysBetween(
                        next.dueDate,
                        getToday()
                    )

                );

                if (delay > 0) {

                    remaining.forEach(revision => {

                        revision.dueDate = addDays(
                            revision.dueDate,
                            delay
                        );

                    });

                }

            }

        } else if (confidence === "Low") {

            // Final revision with low confidence:
            // begin another revision cycle.

            topic.cycleStart = getToday();

            topic.schedule = createSchedule(
                topic.cycleStart
            );

        }

        if (!saveTopics()) {

            Object.assign(
                topic,
                JSON.parse(previous)
            );

            return;

        }

        render(container);

    }

    // RESTART REVISION CYCLE

    function restartCycle(id, container) {

        const topic = topics.find(
            item => item.id === id
        );

        if (!topic) return;

        if (!confirm(

            "Start a new revision cycle from today? Previous revision history will be preserved."

        )) return;

        const previous = JSON.stringify(topic);

        topic.cycleStart = getToday();

        topic.schedule = createSchedule(
            topic.cycleStart
        );

        if (!saveTopics()) {

            Object.assign(
                topic,
                JSON.parse(previous)
            );

            return;

        }

        render(container);

    }

    // DELETE TOPIC

    function deleteTopic(id, container) {

        if (!confirm(

            "Delete this topic and its revision history?"

        )) return;

        const previous = [...topics];

        topics = topics.filter(
            topic => topic.id !== id
        );

        if (!saveTopics()) {

            topics = previous;

            return;

        }

        render(container);

    }

    // WEAK TOPICS FROM PRACTICE ZONE

    function getPracticeWeakTopics() {

        if (typeof practiceZone === "undefined") {

            return [];

        }

        return practiceZone.getWeakTopics();

    }

    function renderWeakTopics() {

        const weakTopics = getPracticeWeakTopics();

        if (!weakTopics.length) {

            return `

                <div class="panel empty-message">

                    <p>

                        No weak topics identified in
                        Practice Zone yet.

                    </p>

                </div>

            `;

        }

        return weakTopics.map((item, index) => `

            <article class="panel weak-topic-card">

                <h3>${escapeHTML(item.topic)}</h3>

                <p>${escapeHTML(item.subject)}</p>

                <p>

                    Practice Accuracy:

                    <strong class="incorrect-text">

                        ${item.accuracy}%

                    </strong>

                </p>

                <button

                    class="secondary-button"

                    data-import-weak="${index}"

                >

                    + Add to Revision

                </button>

            </article>

        `).join("");

    }

    function importWeakTopic(index, container) {

        const item = getPracticeWeakTopics()[index];

        if (!item) return;

        let category = subjects.banking.includes(
            item.subject
        ) ? "banking" : "it";

        // Shared subjects require confirmation.

        if (subjects.it.includes(item.subject) &&
            subjects.banking.includes(item.subject)) {

            category = prompt(

                "Choose category: it or banking",

                category

            );

            if (!["it", "banking"].includes(category)) {

                return;

            }

        }

        if (addTopic({

            category,

            subject: item.subject,

            name: item.topic,

            learnedDate: getToday(),

            priority: "High"

        })) {

            render(container);

        }

    }

    // CHATGPT REVISION PROMPT

    async function copyRevisionPrompt(id) {

        const topic = topics.find(
            item => item.id === id
        );

        if (!topic) return;

        const prompt = `Act as my personal revision tutor.

Subject: ${topic.subject}
Topic: ${topic.name}

Help me revise this topic using active recall.

Rules:
1. Ask me to explain the concept in my own words.
2. Ask 5 conceptual questions one by one.
3. Give practical problems wherever applicable.
4. Do not reveal answers before I attempt them.
5. Explain my mistakes in simple Telugu with English technical terminology.
6. Identify concepts that I have forgotten.
7. Give me a short revision summary.
8. Assess my confidence as Low, Medium or High based on my answers.
9. Recommend what I should practice before the next revision.

Start with the first question.`;

        try {

            await navigator.clipboard.writeText(prompt);

            alert("Revision prompt copied!");

        } catch (error) {

            window.prompt(

                "Copy this revision prompt:",

                prompt

            );

        }

    }

    // REVISION TIMELINE

    function renderTimeline(topic) {

        return topic.schedule.map(revision => `

            <div class="revision-stage

                ${revision.completed
                    ? "revision-stage-done" : ""}

            ">

                <strong>

                    ${revision.completed ? "✓" : "○"}

                    Day ${revision.day}

                </strong>

                <span>

                    ${formatDate(revision.dueDate)}

                </span>

                <small>

                    ${revision.completed

                        ? escapeHTML(revision.confidence)

                        : "Pending"}

                </small>

            </div>

        `).join("");

    }

    // REVISION HISTORY

    function renderHistory(topic) {

        if (!topic.history.length) {

            return "<p>No revision history yet.</p>";

        }

        return [...topic.history].reverse().map(item => `

            <div class="revision-history-item">

                <strong>

                    Revision ${item.stage}

                </strong>

                <span>

                    ${formatDate(item.completedDate)}

                    · ${escapeHTML(item.confidence)}

                    Confidence

                </span>

                ${item.notes ? `

                    <p>${escapeHTML(item.notes)}</p>

                ` : ""}

            </div>

        `).join("");

    }

    // TOPIC CARD

    function renderTopic(topic) {

        const next = getNextRevision(topic);

        const status = getStatus(topic);

        const completed = topic.schedule.filter(

            revision => revision.completed

        ).length;

        const percentage = Math.round(

            completed / intervals.length * 100

        );

        const isDue = [

            "Due Today",

            "Overdue"

        ].includes(status);

        return `

            <article

                class="panel revision-card"

                data-revision-card="${escapeHTML(topic.id)}"

            >

                <div class="panel-heading">

                    <span class="tag">

                        ${topic.category === "it"

                            ? "💻 IT"

                            : "🏦 Banking"}

                    </span>

                    <span class="revision-status

                        ${status === "Overdue"

                            ? "revision-overdue"

                            : status === "Completed"

                                ? "revision-completed"

                                : status === "Due Today"

                                    ? "revision-due"

                                    : ""}

                    ">

                        ${status}

                    </span>

                </div>

                <h3>${escapeHTML(topic.name)}</h3>

                <p>${escapeHTML(topic.subject)}</p>

                <small>

                    Learned:

                    ${formatDate(topic.learnedDate)}

                </small>

                <span class="tag">

                    ${escapeHTML(topic.priority)} Priority

                </span>

                <div class="panel-heading">

                    <span>

                        ${completed}/5 Revisions

                    </span>

                    <strong>

                        ${percentage}%

                    </strong>

                </div>

                <div class="progress-track">

                    <div

                        class="progress-fill"

                        style="width:${percentage}%"

                    ></div>

                </div>

                <div class="revision-timeline">

                    ${renderTimeline(topic)}

                </div>

                ${next ? `

                    <div class="revision-next-date">

                        <strong>Next Revision</strong>

                        <span>

                            ${formatDate(next.dueDate)}

                        </span>

                        ${status === "Overdue" ? `

                            <small>

                                ${daysBetween(

                                    next.dueDate,

                                    getToday()

                                )} day(s) overdue

                            </small>

                        ` : ""}

                    </div>

                ` : `

                    <div class="revision-success">

                        ✓ All scheduled revisions completed

                    </div>

                `}

                ${isDue ? `

                    <label class="practice-label">

                        Revision Confidence

                        <select class="revision-confidence">

                            <option value="">

                                Select confidence

                            </option>

                            <option>Low</option>

                            <option>Medium</option>

                            <option>High</option>

                        </select>

                    </label>

                    <label class="practice-label">

                        Revision Notes

                        <textarea

                            class="revision-session-notes"

                            rows="3"

                            maxlength="5000"

                            placeholder="What did you remember or forget?"

                        ></textarea>

                    </label>

                    <button

                        class="primary-button"

                        data-complete-revision="${topic.id}"

                    >

                        ✓ Complete Revision

                    </button>

                ` : ""}

                <div class="revision-actions">

                    <button

                        class="secondary-button"

                        data-revision-prompt="${topic.id}"

                    >

                        ✨ Copy Revision Prompt

                    </button>

                    <a

                        href="https://chatgpt.com/"

                        target="_blank"

                        rel="noopener noreferrer"

                        class="secondary-button"

                    >

                        Open ChatGPT ↗

                    </a>

                    <button

                        class="secondary-button"

                        data-restart-revision="${topic.id}"

                    >

                        Restart Cycle

                    </button>

                </div>

                <details class="revision-history">

                    <summary>

                        Revision History

                        (${topic.history.length})

                    </summary>

                    ${renderHistory(topic)}

                </details>

                <button

                    class="danger-button"

                    data-delete-revision="${topic.id}"

                >

                    Delete Topic

                </button>

            </article>

        `;

    }

    // FILTER AND SORT TOPICS

    function renderTopics(container) {

        const order = {

            "Overdue": 0,

            "Due Today": 1,

            "Upcoming": 2,

            "Completed": 3

        };

        const priorityOrder = {

            "High": 0,

            "Medium": 1,

            "Low": 2

        };

        const filtered = topics.filter(topic => {

            const matchesCategory =

                categoryFilter === "all" ||

                topic.category === categoryFilter;

            const matchesStatus =

                statusFilter === "all" ||

                getStatus(topic) === statusFilter;

            const matchesSearch =

                `${topic.name} ${topic.subject}`

                    .toLowerCase()

                    .includes(searchText);

            return matchesCategory &&

                matchesStatus &&

                matchesSearch;

        }).sort((a, b) => {

            return order[getStatus(a)] -

                order[getStatus(b)] ||

                priorityOrder[a.priority] -

                priorityOrder[b.priority] ||

                (

                    getNextRevision(a)?.dueDate || ""

                ).localeCompare(

                    getNextRevision(b)?.dueDate || ""

                );

        });

        container.querySelector("#revision-grid")

            .innerHTML = filtered.length

                ? filtered.map(renderTopic).join("")

                : `

                    <div class="panel empty-message">

                        <h3>No revision topics found</h3>

                        <p>

                            Add a topic or change your filters.

                        </p>

                    </div>

                `;

        bindCardEvents(container);

    }

    // MAIN PAGE

    function render(container) {

        const stats = getStats();

        container.innerHTML = `

            <div class="planner-heading">

                <div>

                    <h1>🔁 Revision Tracker</h1>

                    <p>

                        Learn. Recall. Revise. Remember.

                    </p>

                </div>

                <span class="tag">

                    Spaced Repetition

                </span>

            </div>

            <div class="stats-grid">

                <article class="stat-card">

                    <span class="stat-icon">📚</span>

                    <p>Total Topics</p>

                    <h2>${stats.total}</h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">📅</span>

                    <p>Due Today</p>

                    <h2>${stats.dueToday}</h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">⚠️</span>

                    <p>Overdue Topics</p>

                    <h2>${stats.overdue}</h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">🏆</span>

                    <p>Completed Cycles</p>

                    <h2>${stats.completed}</h2>

                </article>

            </div>

            <div class="panel revision-strategy">

                <h3>🧠 Spaced Repetition Strategy</h3>

                <p>

                    Review learned concepts at increasing

                    intervals using active recall.

                </p>

                <div class="revision-strategy-grid">

                    ${intervals.map(day => `

                        <div>

                            <strong>Day ${day}</strong>

                            <span>Revision</span>

                        </div>

                    `).join("")}

                </div>

                <p>

                    Total revision sessions completed:

                    <strong>

                        ${stats.revisionsCompleted}

                    </strong>

                </p>

            </div>

            <div class="panel practice-form-panel">

                <h3>➕ Add Topic for Revision</h3>

                <form id="revision-form">

                    <div class="practice-form-grid">

                        <label class="practice-label">

                            Category

                            <select id="revision-category">

                                <option value="it">

                                    IT Preparation

                                </option>

                                <option value="banking">

                                    Banking Preparation

                                </option>

                            </select>

                        </label>

                        <label class="practice-label">

                            Subject

                            <select id="revision-subject">

                                ${subjectOptions("it")}

                            </select>

                        </label>

                        <label class="practice-label">

                            Topic Name

                            <input

                                type="text"

                                id="revision-topic"

                                maxlength="150"

                                placeholder="e.g. Python Loops"

                                required

                            >

                        </label>

                        <label class="practice-label">

                            Learning Date

                            <input

                                type="date"

                                id="revision-learned-date"

                                value="${getToday()}"

                                max="${getToday()}"

                                required

                            >

                        </label>

                        <label class="practice-label">

                            Priority

                            <select id="revision-priority">

                                <option>Low</option>

                                <option selected>Medium</option>

                                <option>High</option>

                            </select>

                        </label>

                    </div>

                    <button

                        type="submit"

                        class="primary-button"

                    >

                        Create Revision Schedule

                    </button>

                </form>

            </div>

            <h2 class="section-title">

                ⚠️ Recommended Weak Topic Revision

            </h2>

            <div class="weak-topic-grid">

                ${renderWeakTopics()}

            </div>

            <h2 class="section-title">

                📋 My Revision Topics

            </h2>

            <div class="syllabus-filters">

                <input

                    type="search"

                    id="revision-search"

                    placeholder="Search revision topics..."

                    value="${escapeHTML(searchText)}"

                    aria-label="Search revision topics"

                >

                <select

                    id="revision-category-filter"

                    aria-label="Filter revision category"

                >

                    ${[

                        ["all", "All Categories"],

                        ["it", "IT Preparation"],

                        ["banking", "Banking Preparation"]

                    ].map(([value, label]) => `

                        <option

                            value="${value}"

                            ${categoryFilter === value

                                ? "selected" : ""}

                        >

                            ${label}

                        </option>

                    `).join("")}

                </select>

                <select

                    id="revision-status-filter"

                    aria-label="Filter revision status"

                >

                    ${[

                        ["all", "All Statuses"],

                        ["Due Today", "Due Today"],

                        ["Overdue", "Overdue"],

                        ["Upcoming", "Upcoming"],

                        ["Completed", "Completed"]

                    ].map(([value, label]) => `

                        <option

                            value="${value}"

                            ${statusFilter === value

                                ? "selected" : ""}

                        >

                            ${label}

                        </option>

                    `).join("")}

                </select>

            </div>

            <div

                class="revision-grid"

                id="revision-grid"

            ></div>

            <div class="motivation-card">

                <h3>💡 Revision Rule</h3>

                <p>

                    Try to recall concepts without looking

                    at your notes first. Then review your

                    mistakes and practice independently.

                </p>

            </div>

        `;

        renderTopics(container);

        bindEvents(container);

    }

    // CARD EVENTS

    function bindCardEvents(container) {

        container.querySelectorAll("[data-complete-revision]")

            .forEach(button => {

                button.onclick = () => completeRevision(

                    button.dataset.completeRevision,

                    container

                );

            });

        container.querySelectorAll("[data-restart-revision]")

            .forEach(button => {

                button.onclick = () => restartCycle(

                    button.dataset.restartRevision,

                    container

                );

            });

        container.querySelectorAll("[data-delete-revision]")

            .forEach(button => {

                button.onclick = () => deleteTopic(

                    button.dataset.deleteRevision,

                    container

                );

            });

        container.querySelectorAll("[data-revision-prompt]")

            .forEach(button => {

                button.onclick = () => copyRevisionPrompt(

                    button.dataset.revisionPrompt

                );

            });

    }

    // PAGE EVENTS

    function bindEvents(container) {

        container.querySelector("#revision-category")

            .addEventListener("change", event => {

                container.querySelector("#revision-subject")

                    .innerHTML = subjectOptions(

                        event.target.value

                    );

            });

        container.querySelector("#revision-form")

            .addEventListener("submit", event => {

                event.preventDefault();

                saveNewTopic(container);

            });

        container.querySelector("#revision-search")

            .addEventListener("input", event => {

                searchText = event.target.value.toLowerCase();

                renderTopics(container);

            });

        container.querySelector("#revision-category-filter")

            .addEventListener("change", event => {

                categoryFilter = event.target.value;

                renderTopics(container);

            });

        container.querySelector("#revision-status-filter")

            .addEventListener("change", event => {

                statusFilter = event.target.value;

                renderTopics(container);

            });

        container.querySelectorAll("[data-import-weak]")

            .forEach(button => {

                button.onclick = () => importWeakTopic(

                    Number(button.dataset.importWeak),

                    container

                );

            });

    }

    return {

        render,

        getStats

    };

})();