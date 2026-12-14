const practiceZone = (() => {

    const STORAGE_KEY = "careerrise-practice-v1";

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
            "Debugging",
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

    let records = loadRecords();

    let filterCategory = "all";

    // =====================================
    // LOCAL STORAGE
    // =====================================

    function isValidPracticeRecord(record) {

    return safeStorage.isObject(record) &&

        safeStorage.isText(record.id) &&

        safeStorage.isDate(record.date) &&

        ["it", "banking"].includes(record.category) &&

        safeStorage.isText(record.subject) &&

        safeStorage.isText(record.topic) &&

        ["Easy", "Medium", "Hard"].includes(record.difficulty) &&

        [
            record.correct,
            record.incorrect,
            record.skipped,
            record.minutes

        ].every(value =>
            Number.isSafeInteger(value) &&
            value >= 0
        ) &&

        record.correct +
        record.incorrect +
        record.skipped > 0 &&

        typeof record.mistakes === "string" &&

        typeof record.createdAt === "string" &&

        Number.isFinite(Date.parse(record.createdAt));
}

function loadRecords() {

    return safeStorage.loadArray(
        STORAGE_KEY,
        [],
        isValidPracticeRecord
    );
}

   function saveRecords() {

    const saved = safeStorage.save(
        STORAGE_KEY,
        records
    );

    if (!saved) {

        alert("Unable to save practice records.");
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

        return new Date(
            date + "T00:00:00Z"
        ).toLocaleDateString("en-IN", {

            timeZone: "UTC",
            day: "numeric",
            month: "short",
            year: "numeric"

        });

    }

    // =====================================
    // STATISTICS
    // =====================================

    function getStats(data = records) {

        const correct = data.reduce(
            (sum, item) => sum + item.correct,
            0
        );

        const incorrect = data.reduce(
            (sum, item) => sum + item.incorrect,
            0
        );

        const skipped = data.reduce(
            (sum, item) => sum + item.skipped,
            0
        );

        const attempted = correct + incorrect;

        const minutes = data.reduce(
            (sum, item) => sum + item.minutes,
            0
        );

        return {

            sessions: data.length,

            correct,

            incorrect,

            skipped,

            attempted,

            total: attempted + skipped,

            minutes,

            accuracy: attempted
                ? Math.round(correct / attempted * 100)
                : 0

        };

    }

    // =====================================
    // WEAK TOPICS
    // =====================================

    function getWeakTopics() {

        const grouped = {};

        records.forEach(record => {

            const key =
                record.category + "|" +
                record.subject + "|" +
                record.topic.trim().toLowerCase();

            if (!grouped[key]) {

                grouped[key] = {

                    subject: record.subject,
                    topic: record.topic,
                    correct: 0,
                    incorrect: 0

                };

            }

            grouped[key].correct += record.correct;

            grouped[key].incorrect += record.incorrect;

        });

        return Object.values(grouped)

            .map(item => {

                const attempted =
                    item.correct + item.incorrect;

                return {

                    ...item,

                    attempted,

                    accuracy: attempted
                        ? Math.round(
                            item.correct / attempted * 100
                        )
                        : 0

                };

            })

            .filter(item =>
                item.attempted >= 5 &&
                item.accuracy < 70
            )

            .sort((a, b) =>
                a.accuracy - b.accuracy
            );

    }

    // =====================================
    // SUBJECT OPTIONS
    // =====================================

    function subjectOptions(category) {

        return subjects[category].map(subject => `

            <option value="${escapeHTML(subject)}">
                ${escapeHTML(subject)}
            </option>

        `).join("");

    }

    // =====================================
    // PRACTICE HISTORY
    // =====================================

    function renderHistory(container) {

        const filtered = records

            .filter(record =>

                filterCategory === "all" ||
                record.category === filterCategory

            )

            .sort((a, b) =>

                b.date.localeCompare(a.date) ||
                b.createdAt.localeCompare(a.createdAt)

            );

        const history = container.querySelector(
            "#practice-history"
        );

        if (!filtered.length) {

            history.innerHTML = `

                <div class="panel empty-message">

                    <h3>No practice records yet</h3>

                    <p>
                        Complete your first practice session
                        and record your results.
                    </p>

                </div>

            `;

            return;

        }

        history.innerHTML = filtered.map(record => {

            const stats = getStats([record]);

            return `

                <article class="panel practice-record">

                    <div class="panel-heading">

                        <div>

                            <h3>
                                ${escapeHTML(record.subject)}
                            </h3>

                            <p>
                                ${escapeHTML(record.topic)}
                            </p>

                        </div>

                        <span class="tag
                            ${record.category === "banking"
                                ? "green" : ""}">

                            ${escapeHTML(record.difficulty)}

                        </span>

                    </div>

                    <small>
                        ${formatDate(record.date)}
                        · ${record.minutes} minutes
                    </small>

                    <div class="practice-result-grid">

                        <div>
                            <span>Total</span>
                            <strong>${stats.total}</strong>
                        </div>

                        <div>
                            <span>Correct</span>
                            <strong class="correct-text">
                                ${record.correct}
                            </strong>
                        </div>

                        <div>
                            <span>Incorrect</span>
                            <strong class="incorrect-text">
                                ${record.incorrect}
                            </strong>
                        </div>

                        <div>
                            <span>Skipped</span>
                            <strong>${record.skipped}</strong>
                        </div>

                        <div>
                            <span>Accuracy</span>
                            <strong>
                                ${stats.attempted
                                    ? stats.accuracy + "%"
                                    : "—"}
                            </strong>
                        </div>

                    </div>

                    <div class="progress-track">

                        <div class="progress-fill"
                            style="width:${stats.accuracy}%">
                        </div>

                    </div>

                    ${record.mistakes ? `

                        <div class="mistake-box">

                            <strong>📝 Mistakes & Lessons</strong>

                            <p>
                                ${escapeHTML(record.mistakes)}
                            </p>

                        </div>

                    ` : ""}

                    <button
                        class="danger-button"
                        data-delete-practice="${escapeHTML(record.id)}"
                    >

                        Delete Record

                    </button>

                </article>

            `;

        }).join("");

        history.querySelectorAll("[data-delete-practice]")
            .forEach(button => {

                button.addEventListener("click", () => {

                    if (!confirm(
                        "Delete this practice record?"
                    )) return;

                    const previous = [...records];

                    records = records.filter(record =>

                        record.id !==
                        button.dataset.deletePractice

                    );

                    if (!saveRecords()) {

                        records = previous;

                        return;

                    }

                    render(container);

                });

            });

    }

    // =====================================
    // WEAK TOPIC DISPLAY
    // =====================================

    function renderWeakTopics() {

        const weakTopics = getWeakTopics();

        if (!weakTopics.length) {

            return `

                <div class="panel">

                    <p>
                        No weak topics identified yet.
                        Practice at least five questions
                        in a topic to begin analysis.
                    </p>

                </div>

            `;

        }

        return weakTopics.map(item => `

            <article class="panel weak-topic-card">

                <div class="panel-heading">

                    <div>

                        <h3>${escapeHTML(item.topic)}</h3>

                        <small>
                            ${escapeHTML(item.subject)}
                        </small>

                    </div>

                    <strong class="incorrect-text">
                        ${item.accuracy}%
                    </strong>

                </div>

                <p>
                    ${item.attempted} attempted ·
                    ${item.incorrect} incorrect
                </p>

                <span class="tag">
                    Revision Recommended
                </span>

            </article>

        `).join("");

    }

    // =====================================
    // CHATGPT PRACTICE PROMPT
    // =====================================

    function generatePrompt(container) {

        const category = container.querySelector(
            "#practice-category"
        ).value;

        const subject = container.querySelector(
            "#practice-subject"
        ).value;

        const topic = container.querySelector(
            "#practice-topic"
        ).value.trim();

        const difficulty = container.querySelector(
            "#practice-difficulty"
        ).value;

        const count = Number(
            container.querySelector(
                "#prompt-question-count"
            ).value
        );

        if (!topic) {

            alert("Enter a topic first.");

            return;

        }

        if (
            !Number.isInteger(count) ||
            count < 1 ||
            count > 50
        ) {

            alert("Choose between 1 and 50 questions.");

            return;

        }

        const instructions = category === "it"

            ? `Include conceptual questions and practical exercises wherever appropriate. Ask me to solve coding problems independently.`

            : `Use competitive banking exam-style questions with suitable options wherever appropriate.`;

        const promptText = `Act as my personal ${subject} practice tutor.

Subject: ${subject}
Topic: ${topic}
Difficulty: ${difficulty}
Number of questions: ${count}

${instructions}

Rules:
1. Ask one question at a time.
2. Do not reveal the answer before I attempt it.
3. Allow me to skip a question.
4. Give hints only when requested.
5. Explain my mistakes in simple Telugu with English technical terminology.
6. Track correct, incorrect and skipped questions.
7. At the end, calculate my accuracy using correct answers divided by attempted questions.
8. Identify my weak areas and recommend revision topics.
9. Give a final practice summary that I can record in CareerRise 2027.

Start with question 1.`;

        container.querySelector(
            "#generated-prompt"
        ).value = promptText;

        container.querySelector(
            "#prompt-output"
        ).hidden = false;

    }

    // =====================================
    // RENDER PRACTICE PAGE
    // =====================================

    function render(container) {

        const stats = getStats();

        const todayStats = getStats(

            records.filter(record =>
                record.date === getToday()
            )

        );

        container.innerHTML = `

            <div class="planner-heading">

                <div>

                    <h1>🧠 Practice Zone</h1>

                    <p>
                        Practice independently.
                        Learn from every mistake.
                    </p>

                </div>

                <span class="tag">Daily Skill Building</span>

            </div>

            <div class="stats-grid">

                <article class="stat-card">

                    <span class="stat-icon">📝</span>

                    <p>Total Questions Attempted</p>

                    <h2>${stats.attempted}</h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">🎯</span>

                    <p>Overall Accuracy</p>

                    <h2>
                        ${stats.attempted
                            ? stats.accuracy + "%"
                            : "—"}
                    </h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">📅</span>

                    <p>Today's Attempts</p>

                    <h2>${todayStats.attempted}</h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">⏱️</span>

                    <p>Practice Time</p>

                    <h2>
                        ${Math.floor(stats.minutes / 60)}h
                        ${stats.minutes % 60}m
                    </h2>

                </article>

            </div>

            <div class="panel practice-form-panel">

                <h3>➕ New Practice Session</h3>

                <p>
                    Generate practice questions or record
                    your completed practice session.
                </p>

                <form id="practice-form">

                    <div class="practice-form-grid">

                        <label class="practice-label">

                            Practice Date

                            <input
                                type="date"
                                id="practice-date"
                                value="${getToday()}"
                                max="${getToday()}"
                                required
                            >

                        </label>

                        <label class="practice-label">

                            Category

                            <select id="practice-category">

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

                            <select id="practice-subject">

                                ${subjectOptions("it")}

                            </select>

                        </label>

                        <label class="practice-label">

                            Topic

                            <input
                                type="text"
                                id="practice-topic"
                                placeholder="e.g. Python Variables"
                                maxlength="150"
                                required
                            >

                        </label>

                        <label class="practice-label">

                            Difficulty

                            <select id="practice-difficulty">

                                <option>Easy</option>
                                <option>Medium</option>
                                <option>Hard</option>

                            </select>

                        </label>

                        <label class="practice-label">

                            Questions for AI Practice

                            <input
                                type="number"
                                id="prompt-question-count"
                                value="10"
                                min="1"
                                max="50"
                            >

                        </label>

                    </div>

                    <button
                        type="button"
                        class="secondary-button"
                        id="generate-practice-prompt"
                    >

                        ✨ Generate ChatGPT Practice Prompt

                    </button>

                    <div id="prompt-output" hidden>

                        <textarea
                            id="generated-prompt"
                            rows="12"
                            readonly
                        ></textarea>

                        <div class="practice-actions">

                            <button
                                type="button"
                                class="primary-button"
                                id="copy-practice-prompt"
                            >

                                Copy Prompt

                            </button>

                            <a
                                class="secondary-button"
                                href="https://chatgpt.com/"
                                target="_blank"
                                rel="noopener noreferrer"
                            >

                                Open ChatGPT ↗

                            </a>

                        </div>

                    </div>

                    <h3 class="practice-subheading">
                        Record Practice Results
                    </h3>

                    <div class="practice-form-grid">

                        <label class="practice-label">

                            Correct Answers

                            <input
                                type="number"
                                id="practice-correct"
                                value="0"
                                min="0"
                                max="10000"
                                required
                            >

                        </label>

                        <label class="practice-label">

                            Incorrect Answers

                            <input
                                type="number"
                                id="practice-incorrect"
                                value="0"
                                min="0"
                                max="10000"
                                required
                            >

                        </label>

                        <label class="practice-label">

                            Skipped Questions

                            <input
                                type="number"
                                id="practice-skipped"
                                value="0"
                                min="0"
                                max="10000"
                                required
                            >

                        </label>

                        <label class="practice-label">

                            Time Spent (Minutes)

                            <input
                                type="number"
                                id="practice-minutes"
                                value="0"
                                min="0"
                                max="1440"
                                required
                            >

                        </label>

                    </div>

                    <div class="practice-live-result">

                        <span>

                            Total Questions:

                            <strong id="live-total">0</strong>

                        </span>

                        <span>

                            Accuracy:

                            <strong id="live-accuracy">—</strong>

                        </span>

                    </div>

                    <label class="practice-label">

                        Mistakes & Improvement Notes

                        <textarea
                            id="practice-mistakes"
                            rows="4"
                            maxlength="5000"
                            placeholder="What mistakes did you make? What should you revise?"
                        ></textarea>

                    </label>

                    <button
                        type="submit"
                        class="primary-button"
                    >

                        Save Practice Session

                    </button>

                </form>

            </div>

            <h2 class="section-title">

                ⚠️ Weak Topics

            </h2>

            <div class="weak-topic-grid">

                ${renderWeakTopics()}

            </div>

            <h2 class="section-title">

                📋 Practice History

            </h2>

            <div class="syllabus-filters">

                <select
                    id="practice-history-filter"
                    aria-label="Filter practice history"
                >

                    ${[
                        ["all", "All Practice"],
                        ["it", "IT Practice"],
                        ["banking", "Banking Practice"]

                    ].map(([value, label]) => `

                        <option
                            value="${value}"
                            ${filterCategory === value
                                ? "selected" : ""}
                        >

                            ${label}

                        </option>

                    `).join("")}

                </select>

            </div>

            <div
                class="practice-history"
                id="practice-history"
            ></div>

            <div class="motivation-card">

                <h3>💡 Practice Rule</h3>

                <p>

                    Attempt every problem independently first.
                    Understand the solution instead of
                    memorizing it. Reattempt incorrect
                    questions during revision.

                </p>

            </div>

        `;

        renderHistory(container);

        bindEvents(container);

    }

    // =====================================
    // LIVE ACCURACY
    // =====================================

    function updateLiveResult(container) {

        const correct = Number(
            container.querySelector(
                "#practice-correct"
            ).value
        );

        const incorrect = Number(
            container.querySelector(
                "#practice-incorrect"
            ).value
        );

        const skipped = Number(
            container.querySelector(
                "#practice-skipped"
            ).value
        );

        const attempted = correct + incorrect;

        const valid = [correct, incorrect, skipped]
            .every(value =>
                Number.isInteger(value) && value >= 0
            );

        container.querySelector("#live-total")
            .textContent = valid
                ? attempted + skipped
                : "—";

        container.querySelector("#live-accuracy")
            .textContent = valid && attempted

                ? Math.round(
                    correct / attempted * 100
                ) + "%"

                : "—";

    }

    // =====================================
    // SAVE PRACTICE SESSION
    // =====================================

    function saveSession(container) {

        const value = id =>
            container.querySelector(`#${id}`).value;

        const record = {

            id: crypto.randomUUID(),

            date: value("practice-date"),

            category: value("practice-category"),

            subject: value("practice-subject"),

            topic: value("practice-topic").trim(),

            difficulty: value("practice-difficulty"),

            correct: Number(value("practice-correct")),

            incorrect: Number(value("practice-incorrect")),

            skipped: Number(value("practice-skipped")),

            minutes: Number(value("practice-minutes")),

            mistakes: value("practice-mistakes").trim(),

            createdAt: new Date().toISOString()

        };

        if (!record.topic) {

            alert("Enter a valid topic.");

            return;

        }

        if (
            !record.date ||
            record.date > getToday()
        ) {

            alert("Choose a valid practice date.");

            return;

        }

        if (
            ![
                record.correct,
                record.incorrect,
                record.skipped,
                record.minutes

            ].every(number =>
                Number.isInteger(number) &&
                number >= 0
            )
        ) {

            alert("Enter valid non-negative numbers.");

            return;

        }

        if (
            record.correct +
            record.incorrect +
            record.skipped === 0
        ) {

            alert("Record at least one practice question.");

            return;

        }

        records.push(record);

        if (!saveRecords()) {

            records.pop();

            return;

        }

        alert("Practice session saved successfully!");

        render(container);

    }

    // =====================================
    // EVENTS
    // =====================================

    function bindEvents(container) {

        container.querySelector("#practice-category")
            .addEventListener("change", event => {

                container.querySelector("#practice-subject")
                    .innerHTML = subjectOptions(
                        event.target.value
                    );

            });

        [
            "#practice-correct",
            "#practice-incorrect",
            "#practice-skipped"

        ].forEach(selector => {

            container.querySelector(selector)
                .addEventListener("input", () => {

                    updateLiveResult(container);

                });

        });

        container.querySelector("#practice-form")
            .addEventListener("submit", event => {

                event.preventDefault();

                saveSession(container);

            });

        container.querySelector("#practice-history-filter")
            .addEventListener("change", event => {

                filterCategory = event.target.value;

                renderHistory(container);

            });

        container.querySelector("#generate-practice-prompt")
            .addEventListener("click", () => {

                generatePrompt(container);

            });

        container.querySelector("#copy-practice-prompt")
            .addEventListener("click", async () => {

                const textarea = container.querySelector(
                    "#generated-prompt"
                );

                try {

                    await navigator.clipboard.writeText(
                        textarea.value
                    );

                    alert("Practice prompt copied!");

                } catch (error) {

                    textarea.focus();

                    textarea.select();

                    alert(
                        "Press Ctrl + C to copy the selected prompt."
                    );

                }

            });

    }

    return {

        render,

        getStats,

        getWeakTopics

    };

})();