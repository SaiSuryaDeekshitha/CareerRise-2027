const dailyPlanner = (() => {

    const STORAGE_KEY = "careerrise-planner-v1";

    const defaultTasks = [
        {
            id: "it1",
            session: "Morning",
            category: "IT",
            time: "10:00 – 10:30 AM",
            title: "Technical Assessment",
            minutes: 30
        },
        {
            id: "it2",
            session: "Morning",
            category: "IT",
            time: "10:30 – 11:30 AM",
            title: "Technical Learning",
            minutes: 60
        },
        {
            id: "it3",
            session: "Morning",
            category: "IT",
            time: "11:45 AM – 1:00 PM",
            title: "Coding Practice",
            minutes: 75
        },
        {
            id: "it4",
            session: "Afternoon",
            category: "IT",
            time: "2:00 – 3:00 PM",
            title: "CareerNest Project",
            minutes: 60
        },
        {
            id: "it5",
            session: "Afternoon",
            category: "IT",
            time: "3:15 – 4:30 PM",
            title: "Technical Revision",
            minutes: 75
        },
        {
            id: "bank1",
            session: "Night",
            category: "Banking",
            time: "9:00 – 9:45 PM",
            title: "Quantitative Aptitude",
            minutes: 45
        },
        {
            id: "bank2",
            session: "Night",
            category: "Banking",
            time: "9:45 – 10:15 PM",
            title: "Reasoning",
            minutes: 30
        },
        {
            id: "bank3",
            session: "Night",
            category: "Banking",
            time: "10:15 – 10:45 PM",
            title: "English",
            minutes: 30
        },
        {
            id: "bank4",
            session: "Night",
            category: "Banking",
            time: "10:45 – 11:00 PM",
            title: "Current Affairs",
            minutes: 15
        }
    ];

    function today() {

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

    function loadData() {

        try {

            const saved = JSON.parse(
                localStorage.getItem(STORAGE_KEY)
            );

            if (saved && saved.days) {
                return saved;
            }

        } catch (error) {
            console.error("Unable to load planner data.", error);
        }

        return {
            days: {},
            timer: null
        };
    }

    let data = loadData();
    let selectedDate = today();
    let container = null;

    function saveData() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(data)
            );

            const status = document.getElementById("save-status");

            if (status) {
                status.textContent = "✓ All changes saved";
            }

        } catch (error) {

            const status = document.getElementById("save-status");

            if (status) {
                status.textContent = "⚠ Unable to save data";
            }

            console.error(error);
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

    function createTasks(date) {

        const weekday = new Date(
            date + "T00:00:00Z"
        ).getUTCDay();

        if (weekday === 0) {

            return [
                {
                    id: "sun1",
                    session: "Morning",
                    category: "IT",
                    time: "10:00 – 11:00 AM",
                    title: "Weekly Progress Review",
                    minutes: 60,
                    completed: false
                },
                {
                    id: "sun2",
                    session: "Night",
                    category: "Banking",
                    time: "9:00 – 10:00 PM",
                    title: "Light Revision",
                    minutes: 60,
                    completed: false
                }
            ];
        }

        return defaultTasks.map(task => {

            let title = task.title;

            if (weekday === 6) {

                const saturdayTitles = {
                    it1: "Technical Theory Test",
                    it2: "Coding Assessment",
                    it3: "DSA Assessment",
                    it4: "CareerNest Testing",
                    it5: "IT Test Analysis",
                    bank1: "Quantitative Aptitude Test",
                    bank2: "Reasoning Test",
                    bank3: "English Test",
                    bank4: "Banking Test Analysis"
                };

                title = saturdayTitles[task.id] || title;
            }

            if (date === "2026-12-14") {

                const dayOneTitles = {
                    it1: "Python Assessment",
                    it2: "Python Learning",
                    it3: "Python Coding Practice",
                    it5: "Python Revision"
                };

                title = dayOneTitles[task.id] || title;
            }

            return {
                ...task,
                title,
                completed: false
            };
        });
    }

    function getDay(date) {

        if (!data.days[date]) {

            data.days[date] = {
                tasks: createTasks(date),
                sessions: [],
                reflection: ""
            };

            saveData();
        }

        return data.days[date];
    }

    function getStats(date = today()) {

        const day = data.days[date];

        const tasks = day ? day.tasks : createTasks(date);
        const sessions = day ? day.sessions : [];

        const completed = tasks.filter(
            task => task.completed
        ).length;

        const itTasks = tasks.filter(
            task => task.category === "IT"
        );

        const bankTasks = tasks.filter(
            task => task.category === "Banking"
        );

        const percentage = (done, total) =>
            total ? Math.round(done / total * 100) : 0;

        const studySeconds = sessions.reduce(
            (total, session) => total + session.seconds,
            0
        );

        return {

            completed,
            total: tasks.length,

            progress: percentage(
                completed,
                tasks.length
            ),

            itProgress: percentage(
                itTasks.filter(task => task.completed).length,
                itTasks.length
            ),

            bankingProgress: percentage(
                bankTasks.filter(task => task.completed).length,
                bankTasks.length
            ),

            studySeconds,

            targetMinutes: tasks.reduce(
                (total, task) => total + task.minutes,
                0
            )
        };
    }

    function formatDuration(seconds) {

        seconds = Math.max(0, Math.floor(seconds));

        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const remaining = seconds % 60;

        return [hours, minutes, remaining]
            .map(number => String(number).padStart(2, "0"))
            .join(":");
    }

    function formatDate(date) {

        return new Intl.DateTimeFormat("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "UTC"
        }).format(new Date(date + "T00:00:00Z"));
    }

    function changeDate(amount) {

        const date = new Date(
            selectedDate + "T00:00:00Z"
        );

        date.setUTCDate(date.getUTCDate() + amount);

        selectedDate = date.toISOString().slice(0, 10);

        render(container);
    }

    function timerSeconds() {

        if (!data.timer) return 0;

        let seconds = data.timer.elapsed;

        if (data.timer.startedAt !== null) {

            seconds += Math.max(
                0,
                Math.floor(
                    (Date.now() - data.timer.startedAt) / 1000
                )
            );
        }

        return seconds;
    }

    function updateTimer() {

        const display = document.getElementById("timer-display");

        if (display) {

            display.textContent = formatDuration(
                timerSeconds()
            );
        }
    }

    function startTimer(taskId) {

        if (data.timer) {
            alert("Finish the existing study session first.");
            return;
        }

        if (selectedDate !== today()) {
            alert("Start study sessions from today's planner.");
            return;
        }

        const task = getDay(selectedDate).tasks.find(
            item => item.id === taskId
        );

        if (!task) return;

        data.timer = {
            date: selectedDate,
            taskId: task.id,
            title: task.title,
            category: task.category,
            elapsed: 0,
            startedAt: Date.now()
        };

        saveData();
        render(container);
    }

    function pauseTimer() {

        if (!data.timer) return;

        data.timer.elapsed = timerSeconds();
        data.timer.startedAt = null;

        saveData();
        render(container);
    }

    function resumeTimer() {

        if (!data.timer) return;

        data.timer.startedAt = Date.now();

        saveData();
        render(container);
    }

    function stopTimer() {

        if (!data.timer) return;

        const timer = data.timer;
        const seconds = timerSeconds();

        if (seconds > 0) {

            getDay(timer.date).sessions.push({
                taskId: timer.taskId,
                title: timer.title,
                category: timer.category,
                seconds,
                savedAt: new Date().toISOString()
            });
        }

        data.timer = null;

        saveData();
        render(container);
    }

    function getStreak() {

        let streak = 0;

        const date = new Date(
            today() + "T00:00:00Z"
        );

        function studied(day) {

            const record = data.days[day];

            return Boolean(
                record && (
                    record.tasks.some(task => task.completed) ||
                    record.sessions.some(session => session.seconds > 0)
                )
            );
        }

        if (!studied(today())) {
            date.setUTCDate(date.getUTCDate() - 1);
        }

        while (studied(date.toISOString().slice(0, 10))) {

            streak++;

            date.setUTCDate(date.getUTCDate() - 1);
        }

        return streak;
    }

    function renderTasks(day, session) {

        return day.tasks
            .filter(task => task.session === session)
            .map(task => `

                <div class="planner-task
                    ${task.completed ? "task-completed" : ""}">

                    <input
                        type="checkbox"
                        class="task-checkbox"
                        data-task="${escapeHTML(task.id)}"
                        aria-label="Complete ${escapeHTML(task.title)}"
                        ${task.completed ? "checked" : ""}
                    >

                    <div class="task-details">

                        <input
                            class="task-title-input"
                            data-title="${escapeHTML(task.id)}"
                            aria-label="Task title"
                            value="${escapeHTML(task.title)}"
                        >

                        <small>
                            ${escapeHTML(task.time)}
                            · ${task.minutes} min
                        </small>

                    </div>

                    <button
                        class="secondary-button"
                        data-start="${escapeHTML(task.id)}"
                        ${data.timer || selectedDate !== today()
                            ? "disabled" : ""}
                    >
                        ▶ Study
                    </button>

                </div>

            `).join("");
    }

    function renderHistory() {

        const dates = Object.keys(data.days)
            .filter(date => date <= today())
            .sort()
            .reverse();

        if (!dates.length) {

            return `
                <p class="empty-message">
                    Your study history will appear here.
                </p>
            `;
        }

        return dates.map(date => {

            const stats = getStats(date);

            return `

                <tr>
                    <td>${escapeHTML(date)}</td>

                    <td>
                        ${stats.completed}/${stats.total}
                    </td>

                    <td>${stats.progress}%</td>

                    <td>
                        ${formatDuration(stats.studySeconds)}
                    </td>

                    <td>
                        <button
                            class="secondary-button"
                            data-history="${escapeHTML(date)}"
                        >
                            View
                        </button>
                    </td>
                </tr>

            `;

        }).join("");
    }

    function render(target) {

        container = target;

        const day = getDay(selectedDate);
        const stats = getStats(selectedDate);

        target.innerHTML = `

            <div class="planner-heading">

                <div>
                    <h1>Daily Study Planner</h1>
                    <p>Plan your day. Track every step.</p>
                </div>

                <span id="save-status" class="save-status">
                    ✓ Auto-save enabled
                </span>

            </div>

            <div class="panel date-navigation">

                <button
                    class="secondary-button"
                    id="previous-day"
                >←</button>

                <input
                    type="date"
                    id="planner-date"
                    value="${escapeHTML(selectedDate)}"
                >

                <button
                    class="secondary-button"
                    id="next-day"
                >→</button>

                <button
                    class="secondary-button"
                    id="today-button"
                >Today</button>

            </div>

            <h2 class="section-title">
                ${formatDate(selectedDate)}
            </h2>

            <div class="stats-grid">

                <article class="stat-card">
                    <p>Daily Progress</p>
                    <h2>${stats.progress}%</h2>
                </article>

                <article class="stat-card">
                    <p>Tasks Completed</p>
                    <h2>${stats.completed}/${stats.total}</h2>
                </article>

                <article class="stat-card">
                    <p>Actual Study Time</p>
                    <h2>${formatDuration(stats.studySeconds)}</h2>
                </article>

                <article class="stat-card">
                    <p>Study Target</p>
                    <h2>${stats.targetMinutes / 60} hrs</h2>
                </article>

            </div>

            <div class="panel">

                <h3>Daily Completion</h3>

                <div class="progress-track">
                    <div class="progress-fill"
                        style="width:${stats.progress}%">
                    </div>
                </div>

                <div class="planner-progress-grid">

                    <div>
                        <p>IT Tasks — ${stats.itProgress}%</p>

                        <div class="progress-track">
                            <div class="progress-fill"
                                style="width:${stats.itProgress}%">
                            </div>
                        </div>
                    </div>

                    <div>
                        <p>
                            Banking Tasks — ${stats.bankingProgress}%
                        </p>

                        <div class="progress-track">
                            <div class="progress-fill banking-fill"
                                style="width:${stats.bankingProgress}%">
                            </div>
                        </div>
                    </div>

                </div>

            </div>

            <h2 class="section-title">Study Timer</h2>

            <div class="panel timer-panel">

                <p>
                    ${data.timer
                        ? escapeHTML(data.timer.title)
                        : "Select a task to start studying"}
                </p>

                <h1 id="timer-display">
                    ${formatDuration(timerSeconds())}
                </h1>

                <div class="timer-actions">

                    <button
                        id="pause-timer"
                        class="secondary-button"
                        ${!data.timer ||
                          data.timer.startedAt === null
                            ? "disabled" : ""}
                    >Pause</button>

                    <button
                        id="resume-timer"
                        class="secondary-button"
                        ${!data.timer ||
                          data.timer.startedAt !== null
                            ? "disabled" : ""}
                    >Resume</button>

                    <button
                        id="stop-timer"
                        class="action-button"
                        ${!data.timer ? "disabled" : ""}
                    >Stop & Save</button>

                </div>

                <small>
                    Pause or stop the timer when you take a break.
                </small>

            </div>

            ${["Morning", "Afternoon", "Night"]
                .filter(session =>
                    day.tasks.some(task => task.session === session)
                )
                .map(session => `

                    <h2 class="section-title">
                        ${session === "Morning" ? "☀️" :
                          session === "Afternoon" ? "🌤️" : "🌙"}
                        ${session} Session
                    </h2>

                    <div class="panel task-panel">
                        ${renderTasks(day, session)}
                    </div>

                `).join("")}

            <h2 class="section-title">Daily Reflection</h2>

            <div class="panel">

                <label for="daily-reflection">
                    What did you learn today?
                    What needs improvement?
                </label>

                <textarea
                    id="daily-reflection"
                    class="reflection-input"
                    placeholder="Write your daily reflection..."
                >${escapeHTML(day.reflection)}</textarea>

                <small>Your notes are saved automatically.</small>

            </div>

            <h2 class="section-title">Study History</h2>

            <div class="panel history-wrapper">

                <table class="history-table">

                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Tasks</th>
                            <th>Progress</th>
                            <th>Study Time</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${renderHistory()}
                    </tbody>

                </table>

            </div>

            <h2 class="section-title">Data Backup</h2>

            <div class="panel">

                <p>
                    Download a backup regularly to protect
                    your study history.
                </p>

                <div class="backup-actions">

                    <button
                        class="action-button"
                        id="export-backup"
                    >
                        Download Backup
                    </button>

                    <button
                        class="secondary-button"
                        id="import-backup"
                    >
                        Restore Backup
                    </button>

                    <input
                        type="file"
                        id="backup-file"
                        accept=".json,application/json"
                        hidden
                    >

                </div>

            </div>

        `;

        bindEvents(target);
    }

    function exportBackup() {

        const backup = {
            version: 1,
            exportedAt: new Date().toISOString(),
            planner: {
                days: data.days,
                timer: null
            }
        };

        const blob = new Blob(
            [JSON.stringify(backup, null, 2)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = `CareerRise-Backup-${today()}.json`;

        link.click();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function validBackup(backup) {

        if (
            !backup ||
            backup.version !== 1 ||
            !backup.planner ||
            !backup.planner.days ||
            typeof backup.planner.days !== "object" ||
            Array.isArray(backup.planner.days)
        ) {
            return false;
        }

        return Object.entries(backup.planner.days)
            .every(([date, day]) =>

                /^\d{4}-\d{2}-\d{2}$/.test(date) &&

                day &&
                typeof day.reflection === "string" &&
                Array.isArray(day.tasks) &&
                Array.isArray(day.sessions) &&

                day.tasks.every(task =>

                    task &&
                    typeof task.id === "string" &&
                    typeof task.title === "string" &&
                    typeof task.time === "string" &&
                    typeof task.completed === "boolean" &&
                    ["IT", "Banking"].includes(task.category) &&
                    ["Morning", "Afternoon", "Night"]
                        .includes(task.session) &&
                    Number.isFinite(task.minutes) &&
                    task.minutes >= 0

                ) &&

                day.sessions.every(session =>

                    session &&
                    typeof session.title === "string" &&
                    ["IT", "Banking"].includes(session.category) &&
                    Number.isFinite(session.seconds) &&
                    session.seconds >= 0

                )
            );
    }

    async function importBackup(file) {

        if (!file) return;

        if (data.timer) {
            alert("Stop your active study timer before restoring.");
            return;
        }

        try {

            const backup = JSON.parse(await file.text());

            if (!validBackup(backup)) {
                throw new Error("Invalid backup");
            }

            const confirmed = confirm(
                "Restore this backup? Current planner data will be replaced."
            );

            if (!confirmed) return;

            data = {
                days: backup.planner.days,
                timer: null
            };

            saveData();
            render(container);

            alert("Backup restored successfully.");

        } catch (error) {

            alert("Unable to restore. Select a valid CareerRise backup.");
        }
    }

    function bindEvents(target) {

        target.querySelectorAll("[data-task]")
            .forEach(checkbox => {

                checkbox.addEventListener("change", () => {

                    const task = getDay(selectedDate).tasks.find(
                        item => item.id === checkbox.dataset.task
                    );

                    if (!task) return;

                    task.completed = checkbox.checked;

                    saveData();
                    render(target);
                });
            });

        target.querySelectorAll("[data-title]")
            .forEach(input => {

                input.addEventListener("change", () => {

                    const task = getDay(selectedDate).tasks.find(
                        item => item.id === input.dataset.title
                    );

                    if (!task) return;

                    const title = input.value.trim();

                    if (title) {
                        task.title = title;
                        saveData();
                    } else {
                        input.value = task.title;
                    }
                });
            });

        target.querySelectorAll("[data-start]")
            .forEach(button => {

                button.addEventListener("click", () => {
                    startTimer(button.dataset.start);
                });
            });

        target.querySelectorAll("[data-history]")
            .forEach(button => {

                button.addEventListener("click", () => {

                    selectedDate = button.dataset.history;

                    render(target);

                    window.scrollTo(0, 0);
                });
            });

        document.getElementById("planner-date")
            .addEventListener("change", event => {

                if (!event.target.value) return;

                selectedDate = event.target.value;

                render(target);
            });

        document.getElementById("previous-day")
            .onclick = () => changeDate(-1);

        document.getElementById("next-day")
            .onclick = () => changeDate(1);

        document.getElementById("today-button")
            .onclick = () => {

                selectedDate = today();
                render(target);
            };

        document.getElementById("pause-timer")
            .onclick = pauseTimer;

        document.getElementById("resume-timer")
            .onclick = resumeTimer;

        document.getElementById("stop-timer")
            .onclick = stopTimer;

        document.getElementById("daily-reflection")
            .addEventListener("input", event => {

                getDay(selectedDate).reflection =
                    event.target.value;

                saveData();
            });

        document.getElementById("export-backup")
            .onclick = exportBackup;

        document.getElementById("import-backup")
            .onclick = () => {

                document.getElementById("backup-file").click();
            };

        document.getElementById("backup-file")
            .addEventListener("change", event => {

                importBackup(event.target.files[0]);

                event.target.value = "";
            });
    }

    function updateDashboard() {

        const stats = getStats();

        const values = {
            "dashboard-daily-progress": `${stats.progress}%`,
            "dashboard-tasks": `${stats.completed}/${stats.total}`,
            "dashboard-study-time": formatDuration(stats.studySeconds),
            "dashboard-streak": `${getStreak()} Days`,
            "dashboard-it-progress": `${stats.itProgress}%`,
            "dashboard-banking-progress": `${stats.bankingProgress}%`
        };

        Object.entries(values).forEach(([id, value]) => {

            const element = document.getElementById(id);

            if (element) {
                element.textContent = value;
            }
        });

        const itBar = document.getElementById("dashboard-it-bar");

        const bankBar = document.getElementById("dashboard-banking-bar");

        if (itBar) {
            itBar.style.width = `${stats.itProgress}%`;
        }

        if (bankBar) {
            bankBar.style.width = `${stats.bankingProgress}%`;
        }
    }

    setInterval(updateTimer, 1000);

    return {
        render,
        getStats,
        getStreak,
        updateDashboard
    };

})();