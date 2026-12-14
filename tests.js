const mockTests = (() => {

    const STORAGE_KEY = "careerrise-tests-v1";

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
            "Technical Interview",
            "Full Stack Development",
            "Combined IT Assessment"
        ],

        banking: [
            "Quantitative Aptitude",
            "Reasoning",
            "English",
            "Banking Awareness",
            "Current Affairs",
            "Computer Knowledge",
            "IBPS SO IT",
            "Combined Banking Mock"
        ]

    };

    let records = loadRecords();
    let historyFilter = "all";

    // LOCAL STORAGE

    function isValidTestRecord(record) {

    return safeStorage.isObject(record) &&

        safeStorage.isText(record.id) &&

        safeStorage.isDate(record.date) &&

        safeStorage.isText(record.title) &&

        ["it", "banking"].includes(record.category) &&

        safeStorage.isText(record.subject) &&

        [
            "Topic Assessment",
            "Daily Test",
            "Weekly Test",
            "Monthly Test",
            "Coding Assessment",
            "Sectional Mock",
            "Full Mock Test",
            "Interview Assessment"
        ].includes(record.type) &&

        ["Easy", "Medium", "Hard", "Mixed"]
            .includes(record.difficulty) &&

        [
            record.correct,
            record.incorrect,
            record.skipped
        ].every(value =>
            Number.isSafeInteger(value) &&
            value >= 0 &&
            value <= 10000
        ) &&

        Number.isSafeInteger(record.minutes) &&

        record.minutes >= 0 &&

        record.minutes <= 1440 &&

        Number.isFinite(record.marksPerQuestion) &&

        record.marksPerQuestion >= 0.01 &&

        record.marksPerQuestion <= 100 &&

        Number.isFinite(record.negativeMarks) &&

        record.negativeMarks >= 0 &&

        record.negativeMarks <= record.marksPerQuestion &&

        record.correct +
        record.incorrect +
        record.skipped > 0 &&

        typeof record.notes === "string" &&

        typeof record.createdAt === "string" &&

        Number.isFinite(Date.parse(record.createdAt));
}

