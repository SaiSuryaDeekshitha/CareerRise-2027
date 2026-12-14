const monthlyRoadmap = (() => {

    const STORAGE_KEY = "careerrise-roadmap-v1";

    const months = [

        {
            id: "2026-12",
            name: "December 2026",
            period: "Dec 14 – Dec 31",
            title: "Build Strong Foundations",
            icon: "🌱",

            it: [
                "Python variables and data types",
                "Operators and conditional statements",
                "Loops and functions",
                "Strings, lists, tuples and dictionaries",
                "Independent Python coding practice",
                "Logic building exercises",
                "CareerNest development"
            ],

            banking: [
                "Number system and simplification",
                "Basic percentages",
                "Number series",
                "Basic reasoning concepts",
                "English grammar fundamentals",
                "Daily current affairs"
            ],

            milestones: [
                "Week 1: Python basics and aptitude fundamentals",
                "Week 2: Python functions and data structures",
                "Remaining days: Revision and assessment"
            ]
        },

        {
            id: "2027-01",
            name: "January 2027",
            period: "Jan 1 – Jan 31",
            title: "Strengthen Programming Skills",
            icon: "🐍",

            it: [
                "Advanced Python concepts",
                "Object Oriented Programming",
                "Exception handling",
                "File handling",
                "SQL fundamentals",
                "SQL joins and queries",
                "Git and GitHub",
                "Complete CareerNest by January 15",
                "Prepare first resume",
                "Start suitable job applications"
            ],

            banking: [
                "Ratio and proportion",
                "Profit and loss",
                "Simple and compound interest",
                "Time and work",
                "Coding and decoding",
                "Blood relations",
                "English vocabulary",
                "Weekly sectional tests"
            ],

            milestones: [
                "Week 1: Advanced Python",
                "Week 2: OOP and CareerNest completion",
                "Week 3: SQL and GitHub",
                "Week 4: Programming assessment and resume"
            ]
        },

        {
            id: "2027-02",
            name: "February 2027",
            period: "Feb 1 – Feb 28",
            title: "Frontend and Problem Solving",
            icon: "💻",

            it: [
                "Time and space complexity",
                "Arrays and strings",
                "Searching and sorting",
                "HTML revision",
                "CSS and responsive design",
                "JavaScript fundamentals",
                "DOM manipulation",
                "Build a frontend mini project"
            ],

            banking: [
                "Time speed and distance",
                "Averages and mixtures",
                "Data interpretation",
                "Syllogisms",
                "Inequalities",
                "Reading comprehension",
                "Error spotting",
                "Sectional mock tests"
            ],

            milestones: [
                "Week 1: DSA fundamentals",
                "Week 2: HTML and CSS",
                "Week 3: JavaScript",
                "Week 4: Mini project and assessment"
            ]
        },

        {
            id: "2027-03",
            name: "March 2027",
            period: "Mar 1 – Mar 31",
            title: "Full Stack Development",
            icon: "🚀",

            it: [
                "Advanced JavaScript",
                "Asynchronous JavaScript",
                "React components and props",
                "React state and hooks",
                "React practical project",
                "Flask fundamentals",
                "Flask routing and templates",
                "Database integration",
                "Stack and queue problems"
            ],

            banking: [
                "Advanced puzzles",
                "Seating arrangements",
                "Advanced data interpretation",
                "Banking terminology",
                "RBI and banking fundamentals",
                "English sectional practice",
                "Timed mock tests"
            ],

            milestones: [
                "Week 1: Advanced JavaScript",
                "Week 2: React fundamentals",
                "Week 3: React project",
                "Week 4: Flask and database integration"
            ]
        },

        {
            id: "2027-04",
            name: "April 2027",
            period: "Apr 1 – Apr 30",
            title: "Build Real Applications",
            icon: "🛠️",

            it: [
                "REST API development",
                "Authentication and authorization",
                "Database design",
                "DBMS fundamentals",
                "SQL advanced queries",
                "Full Stack project development",
                "Software testing",
                "Debugging practice",
                "Linked lists and recursion"
            ],

            banking: [
                "Complete remaining quant topics",
                "Complete remaining reasoning topics",
                "Complete English syllabus",
                "Banking and financial awareness",
                "Computer knowledge",
                "IBPS SO IT technical revision",
                "Combined banking mock tests"
            ],

            milestones: [
                "Week 1: APIs and authentication",
                "Week 2: Database design and DBMS",
                "Week 3: Full Stack project",
                "Week 4: Testing and assessment"
            ]
        },

        {
            id: "2027-05",
            name: "May 2027",
            period: "May 1 – May 31",
            title: "Become Interview Ready",
            icon: "🎯",

            it: [
                "Operating Systems",
                "Computer Networks",
                "Cloud computing fundamentals",
                "Application deployment",
                "DSA revision",
                "Trees and hashing fundamentals",
                "GitHub portfolio improvement",
                "Technical interview preparation",
                "Resume improvement"
            ],

            banking: [
                "Full-length mock tests",
                "Calculation speed improvement",
                "Accuracy improvement",
                "Weak topic revision",
                "Banking awareness revision",
                "Current affairs revision",
                "Time management practice"
            ],

            milestones: [
                "Week 1: Operating Systems",
                "Week 2: Computer Networks and cloud",
                "Week 3: Deployment and portfolio",
                "Week 4: Interview assessments"
            ]
        },

        {
            id: "2027-06",
            name: "June 2027",
            period: "Jun 1 – Jun 30",
            title: "Job Readiness and Final Revision",
            icon: "🏆",

            it: [
                "Python complete revision",
                "SQL complete revision",
                "Full Stack complete revision",
                "DSA coding assessments",
                "Technical mock interviews",
                "HR mock interviews",
                "Project presentation practice",
                "Final resume and portfolio review",
                "Consistent job applications",
                "Final job readiness assessment"
            ],

            banking: [
                "Full syllabus revision",
                "Full-length mock examinations",
                "Previous question practice",
                "Weak topic improvement",
                "Current affairs revision",
                "Banking awareness revision",
                "Final performance assessment"
            ],

            milestones: [
                "Week 1: Technical revision",
                "Week 2: Coding assessments",
                "Week 3: Mock interviews",
                "Week 4: Final readiness assessment"
            ]
        }

    ];

    // LOCAL STORAGE

    function loadProgress() {

        try {

            const saved = JSON.parse(
                localStorage.getItem(STORAGE_KEY)
            );

            return saved &&
                typeof saved === "object" &&
                !Array.isArray(saved)

                ? saved

                : {};

        } catch (error) {

            return {};

        }

    }

    let progress = loadProgress();

    let selectedMonth = "";

    function saveProgress() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(progress)
            );

            return true;

        } catch (error) {

            alert("Unable to save roadmap progress.");

            return false;

        }

    }

    function escapeHTML(value) {

        return String(value ?? "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#39;");

    }

    function getCurrentMonth() {

        const parts = new Intl.DateTimeFormat("en-GB", {

            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit"

        }).formatToParts(new Date());

        const year = parts.find(
            part => part.type === "year"
        ).value;

        const month = parts.find(
            part => part.type === "month"
        ).value;

        return `${year}-${month}`;

    }

    function getMonthData(id) {

        if (!progress[id]) {

            progress[id] = {

                completed: {},
                notes: ""

            };

        }

        return progress[id];

    }

    // PROGRESS CALCULATION

    function getMonthStats(month) {

        const data = getMonthData(month.id);

        const keys = [

            ...month.it.map((_, index) =>
                `it-${index}`
            ),

            ...month.banking.map((_, index) =>
                `banking-${index}`
            ),

            ...month.milestones.map((_, index) =>
                `milestone-${index}`
            )

        ];

        const total = keys.length;

        const completed = keys.filter(
            key => data.completed[key] === true
        ).length;

        return {

            total,

            completed,

            percentage: total

                ? Math.round(completed / total * 100)

                : 0

        };

    }

    function getStats() {

        let total = 0;

        let completed = 0;

        let completedMonths = 0;

        months.forEach(month => {

            const stats = getMonthStats(month);

            total += stats.total;

            completed += stats.completed;

            if (stats.completed === stats.total) {

                completedMonths++;

            }

        });

        return {

            total,

            completed,

            completedMonths,

            percentage: total

                ? Math.round(completed / total * 100)

                : 0

        };

    }

    function getStatus(month) {

        const stats = getMonthStats(month);

        if (stats.completed === stats.total) {

            return "Completed";

        }

        if (month.id === getCurrentMonth()) {

            return "Current Month";

        }

        if (stats.completed > 0) {

            return "In Progress";

        }

        if (month.id < getCurrentMonth()) {

            return "Pending Targets";

        }

        return "Upcoming";

    }

    // MONTH CARDS

    function renderMonthCard(month) {

        const stats = getMonthStats(month);

        const status = getStatus(month);

        return `

            <article class="panel roadmap-card
                ${selectedMonth === month.id
                    ? "selected-month" : ""}">

                <div class="panel-heading">

                    <span class="roadmap-icon">

                        ${month.icon}

                    </span>

                    <span class="tag
                        ${status === "Completed"
                            ? "green" : ""}">

                        ${status}

                    </span>

                </div>

                <h3>${month.name}</h3>

                <small>${month.period}</small>

                <p>${month.title}</p>

                <div class="panel-heading">

                    <span>

                        ${stats.completed}/${stats.total}
                        targets

                    </span>

                    <strong>

                        ${stats.percentage}%

                    </strong>

                </div>

                <div class="progress-track">

                    <div
                        class="progress-fill"
                        style="width:${stats.percentage}%"
                    ></div>

                </div>

                <button

                    class="secondary-button"

                    data-roadmap-month="${month.id}"

                >

                    View Monthly Plan →

                </button>

            </article>

        `;

    }

    // TASK CHECKLIST

    function renderTasks(month, tasks, type) {

        const data = getMonthData(month.id);

        return tasks.map((task, index) => {

            const key = `${type}-${index}`;

            const checked =
                data.completed[key] === true;

            return `

                <label class="roadmap-task
                    ${checked ? "task-completed" : ""}">

                    <input

                        type="checkbox"

                        data-roadmap-task="${key}"

                        ${checked ? "checked" : ""}

                    >

                    <span>

                        ${escapeHTML(task)}

                    </span>

                </label>

            `;

        }).join("");

    }

    // MONTH DETAILS

    function renderDetails(container) {

        const month = months.find(
            item => item.id === selectedMonth
        );

        if (!month) return;

        const data = getMonthData(month.id);

        const stats = getMonthStats(month);

        const details = container.querySelector(
            "#roadmap-details"
        );

        details.innerHTML = `

            <div class="panel roadmap-detail-header">

                <div>

                    <h2>

                        ${month.icon} ${month.name}

                    </h2>

                    <p>${month.title}</p>

                </div>

                <strong id="month-progress">

                    ${stats.percentage}%

                </strong>

            </div>

            <div class="roadmap-target-grid">

                <article class="panel">

                    <h3>💻 IT Preparation Targets</h3>

                    <div class="roadmap-task-list">

                        ${renderTasks(
                            month,
                            month.it,
                            "it"
                        )}

                    </div>

                </article>

                <article class="panel">

                    <h3>🏦 Banking Preparation Targets</h3>

                    <div class="roadmap-task-list">

                        ${renderTasks(
                            month,
                            month.banking,
                            "banking"
                        )}

                    </div>

                </article>

            </div>

            <article class="panel roadmap-milestones">

                <h3>📅 Weekly Milestones</h3>

                <div class="roadmap-task-list">

                    ${renderTasks(
                        month,
                        month.milestones,
                        "milestone"
                    )}

                </div>

            </article>

            <article class="panel roadmap-notes">

                <h3>📒 Monthly Review Notes</h3>

                <p>

                    Record achievements, weak areas
                    and changes needed for next month.

                </p>

                <textarea

                    id="roadmap-notes-input"

                    rows="5"

                    maxlength="10000"

                    placeholder="What improved this month?"

                >${escapeHTML(data.notes)}</textarea>

                <button

                    class="primary-button"

                    id="save-roadmap-notes"

                >

                    Save Monthly Notes

                </button>

            </article>

        `;

        bindTaskEvents(container, month);

    }

    // UPDATE STATISTICS

    function updateStats(container) {

        const stats = getStats();

        container.querySelector("#roadmap-total")
            .textContent = stats.total;

        container.querySelector("#roadmap-completed")
            .textContent = stats.completed;

        container.querySelector("#roadmap-percentage")
            .textContent = `${stats.percentage}%`;

        container.querySelector("#roadmap-months")
            .textContent =
                `${stats.completedMonths}/${months.length}`;

        container.querySelector("#roadmap-overall-bar")
            .style.width = `${stats.percentage}%`;

    }

    function renderMonthCards(container) {

        container.querySelector("#roadmap-grid")
            .innerHTML = months.map(renderMonthCard).join("");

        container.querySelectorAll("[data-roadmap-month]")

            .forEach(button => {

                button.addEventListener("click", () => {

                    selectedMonth =
                        button.dataset.roadmapMonth;

                    renderMonthCards(container);

                    renderDetails(container);

                    container.querySelector(
                        "#roadmap-details"
                    ).scrollIntoView({

                        behavior: "smooth",

                        block: "start"

                    });

                });

            });

    }

    // TASK EVENTS

    function bindTaskEvents(container, month) {

        const data = getMonthData(month.id);

        container.querySelectorAll("[data-roadmap-task]")

            .forEach(checkbox => {

                checkbox.addEventListener("change", () => {

                    const key =
                        checkbox.dataset.roadmapTask;

                    const previous =
                        data.completed[key] === true;

                    data.completed[key] = checkbox.checked;

                    if (!saveProgress()) {

                        data.completed[key] = previous;

                        checkbox.checked = previous;

                        return;

                    }

                    checkbox.closest(".roadmap-task")

                        .classList.toggle(

                            "task-completed",

                            checkbox.checked

                        );

                    const stats = getMonthStats(month);

                    container.querySelector(
                        "#month-progress"
                    ).textContent = `${stats.percentage}%`;

                    updateStats(container);

                    renderMonthCards(container);

                });

            });

        container.querySelector("#save-roadmap-notes")

            .addEventListener("click", event => {

                const previous = data.notes;

                data.notes = container.querySelector(
                    "#roadmap-notes-input"
                ).value.trim();

                if (!saveProgress()) {

                    data.notes = previous;

                    return;

                }

                const button = event.currentTarget;

                button.textContent = "✓ Notes Saved";

                setTimeout(() => {

                    button.textContent =
                        "Save Monthly Notes";

                }, 1500);

            });

    }

    // MAIN RENDER FUNCTION

    function render(container) {

        if (!selectedMonth) {

            const current = getCurrentMonth();

            selectedMonth = months.some(
                month => month.id === current
            )

                ? current

                : current < months[0].id

                    ? months[0].id

                    : months[months.length - 1].id;

        }

        container.innerHTML = `

            <div class="planner-heading">

                <div>

                    <h1>🗺️ Monthly Roadmap</h1>

                    <p>

                        December 2026 – June 2027

                    </p>

                </div>

                <span class="tag">Mission 2027</span>

            </div>

            <div class="stats-grid">

                <article class="stat-card">

                    <span class="stat-icon">🎯</span>

                    <p>Total Roadmap Targets</p>

                    <h2 id="roadmap-total">0</h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">✅</span>

                    <p>Completed Targets</p>

                    <h2 id="roadmap-completed">0</h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">📈</span>

                    <p>Roadmap Progress</p>

                    <h2 id="roadmap-percentage">0%</h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">📅</span>

                    <p>Months Completed</p>

                    <h2 id="roadmap-months">0/7</h2>

                </article>

            </div>

            <div class="panel roadmap-overview">

                <h3>Journey to Job Readiness</h3>

                <p>

                    Preparation Start: December 14, 2026

                </p>

                <p>

                    Target Date: June 30, 2027

                </p>

                <div class="progress-track">

                    <div

                        class="progress-fill"

                        id="roadmap-overall-bar"

                        style="width:0%"

                    ></div>

                </div>

            </div>

            <h2 class="section-title">

                Monthly Preparation Plan

            </h2>

            <div

                class="roadmap-grid"

                id="roadmap-grid"

            ></div>

            <h2 class="section-title">

                Selected Month Targets

            </h2>

            <div id="roadmap-details"></div>

            <div class="motivation-card">

                <h3>✨ Focus on Real Improvement</h3>

                <p>

                    Complete targets only after learning,
                    independent practice and revision.
                    Do not rush through topics just to
                    increase your progress percentage.

                </p>

            </div>

        `;

        updateStats(container);

        renderMonthCards(container);

        renderDetails(container);

    }

    return {

        render,

        getStats

    };

})();