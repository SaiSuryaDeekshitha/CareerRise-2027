const dailyPlanner = (() => {

    const STORAGE_KEY = "careerrise-planner-v1";

    const defaultTasks = [
        {
            id: "it1",
            session: "Morning",
            category: "IT",
            time: "10:00 – 10:30 AM",
            title: "Topic Learning / Short Review",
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

            if (saved && saved.days && !Array.isArray(saved.days) && typeof saved.days === "object") {
                for (const [date, day] of Object.entries(saved.days)) {
                    if (!safeStorage.isDate(date) || !day || !Array.isArray(day.tasks) || !Array.isArray(day.sessions)) delete saved.days[date];
                    else {
                        day.tasks = day.tasks.filter(t => t && typeof t.id === "string" && typeof t.title === "string" && ["IT","Banking"].includes(t.category) && Number.isFinite(t.minutes));
                        day.sessions = day.sessions.filter(t => t && Number.isFinite(t.seconds) && t.seconds >= 0 && ["IT","Banking"].includes(t.category));
                    }
                }
                if (saved.timer) {
                    const t = saved.timer;
                    saved.timer = typeof t.title === "string" && Number.isFinite(t.elapsed) && safeStorage.isDate(t.date) && ["IT","Banking"].includes(t.category)
                       ? {...t, elapsed: Number.isFinite(t.checkpointSeconds) ? t.checkpointSeconds : t.elapsed, startedAt: null} : null;
                }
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
    let lastSaveFailed = false;

    function saveData() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(data)
            );

            lastSaveFailed = false;
            const status = document.getElementById("save-status");

            if (status) {
                status.textContent = "✓ All changes saved";
            }

        } catch (error) {
            lastSaveFailed = true;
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
                    it1: "Python Topic Review",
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

        const activeTasks = tasks.filter(t => !["Skipped","Carried","Backlog"].includes(t.disposition));
        const prefs = typeof appSettings === "undefined" ? {itHours:5, bankingHours:2} : appSettings.loadSettings();
        const sunday = new Date(date+"T00:00:00Z").getUTCDay() === 0;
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
            itSeconds: sessions.filter(x=>x.category==="IT").reduce((n,x)=>n+x.seconds,0),
            bankingSeconds: sessions.filter(x=>x.category==="Banking").reduce((n,x)=>n+x.seconds,0),
            plannedMinutes: activeTasks.reduce((n,t)=>n+t.minutes,0),
            skipped: tasks.filter(t=>t.disposition==="Skipped").length,
            carried: tasks.filter(t=>t.disposition==="Carried" || t.disposition==="Backlog").length,
            targetMinutes: sunday ? 120 : Math.round(((Number(prefs.itHours)||0)+(Number(prefs.bankingHours)||0))*60)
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

    function startTimer(taskId, details = {}) {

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
            ...details,
            elapsed: 0,
            checkpointSeconds: 0,
            startedAt: Date.now()
        };

        saveData();
        render(container);
    }

    function pauseTimer() {

        if (!data.timer) return;

        data.timer.elapsed = timerSeconds();
        data.timer.checkpointSeconds = data.timer.elapsed;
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

        if (seconds > 4 * 3600 && !confirm("This session is over four hours. Keep the recorded time?")) return;

        if (seconds > 0) {

            getDay(timer.date).sessions.push({
                id: safeStorage.generateId(),
                subject: timer.subject || timer.title,
                topic: timer.topic || "",
                topicKey: timer.topicKey || "",
                activity: timer.activity || "Study",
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


    function studyDetails(task, editRecord = null) {
        const dialog = document.createElement("dialog");
        dialog.className = "cr-dialog";
        const category = task?.category || editRecord?.category || "IT";
        const esc = escapeHTML;
        dialog.innerHTML = `<form method="dialog" class="cr-form">
          <h2>${editRecord ? "Edit study session" : task ? "Start study session" : "Log actual study time"}</h2>
          <label>Category <select name="category"><option>IT</option><option>Banking</option></select></label>
          <label>Subject <select name="subject" required></select></label>
          <label>Syllabus topic <select name="topicKey"></select></label>
          <label>Topic / details <input name="topic" maxlength="250" required placeholder="e.g. Percentages — practice set 1"></label>
          ${!task ? '<label>Link to planned task (optional) <select name="taskId"></select></label>' : ""}
          <label>Activity <select name="activity">${["Video / Learning","Notes","Practice","Revision","Assessment","Project","Study"].map(v=>`<option>${v}</option>`).join("")}</select></label>
          ${!task ? '<label>Actual minutes <input name="minutes" type="number" min="0.1" max="1440" step="any" required></label>' : ""}
          <p class="cr-dialog-message" role="status"></p>
          <div class="timer-actions"><button type="button" class="secondary-button" data-cancel>Cancel</button><button type="submit" class="primary-button">${task ? "Start timer" : "Save session"}</button></div>
        </form>`;
        document.body.append(dialog);
        const form = dialog.querySelector("form");
        const cat = form.elements.category, sub = form.elements.subject, topic = form.elements.topicKey;
        const custom = form.elements.topic;
        cat.value = category;
        function fillTasks(){
            if(task)return;
            const options=getDay(selectedDate).tasks.filter(t=>t.category===cat.value);
            form.elements.taskId.replaceChildren(new Option("Unplanned study",""),...options.map(t=>new Option(t.title,t.id)));
            if(options.some(t=>t.id===editRecord?.taskId))form.elements.taskId.value=editRecord.taskId;
        }
        fillTasks();
        if (task) cat.disabled = true;
        function fillTopics(preferred = "") {
            const list = syllabusTracker.catalog(cat.value === "IT" ? "it" : "banking").filter(t=>t.subject===sub.value);
            topic.replaceChildren(new Option("Custom / other topic",""), ...list.map(t=>new Option(t.name,t.key)));
            if (list.some(t=>t.key===preferred)) topic.value=preferred;
        }
        function fillSubjects(preferred = "", key = "") {
            const list = [...new Set(syllabusTracker.catalog(cat.value === "IT" ? "it" : "banking").map(t=>t.subject)), "Other / Project"];
            sub.replaceChildren(...list.map(v=>new Option(v,v)));
            if (list.includes(preferred)) sub.value=preferred;
            fillTopics(key);
        }
        const recent = allSessions().filter(t=>t.category===category && t.topic).at(-1);
        const defaultSubject = task && /aptitude/i.test(task.title) ? "Quantitative Aptitude" : task && /reasoning/i.test(task.title) ? "Reasoning Ability" : task && /english/i.test(task.title) ? "English Language" : task && /affairs/i.test(task.title) ? "Current Affairs" : task && /project|CareerNest/i.test(task.title) ? "Other / Project" : recent?.subject || (category==="IT" ? "Python Programming":"Quantitative Aptitude");
        fillSubjects(editRecord?.subject || defaultSubject, editRecord?.topicKey || (recent?.subject===defaultSubject ? recent.topicKey : ""));
        custom.value = editRecord?.topic || (recent?.subject===defaultSubject ? recent.topic : "") || "";
        if (editRecord) {
            form.elements.activity.value=editRecord.activity || "Study";
            form.elements.minutes.value=editRecord.seconds/60;
        }
        cat.onchange = () => { fillSubjects(); fillTasks(); custom.value=""; };
        sub.onchange = () => { fillTopics(); custom.value=""; };
        topic.onchange = () => { if(topic.value) custom.value=topic.selectedOptions[0].textContent; };
        dialog.querySelector("[data-cancel]").onclick=()=>dialog.close();
        dialog.addEventListener("close",()=>dialog.remove(),{once:true});
        form.onsubmit = e => {
            e.preventDefault();
            if (!custom.value.trim()) { custom.focus(); return; }
            const details = { category:cat.value,subject:sub.value,topic:custom.value.trim(),topicKey:topic.value,activity:form.elements.activity.value };
            if (topic.value && !syllabusTracker.catalog(cat.value === "IT" ? "it":"banking").some(t=>t.key===topic.value && t.name===custom.value.trim())) details.topicKey="";
            if(task) {
                dialog.close(); startTimer(task.id, details);
            } else {
                const seconds = Math.round(Number(form.elements.minutes.value)*60);
                if (!(seconds>0 && seconds<=86400)) return;
                if (seconds>14400 && !confirm("Keep this session of over 4 hours?")) return;
                if (selectedDate > today()) { dialog.querySelector("[role=status]").textContent="Study time cannot be logged for a future date."; return; }
                const record = {...(editRecord || {}), ...details, taskId:form.elements.taskId.value, id:editRecord?.id || safeStorage.generateId(), title:details.subject, seconds, savedAt: new Date().toISOString()};
                const day = getDay(selectedDate);
                if (editRecord) day.sessions[day.sessions.indexOf(editRecord)]=record; else day.sessions.push(record);
                saveData();dialog.close();render(container);
            }
        };
        dialog.showModal();
    }

    function allSessions() {
        return Object.entries(data.days).sort(([a],[b])=>a.localeCompare(b)).flatMap(([date,day])=>day.sessions.map(s=>({...s,date})));
    }

    function taskAction(id, action) {
        const task = getDay(selectedDate).tasks.find(t=>t.id===id);
        if(!task || task.completed || data.timer?.taskId===id && data.timer.date===selectedDate) return;
        if (action==="restore") {
            if(task.disposition==="Carried") return;
            delete task.disposition;
        } else if (task.disposition) return;
        else if (action==="skip") task.disposition="Skipped";
        else if (action==="carry") {
            if ((task.carryCount||0)>=2) task.disposition="Backlog";
            else {
                const d=new Date(selectedDate+"T00:00:00Z");d.setUTCDate(d.getUTCDate()+1);
                const next=d.toISOString().slice(0,10);
                getDay(next).tasks.push({...task,id:safeStorage.generateId(),plannedFor:task.plannedFor||selectedDate,carryCount:(task.carryCount||0)+1,completed:false});
                task.disposition="Carried";
            }
        }
        saveData(); render(container);
    }

    function logsHTML(day) {
        return `<div class="panel cr-log"><div class="panel-heading"><h3>Study sessions</h3><button class="primary-button" id="manual-study" ${selectedDate>today()?"disabled":""}>+ Log Study</button></div>
        <p>IT: ${formatDuration(getStats(selectedDate).itSeconds)} · Banking: ${formatDuration(getStats(selectedDate).bankingSeconds)} · Planned: ${getStats(selectedDate).plannedMinutes} min</p>
        ${day.sessions.map((s,i)=>`<div class="cr-log-row"><div><strong>${escapeHTML(s.subject||s.title)}</strong><p>${escapeHTML(s.topic||"Topic not recorded (legacy session)")} · ${escapeHTML(s.activity||"Study")} · ${escapeHTML(s.category)} · ${formatDuration(s.seconds)}</p></div><div>${s.topicKey?`<button class="secondary-button" data-learn-log="${i}">Learning complete</button>`:""} <button class="secondary-button" data-edit-log="${i}">Edit</button> <button class="secondary-button" data-remove-log="${i}">Delete</button></div></div>`).join("") || "<p>No sessions recorded yet.</p>"}</div>`;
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
                        ${task.completed ? "checked" : ""} ${task.disposition ? "disabled" : ""}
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
                            · Planned ${task.minutes} min · Actual ${formatDuration(day.sessions.filter(s=>s.taskId===task.id).reduce((n,s)=>n+s.seconds,0))}
                            ${task.disposition ? " · "+escapeHTML(task.disposition) : ""}
                            ${task.carryCount ? " · Carry "+task.carryCount+"/2" : ""}
                        </small>

                    </div>

                    <div class="cr-task-actions">
                    <button
                        class="secondary-button"
                        data-start="${escapeHTML(task.id)}"
                        ${data.timer || task.disposition || selectedDate !== today()
                            ? "disabled" : ""}
                    >
                        ▶ Study
                    </button>
                    ${!task.completed && !task.disposition ? `<select aria-label="Move task to session" data-move-task="${escapeHTML(task.id)}">${["Morning","Afternoon","Night"].map(v=>`<option ${v===task.session?"selected":""}>${v}</option>`).join("")}</select>
                    <button class="secondary-button" data-task-action="skip" data-task-id="${escapeHTML(task.id)}">Skip</button>
                    <button class="secondary-button" data-task-action="carry" data-task-id="${escapeHTML(task.id)}">${(task.carryCount||0)>=2?"Backlog":"Tomorrow"}</button>` : ["Skipped","Backlog"].includes(task.disposition) ? `<button class="secondary-button" data-task-action="restore" data-task-id="${escapeHTML(task.id)}">Reopen</button>` : ""}
                    </div>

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
                    ${lastSaveFailed?"⚠ Changes not saved — export a backup":"✓ Auto-save enabled"}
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
                    <h2>${(stats.targetMinutes / 60).toFixed(1).replace(/\.0$/,"")} hrs</h2>
                </article>

            </div>

            <div class="panel">

                <h3>Daily Completion</h3><p>${stats.skipped} skipped · ${stats.carried} carried / backlog (not counted as completed)</p>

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
                        ? escapeHTML([data.timer.subject || data.timer.title,data.timer.topic,data.timer.activity].filter(Boolean).join(" · "))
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

            ${logsHTML(day)}
            <div class="panel cr-log"><h3>Backlog</h3>
            ${Object.entries(data.days).flatMap(([date,d])=>d.tasks.filter(t=>t.disposition==="Backlog").map(t=>`<div class="cr-log-row"><span>${escapeHTML(date)} · ${escapeHTML(t.title)}</span><button class="secondary-button" data-backlog-date="${escapeHTML(date)}" data-backlog-id="${escapeHTML(t.id)}" ${selectedDate<today()?"disabled":""}>Schedule here</button></div>`)).join("") || "<p>No backlog tasks.</p>"}</div>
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
            Array.isArray(backup.planner.days) || Object.keys(backup.planner.days).length===0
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
        const day = getDay(selectedDate);
        target.querySelector("#manual-study").onclick=()=>studyDetails(null);
        target.querySelectorAll("[data-learn-log]").forEach(b=>b.onclick=()=>{const s=day.sessions[Number(b.dataset.learnLog)];if(s?.topicKey && confirm("Mark this syllabus topic learning complete and schedule revision?")){if(syllabusTracker.markLearning(s.topicKey,selectedDate)) alert("Learning complete. Revision scheduled; mastery still requires practice and assessment.");}});
        target.querySelectorAll("[data-edit-log]").forEach(b=>b.onclick=()=>studyDetails(null,day.sessions[Number(b.dataset.editLog)]));
        target.querySelectorAll("[data-remove-log]").forEach(b=>b.onclick=()=>{if(confirm("Delete this study session?")){day.sessions.splice(Number(b.dataset.removeLog),1);saveData();render(target);}});
        target.querySelectorAll("[data-task-action]").forEach(b=>b.onclick=()=>taskAction(b.dataset.taskId,b.dataset.taskAction));
        target.querySelectorAll("[data-move-task]").forEach(b=>b.onchange=()=>{
            const task=day.tasks.find(t=>t.id===b.dataset.moveTask);
            if(data.timer?.taskId===task.id && data.timer.date===selectedDate) {render(target);return;}
            task.session=b.value;task.time="Flexible slot";saveData();render(target);
        });
        target.querySelectorAll("[data-backlog-id]").forEach(b=>b.onclick=()=>{
            const original=data.days[b.dataset.backlogDate]?.tasks.find(t=>t.id===b.dataset.backlogId && t.disposition==="Backlog");
            if(!original)return;
            const copy={...original,id:safeStorage.generateId(),plannedFor:original.plannedFor||b.dataset.backlogDate,carryCount:0,completed:false};delete copy.disposition;
            day.tasks.push(copy);original.disposition="Carried";saveData();render(target);
        });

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
                    [...target.querySelectorAll("[data-task]")].find(b=>b.dataset.task===task.id)?.focus();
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
                    const task = getDay(selectedDate).tasks.find(t=>t.id===button.dataset.start);
                    if(task) studyDetails(task);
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

    let checkpointAt=0;
    setInterval(()=>{
        updateTimer();
        if(data.timer?.startedAt!==null && data.timer && Date.now()-checkpointAt>15000){
            data.timer.checkpointSeconds=timerSeconds();checkpointAt=Date.now();saveData();
        }
    },1000);
    addEventListener("pagehide",()=>{
        if(data.timer && data.timer.startedAt!==null) {
            data.timer.elapsed=timerSeconds();data.timer.checkpointSeconds=data.timer.elapsed;data.timer.startedAt=null;saveData();
        }
    });

    return {
        render,
        getStats,
        getStreak,
        updateDashboard, allSessions, today, hasTimer:()=>!!data.timer
    };

})();