function loadRecords() {

    return safeStorage.loadArray(
        STORAGE_KEY,
        [],
        isValidTestRecord
    );
}
    function saveRecords() {

    const saved = safeStorage.save(
        STORAGE_KEY,
        records
    );

    if (!saved) {

        alert("Unable to save test records.");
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

    function round(value) {

        return Math.round(value * 100) / 100;

    }

    // SCORE CALCULATION

    function calculateScore(record) {

        const attempted =
            record.correct + record.incorrect;

        const total =
            attempted + record.skipped;

        const maximumMarks =
            total * record.marksPerQuestion;

        const obtainedMarks = round(

            record.correct * record.marksPerQuestion -
            record.incorrect * record.negativeMarks

        );

        const percentage = maximumMarks

            ? round(obtainedMarks / maximumMarks * 100)

            : 0;

        const accuracy = attempted

            ? round(record.correct / attempted * 100)

            : 0;

        const completion = total

            ? round(attempted / total * 100)

            : 0;

        return {

            total,
            attempted,
            maximumMarks: round(maximumMarks),
            obtainedMarks,
            percentage,
            accuracy,
            completion

        };

    }

    function getGrade(percentage) {

        if (percentage >= 90) return "Excellent";

        if (percentage >= 80) return "Very Good";

        if (percentage >= 70) return "Good";

        if (percentage >= 60) return "Improving";

        if (percentage >= 40) return "Needs Practice";

        return "Needs Revision";

    }

    // OVERALL STATISTICS

    function getStats(data = records) {

        const results = data.map(calculateScore);

        const correct = data.reduce(
            (sum, item) => sum + item.correct,
            0
        );

        const incorrect = data.reduce(
            (sum, item) => sum + item.incorrect,
            0
        );

        const attempted = correct + incorrect;

        const average = results.length

            ? round(

                results.reduce(
                    (sum, item) => sum + item.percentage,
                    0
                ) / results.length

            )

            : 0;

        const best = results.length

            ? Math.max(
                ...results.map(item => item.percentage)
            )

            : 0;

        return {

            totalTests: data.length,

            average,

            best,

            accuracy: attempted

                ? round(correct / attempted * 100)

                : 0,

            totalQuestions: results.reduce(
                (sum, item) => sum + item.total,
                0
            ),

            totalMinutes: data.reduce(
                (sum, item) => sum + item.minutes,
                0
            )

        };

    }

    // SUBJECT OPTIONS

    function subjectOptions(category) {

        return subjects[category].map(subject => `

            <option value="${escapeHTML(subject)}">

                ${escapeHTML(subject)}

            </option>

        `).join("");

    }

    // SUBJECT PERFORMANCE

    function renderPerformance() {

        const groups = new Map();

        records.forEach(record => {

            const key =
                record.category + "|" + record.subject;

            if (!groups.has(key)) {

                groups.set(key, []);

            }

            groups.get(key).push(record);

        });

        if (!groups.size) {

            return `

                <div class="panel empty-message">

                    <p>
                        Complete your first test to view
                        subject-wise performance.
                    </p>

                </div>

            `;

        }

        return [...groups.values()].map(group => {

            const stats = getStats(group);

            const width = Math.max(
                0,
                Math.min(100, stats.average)
            );

            return `

                <article class="panel test-performance-card">

                    <div class="panel-heading">

                        <h3>
                            ${escapeHTML(group[0].subject)}
                        </h3>

                        <strong>
                            ${stats.average}%
                        </strong>

                    </div>

                    <div class="progress-track">

                        <div
                            class="progress-fill"
                            style="width:${width}%"
                        ></div>

                    </div>

                    <p>
                        ${stats.totalTests} tests completed
                    </p>

                    <p>
                        Best Score: ${stats.best}%
                    </p>

                    <p>
                        Accuracy: ${stats.accuracy}%
                    </p>

                    <span class="tag
                        ${stats.average >= 80 ? "green" : ""}">

                        ${getGrade(stats.average)}

                    </span>

                </article>

            `;

        }).join("");

    }

    // TEST HISTORY

    function renderHistory(container) {

        const filtered = records

            .filter(record =>

                historyFilter === "all" ||
                record.category === historyFilter

            )

            .sort((a, b) =>

                b.date.localeCompare(a.date) ||
                b.createdAt.localeCompare(a.createdAt)

            );

        const history = container.querySelector(
            "#test-history"
        );

        if (!filtered.length) {

            history.innerHTML = `

                <div class="panel empty-message">

                    <h3>No test records yet</h3>

                    <p>
                        Complete an assessment and save
                        your results here.
                    </p>

                </div>

            `;

            return;

        }

        history.innerHTML = filtered.map(record => {

            const result = calculateScore(record);

            return `

                <article class="panel test-record">

                    <div class="panel-heading">

                        <div>

                            <h3>
                                ${escapeHTML(record.title)}
                            </h3>

                            <p>
                                ${escapeHTML(record.subject)}
                            </p>

                        </div>

                        <span class="tag
                            ${result.percentage >= 80
                                ? "green" : ""}">

                            ${getGrade(result.percentage)}

                        </span>

                    </div>

                    <small>

                        ${formatDate(record.date)}
                        · ${escapeHTML(record.type)}
                        · ${record.minutes} minutes

                    </small>

                    <div class="test-score-banner">

                        <div>

                            <span>Marks Obtained</span>

                            <h2>

                                ${result.obtainedMarks}
                                /
                                ${result.maximumMarks}

                            </h2>

                        </div>

                        <strong>

                            ${result.percentage}%

                        </strong>

                    </div>

                    <div class="practice-result-grid">

                        <div>

                            <span>Questions</span>

                            <strong>${result.total}</strong>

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

                                ${result.attempted
                                    ? result.accuracy + "%"
                                    : "—"}

                            </strong>

                        </div>

                    </div>

                    <p>

                        Completion Rate:
                        ${result.completion}%

                    </p>

                    ${record.notes ? `

                        <div class="mistake-box">

                            <strong>
                                📝 Improvement Notes
                            </strong>

                            <p>
                                ${escapeHTML(record.notes)}
                            </p>

                        </div>

                    ` : ""}

                    <button

                        class="danger-button"

                        data-delete-test="${escapeHTML(record.id)}"

                    >

                        Delete Test

                    </button>

                </article>

            `;

        }).join("");

        history.querySelectorAll("[data-delete-test]")

            .forEach(button => {

                button.addEventListener("click", () => {

                    if (!confirm(
                        "Delete this test record?"
                    )) return;

                    const previous = [...records];

                    records = records.filter(record =>

                        record.id !==
                        button.dataset.deleteTest

                    );

                    if (!saveRecords()) {

                        records = previous;

                        return;

                    }

                    render(container);

                });

            });

    }

    // READ FORM

    function readForm(container) {

        const value = id =>

            container.querySelector(`#${id}`).value;

        return {

            date: value("test-date"),

            title: value("test-title").trim(),

            category: value("test-category"),

            subject: value("test-subject"),

            type: value("test-type"),

            difficulty: value("test-difficulty"),

            correct: Number(value("test-correct")),

            incorrect: Number(value("test-incorrect")),

            skipped: Number(value("test-skipped")),

            marksPerQuestion: Number(
                value("test-positive-marks")
            ),

            negativeMarks: Number(
                value("test-negative-marks")
            ),

            minutes: Number(value("test-minutes")),

            notes: value("test-notes").trim()

        };

    }

    function validScoring(record) {

        return [

            record.correct,
            record.incorrect,
            record.skipped,
            record.minutes

        ].every(number =>

            Number.isInteger(number) &&
            number >= 0

        ) &&

        Number.isFinite(record.marksPerQuestion) &&

        record.marksPerQuestion > 0 &&

        Number.isFinite(record.negativeMarks) &&

        record.negativeMarks >= 0 &&

        record.negativeMarks <= record.marksPerQuestion;

    }

    // LIVE SCORE

    function updateLiveScore(container) {

        const record = readForm(container);

        if (!validScoring(record)) {

            container.querySelector("#live-test-marks")
                .textContent = "Invalid input";

            container.querySelector("#live-test-percentage")
                .textContent = "—";

            container.querySelector("#live-test-accuracy")
                .textContent = "—";

            return;

        }

        const result = calculateScore(record);

        container.querySelector("#live-test-marks")
            .textContent =

                `${result.obtainedMarks}/${result.maximumMarks}`;

        container.querySelector("#live-test-percentage")
            .textContent = result.total

                ? `${result.percentage}%`

                : "—";

        container.querySelector("#live-test-accuracy")
            .textContent = result.attempted

                ? `${result.accuracy}%`

                : "—";

    }

    // CHATGPT TEST GENERATOR

    function generatePrompt(container) {

        const record = readForm(container);

        const count = Number(

            container.querySelector(
                "#test-question-count"
            ).value

        );

        const duration = Number(

            container.querySelector(
                "#test-duration"
            ).value

        );

        if (!record.title) {

            alert("Enter the test title first.");

            return;

        }

        if (

            !Number.isInteger(count) ||
            count < 1 ||
            count > 100

        ) {

            alert("Choose between 1 and 100 questions.");

            return;

        }

        if (

            !Number.isInteger(duration) ||
            duration < 1 ||
            duration > 300

        ) {

            alert("Choose a duration between 1 and 300 minutes.");

            return;

        }

        if (!validScoring(record)) {

            alert("Check the marking scheme.");

            return;

        }

        const instructions = record.category === "it"

            ? `Include conceptual questions, MCQs, debugging and coding exercises wherever appropriate. Use equal marks for each question.`

            : `Use banking exam-style multiple-choice questions with equal marks for each question.`;

        const prompt = `Act as my personal assessment examiner.

Test Title: ${record.title}
Subject: ${record.subject}
Test Type: ${record.type}
Difficulty: ${record.difficulty}
Total Questions: ${count}
Suggested Duration: ${duration} minutes
Marks per Correct Answer: ${record.marksPerQuestion}
Deduction per Incorrect Answer: ${record.negativeMarks}

${instructions}

TEST RULES:

1. Ask one question at a time.
2. Do not reveal answers or hints during the test.
3. Allow me to skip questions.
4. Record my answers without revealing whether they are correct.
5. Evaluate all answers after the test.
6. Explain incorrect answers in simple Telugu with English technical terminology.
7. Identify weak topics.
8. Recommend revision and improvement exercises.
9. Do not assume that a high score alone means job readiness.

FINAL REPORT:

Total Questions:
Correct Answers:
Incorrect Answers:
Skipped Questions:
Marks Obtained:
Maximum Marks:
Percentage:
Accuracy:
Weak Topics:
Improvement Recommendations:

I will use my own timer and record the actual time taken.

Start the assessment with Question 1.`;

        container.querySelector(
            "#generated-test-prompt"
        ).value = prompt;

        container.querySelector(
            "#test-prompt-output"
        ).hidden = false;

    }

    // SAVE TEST

    function saveTest(container) {

        const record = readForm(container);

        if (!record.title) {

            alert("Enter a valid test title.");

            return;

        }

        if (!record.date || record.date > getToday()) {

            alert("Choose a valid test date.");

            return;

        }

        if (!validScoring(record)) {

            alert("Enter valid results and marking scheme.");

            return;

        }

        const total =

            record.correct +
            record.incorrect +
            record.skipped;

        if (total === 0) {

            alert("Record at least one question.");

            return;

        }

        records.push({

            ...record,

            id: crypto.randomUUID(),

            createdAt: new Date().toISOString()

        });

        if (!saveRecords()) {

            records.pop();

            return;

        }

        alert("Test results saved successfully!");

        render(container);

    }

    // RENDER MOCK TEST PAGE

    function render(container) {

        const stats = getStats();

        container.innerHTML = `

            <div class="planner-heading">

                <div>

                    <h1>📝 Mock Tests</h1>

                    <p>
                        Test your knowledge.
                        Measure your improvement.
                    </p>

                </div>

                <span class="tag">
                    Mission 2027
                </span>

            </div>

            <div class="stats-grid">

                <article class="stat-card">

                    <span class="stat-icon">📝</span>

                    <p>Tests Completed</p>

                    <h2>${stats.totalTests}</h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">📊</span>

                    <p>Average Score</p>

                    <h2>

                        ${stats.totalTests
                            ? stats.average + "%"
                            : "—"}

                    </h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">🏆</span>

                    <p>Best Score</p>

                    <h2>

                        ${stats.totalTests
                            ? stats.best + "%"
                            : "—"}

                    </h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">🎯</span>

                    <p>Overall Accuracy</p>

                    <h2>

                        ${stats.totalTests
                            ? stats.accuracy + "%"
                            : "—"}

                    </h2>

                </article>

            </div>

            <div class="panel test-guide">

                <h3>📅 Assessment Strategy</h3>

                <div class="test-guide-grid">

                    <div>

                        <strong>Daily</strong>

                        <p>Short topic assessments</p>

                    </div>

                    <div>

                        <strong>Saturday</strong>

                        <p>Weekly IT and Banking tests</p>

                    </div>

                    <div>

                        <strong>Sunday</strong>

                        <p>Review mistakes and weak topics</p>

                    </div>

                    <div>

                        <strong>Monthly</strong>

                        <p>Combined progress assessment</p>

                    </div>

                </div>

            </div>

            <div class="panel practice-form-panel">

                <h3>➕ Create or Record Assessment</h3>

                <form id="mock-test-form">

                    <div class="practice-form-grid">

                        <label class="practice-label">

                            Test Date

                            <input
                                type="date"
                                id="test-date"
                                value="${getToday()}"
                                max="${getToday()}"
                                required
                            >

                        </label>

                        <label class="practice-label">

                            Test Title

                            <input
                                type="text"
                                id="test-title"
                                placeholder="e.g. Python Week 1 Test"
                                maxlength="150"
                                required
                            >

                        </label>

                        <label class="practice-label">

                            Category

                            <select id="test-category">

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

                            <select id="test-subject">

                                ${subjectOptions("it")}

                            </select>

                        </label>

                        <label class="practice-label">

                            Test Type

                            <select id="test-type">

                                <option>Topic Assessment</option>

                                <option>Daily Test</option>

                                <option>Weekly Test</option>

                                <option>Monthly Test</option>

                                <option>Coding Assessment</option>

                                <option>Sectional Mock</option>

                                <option>Full Mock Test</option>

                                <option>Interview Assessment</option>

                            </select>

                        </label>

                        <label class="practice-label">

                            Difficulty

                            <select id="test-difficulty">

                                <option>Easy</option>

                                <option>Medium</option>

                                <option>Hard</option>

                                <option>Mixed</option>

                            </select>

                        </label>

                        <label class="practice-label">

                            Questions for Generated Test

                            <input
                                type="number"
                                id="test-question-count"
                                value="20"
                                min="1"
                                max="100"
                            >

                        </label>

                        <label class="practice-label">

                            Suggested Duration (Minutes)

                            <input
                                type="number"
                                id="test-duration"
                                value="30"
                                min="1"
                                max="300"
                            >

                        </label>

                        <label class="practice-label">

                            Marks per Correct Answer

                            <input
                                type="number"
                                id="test-positive-marks"
                                value="1"
                                min="0.01"
                                max="100"
                                step="0.01"
                                required
                            >

                        </label>

                        <label class="practice-label">

                            Negative Marks per Wrong Answer

                            <input
                                type="number"
                                id="test-negative-marks"
                                value="0"
                                min="0"
                                max="100"
                                step="0.01"
                                required
                            >

                        </label>

                    </div>

                    <button

                        type="button"

                        class="secondary-button"

                        id="generate-test-prompt"

                    >

                        ✨ Generate ChatGPT Mock Test

                    </button>

                    <div id="test-prompt-output" hidden>

                        <textarea

                            id="generated-test-prompt"

                            rows="14"

                            readonly

                        ></textarea>

                        <div class="practice-actions">

                            <button

                                type="button"

                                class="primary-button"

                                id="copy-test-prompt"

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

                        Record Test Results

                    </h3>

                    <div class="practice-form-grid">

                        <label class="practice-label">

                            Correct Answers

                            <input
                                type="number"
                                id="test-correct"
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
                                id="test-incorrect"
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
                                id="test-skipped"
                                value="0"
                                min="0"
                                max="10000"
                                required
                            >

                        </label>

                        <label class="practice-label">

                            Actual Time Taken (Minutes)

                            <input
                                type="number"
                                id="test-minutes"
                                value="0"
                                min="0"
                                max="1440"
                                required
                            >

                        </label>

                    </div>

                    <div class="test-live-grid">

                        <div>

                            <span>Marks</span>

                            <strong id="live-test-marks">

                                0/0

                            </strong>

                        </div>

                        <div>

                            <span>Percentage</span>

                            <strong id="live-test-percentage">

                                —

                            </strong>

                        </div>

                        <div>

                            <span>Accuracy</span>

                            <strong id="live-test-accuracy">

                                —

                            </strong>

                        </div>

                    </div>

                    <label class="practice-label">

                        Weak Topics & Improvement Notes

                        <textarea

                            id="test-notes"

                            rows="4"

                            maxlength="5000"

                            placeholder="What went wrong? What should you revise before the next test?"

                        ></textarea>

                    </label>

                    <button

                        type="submit"

                        class="primary-button"

                    >

                        Save Test Results

                    </button>

                </form>

            </div>

            <h2 class="section-title">

                📊 Subject-wise Performance

            </h2>

            <div class="test-performance-grid">

                ${renderPerformance()}

            </div>

            <h2 class="section-title">

                📋 Test History

            </h2>

            <div class="syllabus-filters">

                <select id="test-history-filter"
                        aria-label="Filter test history">

                    ${[

                        ["all", "All Tests"],

                        ["it", "IT Tests"],

                        ["banking", "Banking Tests"]

                    ].map(([value, label]) => `

                        <option

                            value="${value}"

                            ${historyFilter === value
                                ? "selected" : ""}

                        >

                            ${label}

                        </option>

                    `).join("")}

                </select>

            </div>

            <div

                class="test-history"

                id="test-history"

            ></div>

            <div class="motivation-card">

                <h3>💡 Assessment Rule</h3>

                <p>

                    Every test reveals your current ability.
                    Review your mistakes, strengthen weak
                    concepts and improve your next score.

                </p>

            </div>

        `;

        renderHistory(container);

        bindEvents(container);

        updateLiveScore(container);

    }

    // EVENTS

    function bindEvents(container) {

        container.querySelector("#test-category")

            .addEventListener("change", event => {

                const category = event.target.value;

                container.querySelector("#test-subject")

                    .innerHTML = subjectOptions(category);

                container.querySelector("#test-negative-marks")

                    .value = category === "banking"
                        ? "0.25"
                        : "0";

                updateLiveScore(container);

            });

        [

            "#test-correct",

            "#test-incorrect",

            "#test-skipped",

            "#test-positive-marks",

            "#test-negative-marks",

            "#test-minutes"

        ].forEach(selector => {

            container.querySelector(selector)

                .addEventListener("input", () => {

                    updateLiveScore(container);

                });

        });

        container.querySelector("#mock-test-form")

            .addEventListener("submit", event => {

                event.preventDefault();

                saveTest(container);

            });

        container.querySelector("#test-history-filter")

            .addEventListener("change", event => {

                historyFilter = event.target.value;

                renderHistory(container);

            });

        container.querySelector("#generate-test-prompt")

            .addEventListener("click", () => {

                generatePrompt(container);

            });

        container.querySelector("#copy-test-prompt")

            .addEventListener("click", async () => {

                const textarea = container.querySelector(
                    "#generated-test-prompt"
                );

                try {

                    await navigator.clipboard.writeText(
                        textarea.value
                    );

                    alert("Test prompt copied!");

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

        calculateScore

    };

})();