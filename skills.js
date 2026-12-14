const skillTracker = (() => {

    const STORAGE_KEY = "careerrise-skills-v1";

    const levels = [
        "Not Started",
        "Beginner",
        "Basic Understanding",
        "Intermediate",
        "Advanced",
        "Job Ready"
    ];

    const defaultSkills = [

        // IT Skills

        ["python", "Python Programming", "it", "🐍"],
        ["logic", "Logic Building", "it", "🧠"],
        ["dsa", "Data Structures & Algorithms", "it", "📊"],
        ["oop", "Object Oriented Programming", "it", "💻"],
        ["html", "HTML", "it", "🌐"],
        ["css", "CSS", "it", "🎨"],
        ["javascript", "JavaScript", "it", "⚡"],
        ["react", "React", "it", "⚛️"],
        ["sql", "SQL", "it", "🗄️"],
        ["flask", "Flask", "it", "🌶️"],
        ["api", "REST API Development", "it", "🔗"],
        ["dbms", "DBMS", "it", "📁"],
        ["os", "Operating Systems", "it", "🖥️"],
        ["networks", "Computer Networks", "it", "🌍"],
        ["git", "Git & GitHub", "it", "🔧"],
        ["cloud", "Cloud & Deployment", "it", "☁️"],
        ["debugging", "Debugging", "it", "🐞"],
        ["testing", "Software Testing", "it", "🧪"],
        ["project", "Independent Project Development", "it", "🚀"],

        // Banking Skills

        ["quant", "Quantitative Aptitude", "banking", "🔢"],
        ["reasoning", "Logical Reasoning", "banking", "🧩"],
        ["english", "English Language", "banking", "📖"],
        ["awareness", "Banking Awareness", "banking", "🏦"],
        ["current", "Current Affairs", "banking", "📰"],
        ["computer", "Computer Knowledge", "banking", "💻"],
        ["speed", "Calculation Speed", "banking", "⏱️"],
        ["accuracy", "Exam Accuracy", "banking", "🎯"],

        // Professional Skills

        ["communication", "Communication Skills", "professional", "🗣️"],
        ["spoken", "Spoken English", "professional", "🎤"],
        ["interview", "Interview Skills", "professional", "💼"],
        ["problem", "Problem Solving", "professional", "💡"],
        ["time", "Time Management", "professional", "📅"],
        ["presentation", "Project Presentation", "professional", "📋"],
        ["confidence", "Professional Confidence", "professional", "⭐"]

    ].map(([id, name, category, icon]) => ({

        id,
        name,
        category,
        icon,
        level: 0,
        notes: "",
        updatedAt: ""

    }));

    let category = "all";
    let searchText = "";

    function loadSkills() {

        try {

            const saved = JSON.parse(
                localStorage.getItem(STORAGE_KEY)
            );

            if (Array.isArray(saved)) {

                return defaultSkills.map(skill => {

                    const record = saved.find(
                        item => item.id === skill.id
                    );

                    return record
                        ? { ...skill, ...record }
                        : { ...skill };

                });

            }

        } catch (error) {

            console.error(error);

        }

        return defaultSkills.map(skill => ({ ...skill }));

    }

    let skills = loadSkills();

    function saveSkills() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(skills)
            );

            return true;

        } catch (error) {

            alert("Unable to save skill progress.");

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

    function getToday() {

        return new Intl.DateTimeFormat("en-IN", {

            timeZone: "Asia/Kolkata",
            day: "numeric",
            month: "short",
            year: "numeric"

        }).format(new Date());

    }

    function getStats(type = "all") {

        const selected = skills.filter(skill =>

            type === "all" ||
            skill.category === type

        );

        const total = selected.length;

        const started = selected.filter(
            skill => skill.level > 0
        ).length;

        const advanced = selected.filter(
            skill => skill.level >= 4
        ).length;

        const jobReady = selected.filter(
            skill => skill.level === 5
        ).length;

        const percentage = total

            ? Math.round(

                selected.reduce(
                    (sum, skill) => sum + skill.level,
                    0
                ) / (total * 5) * 100

            )

            : 0;

        return {

            total,
            started,
            advanced,
            jobReady,
            percentage

        };

    }

    function renderSkill(skill) {

        const percentage = skill.level * 20;

        return `

            <article class="panel skill-card">

                <div class="skill-header">

                    <span class="skill-icon">
                        ${skill.icon}
                    </span>

                    <span class="tag
                        ${skill.level === 5 ? "green" : ""}">

                        Level ${skill.level}/5

                    </span>

                </div>

                <h3>${escapeHTML(skill.name)}</h3>

                <p class="skill-level-name">
                    ${levels[skill.level]}
                </p>

                <div class="progress-track">

                    <div
                        class="progress-fill"
                        style="width:${percentage}%"
                    ></div>

                </div>

                <div class="skill-progress-label">

                    <span>Self-assessed skill level</span>

                    <strong>${percentage}%</strong>

                </div>

                <label class="skill-label">

                    Update Skill Level

                    <select
                        class="skill-select"
                        data-skill="${skill.id}"
                    >

                        ${levels.map((level, index) => `

                            <option
                                value="${index}"
                                ${skill.level === index
                                    ? "selected" : ""}
                            >

                                Level ${index} — ${level}

                            </option>

                        `).join("")}

                    </select>

                </label>

                <label class="skill-label">

                    Evidence / Improvement Notes

                    <textarea
                        class="skill-notes"
                        data-notes="${skill.id}"
                        placeholder="What can you do independently?"
                        rows="3"
                    >${escapeHTML(skill.notes)}</textarea>

                </label>

                <button
                    class="secondary-button"
                    data-save-skill="${skill.id}"
                >

                    Save Notes

                </button>

                <small>

                    Last updated:
                    ${escapeHTML(skill.updatedAt || "Not started")}

                </small>

            </article>

        `;

    }

    function renderCards(container) {

        const filtered = skills.filter(skill => {

            const matchesCategory =
                category === "all" ||
                skill.category === category;

            const matchesSearch =
                skill.name.toLowerCase()
                    .includes(searchText);

            return matchesCategory && matchesSearch;

        });

        container.querySelector("#skill-grid").innerHTML =

            filtered.length

                ? filtered.map(renderSkill).join("")

                : `<div class="panel empty-message">
                       No matching skills found.
                   </div>`;

        bindCardEvents(container);

    }

    function updateStats(container) {

        const stats = getStats();

        const values = {

            "skill-total": stats.total,
            "skill-started": stats.started,
            "skill-advanced": stats.advanced,
            "skill-ready": stats.jobReady,
            "skill-overall": `${stats.percentage}%`

        };

        Object.entries(values).forEach(([id, value]) => {

            const element = container.querySelector(`#${id}`);

            if (element) {

                element.textContent = value;

            }

        });

        container.querySelector("#skill-overall-bar")
            .style.width = `${stats.percentage}%`;

    }

    function render(container) {

        container.innerHTML = `

            <div class="planner-heading">

                <div>

                    <h1>🎯 Skill Tracker</h1>

                    <p>
                        Build strong skills, not just certificates.
                    </p>

                </div>

                <span class="tag">Mission 2027</span>

            </div>

            <div class="stats-grid">

                <article class="stat-card">

                    <p>Total Skills</p>

                    <h2 id="skill-total">0</h2>

                </article>

                <article class="stat-card">

                    <p>Skills Started</p>

                    <h2 id="skill-started">0</h2>

                </article>

                <article class="stat-card">

                    <p>Advanced or Higher</p>

                    <h2 id="skill-advanced">0</h2>

                </article>

                <article class="stat-card">

                    <p>Self-rated Job Ready</p>

                    <h2 id="skill-ready">0</h2>

                </article>

            </div>

            <div class="panel skill-overview">

                <div class="panel-heading">

                    <h3>Overall Self-Assessed Skill Progress</h3>

                    <strong id="skill-overall">0%</strong>

                </div>

                <div class="progress-track">

                    <div
                        class="progress-fill"
                        id="skill-overall-bar"
                        style="width:0%"
                    ></div>

                </div>

                <p>
                    Update your level based on actual ability,
                    independent practice and assessment results.
                </p>

            </div>

            <div class="panel skill-guide">

                <h3>📈 Skill Level Guide</h3>

                <div class="skill-level-grid">

                    ${levels.map((level, index) => `

                        <div class="skill-level-item">

                            <strong>Level ${index}</strong>

                            <span>${level}</span>

                        </div>

                    `).join("")}

                </div>

            </div>

            <h2 class="section-title">My Skills</h2>

            <div class="syllabus-filters">

                <input
                    type="search"
                    id="skill-search"
                    placeholder="Search skills..."
                    value="${escapeHTML(searchText)}"
                    aria-label="Search skills"
                >

                <select
                    id="skill-category"
                    aria-label="Skill category"
                >

                    ${[
                        ["all", "All Skills"],
                        ["it", "IT Skills"],
                        ["banking", "Banking Skills"],
                        ["professional", "Professional Skills"]

                    ].map(([value, label]) => `

                        <option
                            value="${value}"
                            ${category === value ? "selected" : ""}
                        >

                            ${label}

                        </option>

                    `).join("")}

                </select>

            </div>

            <div class="skill-grid" id="skill-grid"></div>

            <div class="motivation-card">

                <h3>💡 Remember</h3>

                <p>

                    A strong developer understands concepts,
                    solves problems independently, debugs errors
                    and builds real applications.

                </p>

            </div>

        `;

        updateStats(container);

        renderCards(container);

        container.querySelector("#skill-search")
            .addEventListener("input", event => {

                searchText = event.target.value.toLowerCase();

                renderCards(container);

            });

        container.querySelector("#skill-category")
            .addEventListener("change", event => {

                category = event.target.value;

                renderCards(container);

            });

    }

    function bindCardEvents(container) {

        container.querySelectorAll("[data-skill]")
            .forEach(select => {

                select.addEventListener("change", () => {

                    const skill = skills.find(
                        item => item.id === select.dataset.skill
                    );

                    if (!skill) return;

                    const previousLevel = skill.level;
                    const previousDate = skill.updatedAt;

                    skill.level = Number(select.value);
                    skill.updatedAt = getToday();

                    if (!saveSkills()) {

                        skill.level = previousLevel;
                        skill.updatedAt = previousDate;
                        select.value = previousLevel;

                        return;

                    }

                    const card = select.closest(".skill-card");

                    card.querySelector(".skill-level-name")
                        .textContent = levels[skill.level];

                    card.querySelector(".progress-fill")
                        .style.width = `${skill.level * 20}%`;

                    card.querySelector(".skill-progress-label strong")
                        .textContent = `${skill.level * 20}%`;

                    const tag = card.querySelector(".tag");

                    tag.textContent = `Level ${skill.level}/5`;

                    tag.classList.toggle(
                        "green",
                        skill.level === 5
                    );

                    card.querySelector("small").textContent =
                        `Last updated: ${skill.updatedAt}`;

                    updateStats(container);

                });

            });

        container.querySelectorAll("[data-save-skill]")
            .forEach(button => {

                button.addEventListener("click", () => {

                    const skill = skills.find(
                        item => item.id === button.dataset.saveSkill
                    );

                    if (!skill) return;

                    const card = button.closest(".skill-card");

                    const previousNotes = skill.notes;
                    const previousDate = skill.updatedAt;

                    skill.notes = card.querySelector(
                        "[data-notes]"
                    ).value.trim();

                    skill.updatedAt = getToday();

                    if (!saveSkills()) {

                        skill.notes = previousNotes;
                        skill.updatedAt = previousDate;

                        return;

                    }

                    card.querySelector("small").textContent =
                        `Last updated: ${skill.updatedAt}`;

                    button.textContent = "✓ Saved";

                    setTimeout(() => {

                        button.textContent = "Save Notes";

                    }, 1500);

                });

            });

    }

    return {

        render,
        getStats

    };

})();