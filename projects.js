const projectTracker = (() => {

    const STORAGE_KEY = "careerrise-projects-v1";

    const checklist = [

        ["planning", "Project planning and requirements"],
        ["design", "UI / application design"],
        ["development", "Core feature development"],
        ["testing", "Testing and bug fixing"],
        ["readme", "README documentation"],
        ["github", "GitHub repository upload"],
        ["demo", "Deployment or working demo"],
        ["resume", "Resume description prepared"],
        ["explanation", "Interview explanation prepared"]

    ];

    function createProject(data) {

        return {

            id: crypto.randomUUID(),

            title: data.title || "",

            type: data.type || "Mini Project",

            technologies: data.technologies || "",

            description: data.description || "",

            startDate: data.startDate || "",

            deadline: data.deadline || "",

            github: data.github || "",

            demo: data.demo || "",

            notes: data.notes || "",

            completed: {},

            createdAt: new Date().toISOString()

        };

    }

    const defaultProjects = [

        {
            id: "careernest",

            title: "CareerNest",

            type: "Major Project",

            technologies:
                "HTML, CSS, JavaScript, Python, Flask, SQLite",

            description:
                "Student-first career guidance and learning platform with roadmaps, courses, assessments and progress tracking.",

            startDate: "",

            deadline: "2027-01-15",

            github: "",

            demo: "",

            notes: "",

            completed: {},

            createdAt: "2026-12-01T00:00:00Z"

        },

        {
            id: "careerrise",

            title: "CareerRise 2027",

            type: "Personal Project",

            technologies:
                "HTML, CSS, JavaScript, LocalStorage",

            description:
                "Personal IT and banking career preparation dashboard with planning, syllabus tracking, assessments and career management.",

            startDate: "",

            deadline: "",

            github: "",

            demo: "",

            notes: "",

            completed: {},

            createdAt: "2026-12-13T00:00:00Z"

        }

    ];

    let projects = loadProjects();

    let filterType = "all";
    let filterStatus = "all";
    let searchText = "";
    let editingId = null;

    // LOCAL STORAGE

   function isValidProject(project) {

    return safeStorage.isObject(project) &&

        safeStorage.isText(project.id) &&

        safeStorage.isText(project.title) &&

        [
            "Mini Project",
            "Major Project",
            "Personal Project",
            "Academic Project"
        ].includes(project.type) &&

        safeStorage.isText(project.technologies) &&

        typeof project.description === "string" &&

        typeof project.notes === "string" &&

        (
            project.startDate === "" ||
            safeStorage.isDate(project.startDate)
        ) &&

        (
            project.deadline === "" ||
            safeStorage.isDate(project.deadline)
        ) &&

        (
            !project.startDate ||
            !project.deadline ||
            project.deadline >= project.startDate
        ) &&

        typeof project.github === "string" &&

        validURL(project.github) &&

        typeof project.demo === "string" &&

        validURL(project.demo) &&

        safeStorage.isObject(project.completed) &&

        Object.entries(project.completed).every(
            ([key, value]) =>

                checklist.some(
                    ([taskKey]) => taskKey === key
                ) &&

                typeof value === "boolean"
        ) &&

        (
            project.completed.github !== true ||
            project.github !== ""
        ) &&

        typeof project.createdAt === "string" &&

        Number.isFinite(Date.parse(project.createdAt));
}

function loadProjects() {

    return safeStorage.loadArray(
        STORAGE_KEY,
        defaultProjects,
        isValidProject
    );
} 

    function saveProjects() {

    const saved = safeStorage.save(
        STORAGE_KEY,
        projects
    );

    if (!saved) {

        alert("Unable to save project records.");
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

    function validURL(value) {

        if (!value) return true;

        try {

            const url = new URL(value);

            return ["https:", "http:"].includes(
                url.protocol
            );

        } catch (error) {

            return false;

        }

    }

    // PROJECT PROGRESS

    function getProgress(project) {

        const completed = checklist.filter(

            ([key]) => project.completed[key] === true

        ).length;

        return {

            completed,

            total: checklist.length,

            percentage: Math.round(

                completed / checklist.length * 100

            )

        };

    }

    function getStatus(project) {

        const progress = getProgress(project);

        if (progress.percentage === 100) {

            return "Portfolio Ready";

        }

        if (progress.completed > 0) {

            return "In Progress";

        }

        return "Not Started";

    }

    function isOverdue(project) {

        return project.deadline &&

            project.deadline < getToday() &&

            getStatus(project) !== "Portfolio Ready";

    }

    function getStats() {

        return {

            total: projects.length,

            active: projects.filter(

                project => getStatus(project) === "In Progress"

            ).length,

            completed: projects.filter(

                project => getStatus(project) === "Portfolio Ready"

            ).length,

            github: projects.filter(

                project => project.github &&

                    project.completed.github === true

            ).length,

            overdue: projects.filter(isOverdue).length,

            average: projects.length

                ? Math.round(

                    projects.reduce(

                        (sum, project) =>

                            sum + getProgress(project).percentage,

                        0

                    ) / projects.length

                )

                : 0

        };

    }

    // FORM DATA

    function readForm(container) {

        const value = id =>

            container.querySelector(`#${id}`).value.trim();

        return {

            title: value("project-title"),

            type: value("project-type"),

            technologies: value("project-technologies"),

            description: value("project-description"),

            startDate: value("project-start"),

            deadline: value("project-deadline"),

            github: value("project-github"),

            demo: value("project-demo"),

            notes: value("project-notes")

        };

    }

    function saveProject(container) {

        const data = readForm(container);

        if (!data.title || !data.technologies) {

            alert("Enter project name and technologies.");

            return;

        }

        if (

            data.startDate &&

            data.deadline &&

            data.deadline < data.startDate

        ) {

            alert("Deadline cannot be before the start date.");

            return;

        }

        if (

            !validURL(data.github) ||

            !validURL(data.demo)

        ) {

            alert("Enter valid HTTP or HTTPS links.");

            return;

        }

        const previous = JSON.stringify(projects);

        if (editingId) {

            const project = projects.find(

                item => item.id === editingId

            );

            if (!project) return;

            Object.assign(project, data);

            if (!project.github) {

                project.completed.github = false;

            }

        } else {

            projects.push(createProject(data));

        }

        if (!saveProjects()) {

            projects = JSON.parse(previous);

            return;

        }

        editingId = null;

        filterType = "all";
        filterStatus = "all";
        searchText = "";

        render(container);

    }

    // EDIT PROJECT

    function editProject(id, container) {

        editingId = id;

        render(container);

        container.querySelector("#project-form-panel")

            .scrollIntoView({

                behavior: "smooth",

                block: "start"

            });

    }

    // DELETE PROJECT

    function deleteProject(id, container) {

        if (!confirm(

            "Delete this project and its saved progress?"

        )) return;

        const previous = [...projects];

        projects = projects.filter(

            project => project.id !== id

        );

        if (!saveProjects()) {

            projects = previous;

            return;

        }

        if (editingId === id) {

            editingId = null;

        }

        render(container);

    }

    // PROJECT CHECKLIST

    function renderChecklist(project) {

        return checklist.map(([key, label]) => `

            <label class="roadmap-task

                ${project.completed[key]

                    ? "task-completed" : ""}

            ">

                <input

                    type="checkbox"

                    data-project-id="${escapeHTML(project.id)}"

                    data-project-task="${key}"

                    ${project.completed[key] ? "checked" : ""}

                >

                <span>${escapeHTML(label)}</span>

            </label>

        `).join("");

    }

    // PROJECT CARD

    function renderProject(project) {

        const progress = getProgress(project);

        const status = getStatus(project);

        const technologies = project.technologies

            .split(",")

            .map(item => item.trim())

            .filter(Boolean);

        return `

            <article class="panel project-card">

                <div class="panel-heading">

                    <span class="project-icon">🚀</span>

                    <span class="tag

                        ${status === "Portfolio Ready"

                            ? "green" : ""}

                    ">

                        ${status}

                    </span>

                </div>

                <h3>${escapeHTML(project.title)}</h3>

                <span class="tag">

                    ${escapeHTML(project.type)}

                </span>

                <p class="project-description">

                    ${escapeHTML(project.description ||

                        "No description added.")}

                </p>

                <div class="project-tech-list">

                    ${technologies.map(tech => `

                        <span class="project-tech">

                            ${escapeHTML(tech)}

                        </span>

                    `).join("")}

                </div>

                <div class="project-date-grid">

                    <div>

                        <small>Start Date</small>

                        <strong>

                            ${formatDate(project.startDate)}

                        </strong>

                    </div>

                    <div>

                        <small>Target Deadline</small>

                        <strong>

                            ${formatDate(project.deadline)}

                        </strong>

                    </div>

                </div>

                ${isOverdue(project) ? `

                    <div class="project-overdue">

                        ⚠️ Target deadline exceeded

                    </div>

                ` : ""}

                <div class="panel-heading">

                    <span>

                        ${progress.completed}/${progress.total}

                        milestones

                    </span>

                    <strong class="project-progress-value">

                        ${progress.percentage}%

                    </strong>

                </div>

                <div class="progress-track">

                    <div

                        class="progress-fill"

                        style="width:${progress.percentage}%"

                    ></div>

                </div>

                <details class="project-checklist">

                    <summary>

                        Development & Portfolio Checklist

                    </summary>

                    <div class="roadmap-task-list">

                        ${renderChecklist(project)}

                    </div>

                </details>

                <div class="project-links">

                    ${project.github && validURL(project.github)

                        ? `

                            <a

                                href="${escapeHTML(project.github)}"

                                target="_blank"

                                rel="noopener noreferrer"

                                class="secondary-button"

                            >

                                GitHub Repository ↗

                            </a>

                        ` : `

                            <span class="project-missing-link">

                                GitHub link not added

                            </span>

                        `}

                    ${project.demo && validURL(project.demo)

                        ? `

                            <a

                                href="${escapeHTML(project.demo)}"

                                target="_blank"

                                rel="noopener noreferrer"

                                class="secondary-button"

                            >

                                Live Demo ↗

                            </a>

                        ` : ""}

                </div>

                ${project.notes ? `

                    <div class="mistake-box">

                        <strong>Development Notes</strong>

                        <p>${escapeHTML(project.notes)}</p>

                    </div>

                ` : ""}

                <div class="project-actions">

                    <button

                        class="secondary-button"

                        data-edit-project="${escapeHTML(project.id)}"

                    >

                        Edit Project

                    </button>

                    <button

                        class="danger-button"

                        data-delete-project="${escapeHTML(project.id)}"

                    >

                        Delete

                    </button>

                </div>

            </article>

        `;

    }

    // FILTER PROJECTS

    function renderCards(container) {

        const filtered = projects.filter(project => {

            const matchesType =

                filterType === "all" ||

                project.type === filterType;

            const matchesStatus =

                filterStatus === "all" ||

                getStatus(project) === filterStatus;

            const matchesSearch =

                `${project.title} ${project.technologies}`

                    .toLowerCase()

                    .includes(searchText);

            return matchesType &&

                matchesStatus &&

                matchesSearch;

        });

        container.querySelector("#project-grid")

            .innerHTML = filtered.length

                ? filtered.map(renderProject).join("")

                : `

                    <div class="panel empty-message">

                        <h3>No projects found</h3>

                        <p>

                            Add a project or change your filters.

                        </p>

                    </div>

                `;

        bindCardEvents(container);

    }

    // STATISTICS

    function updateStats(container) {

        const stats = getStats();

        const values = {

            "projects-total": stats.total,

            "projects-active": stats.active,

            "projects-ready": stats.completed,

            "projects-github": stats.github,

            "projects-average": `${stats.average}%`,

            "projects-overdue": stats.overdue

        };

        Object.entries(values).forEach(([id, value]) => {

            const element = container.querySelector(`#${id}`);

            if (element) {

                element.textContent = value;

            }

        });

        container.querySelector("#projects-overall-bar")

            .style.width = `${stats.average}%`;

    }

    // RECOMMENDED PROJECTS

    const ideas = [

        {

            title: "Python Expense Tracker",

            type: "Mini Project",

            technologies: "Python, CSV",

            description:

                "Track daily expenses, categories and monthly spending."

        },

        {

            title: "Student Management System",

            type: "Mini Project",

            technologies: "Python, SQL",

            description:

                "Manage student records using database CRUD operations."

        },

        {

            title: "Personal Portfolio",

            type: "Mini Project",

            technologies: "HTML, CSS, JavaScript",

            description:

                "Showcase skills, projects, resume and contact information."

        },

        {

            title: "Task Management Application",

            type: "Major Project",

            technologies: "React, Flask, SQL",

            description:

                "Build a full-stack task management application with authentication."

        }

    ];

    function renderIdeas() {

        return ideas.map((idea, index) => {

            const exists = projects.some(

                project => project.title.toLowerCase() ===

                    idea.title.toLowerCase()

            );

            return `

                <article class="panel project-idea">

                    <span class="tag">

                        ${idea.type}

                    </span>

                    <h3>${escapeHTML(idea.title)}</h3>

                    <p>${escapeHTML(idea.description)}</p>

                    <small>

                        ${escapeHTML(idea.technologies)}

                    </small>

                    <button

                        class="secondary-button"

                        data-add-project-idea="${index}"

                        ${exists ? "disabled" : ""}

                    >

                        ${exists

                            ? "✓ Already Added"

                            : "+ Add to My Projects"}

                    </button>

                </article>

            `;

        }).join("");

    }

    // MAIN PAGE

    function render(container) {

        const editing = projects.find(

            project => project.id === editingId

        );

        const field = name =>

            escapeHTML(editing?.[name] || "");

        container.innerHTML = `

            <div class="planner-heading">

                <div>

                    <h1>🚀 Project & Portfolio Tracker</h1>

                    <p>

                        Build real projects.

                        Showcase your practical skills.

                    </p>

                </div>

                <span class="tag">

                    Career Preparation

                </span>

            </div>

            <div class="stats-grid">

                <article class="stat-card">

                    <span class="stat-icon">📁</span>

                    <p>Total Projects</p>

                    <h2 id="projects-total">0</h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">🛠️</span>

                    <p>In Progress</p>

                    <h2 id="projects-active">0</h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">🏆</span>

                    <p>Portfolio Ready</p>

                    <h2 id="projects-ready">0</h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">💻</span>

                    <p>GitHub Projects</p>

                    <h2 id="projects-github">0</h2>

                </article>

            </div>

            <div class="panel project-overview">

                <div class="panel-heading">

                    <h3>Overall Project Progress</h3>

                    <strong id="projects-average">0%</strong>

                </div>

                <div class="progress-track">

                    <div

                        class="progress-fill"

                        id="projects-overall-bar"

                        style="width:0%"

                    ></div>

                </div>

                <p>

                    Overdue Projects:

                    <strong id="projects-overdue">0</strong>

                </p>

            </div>

            <div

                class="panel practice-form-panel"

                id="project-form-panel"

            >

                <h3>

                    ${editing

                        ? "✏️ Edit Project"

                        : "➕ Add New Project"}

                </h3>

                <form id="project-form">

                    <div class="practice-form-grid">

                        <label class="practice-label">

                            Project Name

                            <input

                                type="text"

                                id="project-title"

                                maxlength="150"

                                value="${field("title")}"

                                placeholder="Enter project name"

                                required

                            >

                        </label>

                        <label class="practice-label">

                            Project Type

                            <select id="project-type">

                                ${[

                                    "Mini Project",

                                    "Major Project",

                                    "Personal Project",

                                    "Academic Project"

                                ].map(type => `

                                    <option

                                        ${editing?.type === type

                                            ? "selected" : ""}

                                    >

                                        ${type}

                                    </option>

                                `).join("")}

                            </select>

                        </label>

                        <label class="practice-label">

                            Technologies

                            <input

                                type="text"

                                id="project-technologies"

                                value="${field("technologies")}"

                                maxlength="300"

                                placeholder="Python, Flask, SQL"

                                required

                            >

                        </label>

                        <label class="practice-label">

                            Start Date

                            <input

                                type="date"

                                id="project-start"

                                value="${field("startDate")}"

                            >

                        </label>

                        <label class="practice-label">

                            Target Deadline

                            <input

                                type="date"

                                id="project-deadline"

                                value="${field("deadline")}"

                            >

                        </label>

                        <label class="practice-label">

                            GitHub Repository URL

                            <input

                                type="url"

                                id="project-github"

                                value="${field("github")}"

                                placeholder="https://github.com/..."

                            >

                        </label>

                        <label class="practice-label">

                            Live Demo URL

                            <input

                                type="url"

                                id="project-demo"

                                value="${field("demo")}"

                                placeholder="https://..."

                            >

                        </label>

                    </div>

                    <label class="practice-label">

                        Project Description

                        <textarea

                            id="project-description"

                            rows="4"

                            maxlength="5000"

                            placeholder="What problem does this project solve?"

                        >${field("description")}</textarea>

                    </label>

                    <label class="practice-label">

                        Development Notes

                        <textarea

                            id="project-notes"

                            rows="4"

                            maxlength="10000"

                            placeholder="Features, bugs, improvements and next steps"

                        >${field("notes")}</textarea>

                    </label>

                    <div class="project-actions">

                        <button

                            type="submit"

                            class="primary-button"

                        >

                            ${editing

                                ? "Update Project"

                                : "Save Project"}

                        </button>

                        ${editing ? `

                            <button

                                type="button"

                                class="secondary-button"

                                id="cancel-project-edit"

                            >

                                Cancel

                            </button>

                        ` : ""}

                    </div>

                </form>

            </div>

            <h2 class="section-title">

                📁 My Projects

            </h2>

            <div class="syllabus-filters">

                <input

                    type="search"

                    id="project-search"

                    placeholder="Search projects..."

                    value="${escapeHTML(searchText)}"

                    aria-label="Search projects"

                >

                <select

                    id="project-type-filter"

                    aria-label="Filter project type"

                >

                    ${[

                        ["all", "All Project Types"],

                        ["Mini Project", "Mini Projects"],

                        ["Major Project", "Major Projects"],

                        ["Personal Project", "Personal Projects"],

                        ["Academic Project", "Academic Projects"]

                    ].map(([value, label]) => `

                        <option

                            value="${value}"

                            ${filterType === value

                                ? "selected" : ""}

                        >

                            ${label}

                        </option>

                    `).join("")}

                </select>

                <select

                    id="project-status-filter"

                    aria-label="Filter project status"

                >

                    ${[

                        ["all", "All Statuses"],

                        ["Not Started", "Not Started"],

                        ["In Progress", "In Progress"],

                        ["Portfolio Ready", "Portfolio Ready"]

                    ].map(([value, label]) => `

                        <option

                            value="${value}"

                            ${filterStatus === value

                                ? "selected" : ""}

                        >

                            ${label}

                        </option>

                    `).join("")}

                </select>

            </div>

            <div

                class="project-grid"

                id="project-grid"

            ></div>

            <h2 class="section-title">

                💡 Recommended Portfolio Projects

            </h2>

            <div class="project-grid">

                ${renderIdeas()}

            </div>

            <div class="motivation-card">

                <h3>🎯 Portfolio Rule</h3>

                <p>

                    Understand every project you build.

                    Be ready to explain its architecture,

                    features, challenges and technical decisions

                    during interviews.

                </p>

            </div>

        `;

        updateStats(container);

        renderCards(container);

        bindEvents(container);

    }

    // CHECKLIST EVENTS

    function bindCardEvents(container) {

        container.querySelectorAll("[data-project-task]")

            .forEach(checkbox => {

                checkbox.onchange = () => {

                    const project = projects.find(

                        item => item.id ===

                            checkbox.dataset.projectId

                    );

                    if (!project) return;

                    const key = checkbox.dataset.projectTask;

                    if (

                        key === "github" &&

                        checkbox.checked &&

                        !project.github

                    ) {

                        alert(

                            "Add your GitHub repository link first."

                        );

                        checkbox.checked = false;

                        return;

                    }

                    const previous =

                        project.completed[key] === true;

                    project.completed[key] = checkbox.checked;

                    if (!saveProjects()) {

                        project.completed[key] = previous;

                        checkbox.checked = previous;

                        return;

                    }

                    updateStats(container);

                    const card = checkbox.closest(".project-card");

                    const progress = getProgress(project);

                    card.querySelector(".progress-fill")

                        .style.width = `${progress.percentage}%`;

                    card.querySelector(".project-progress-value")

                        .textContent = `${progress.percentage}%`;

                    checkbox.closest(".roadmap-task")

                        .classList.toggle(

                            "task-completed",

                            checkbox.checked

                        );

                    const detailsOpen = card.querySelector(

                        ".project-checklist"

                    ).open;

                    if (filterStatus !== "all") {

                        renderCards(container);

                        return;

                    }

                    card.outerHTML = renderProject(project);

                    const updatedCard = [...container.querySelectorAll(

                        ".project-card"

                    )].find(item =>

                        item.querySelector("[data-project-id]")

                            ?.dataset.projectId === project.id

                    );

                    if (updatedCard) {

                        updatedCard.querySelector(

                            ".project-checklist"

                        ).open = detailsOpen;

                    }

                    bindCardEvents(container);

                };

            });

        container.querySelectorAll("[data-edit-project]")

            .forEach(button => {

                button.onclick = () => editProject(

                    button.dataset.editProject,

                    container

                );

            });

        container.querySelectorAll("[data-delete-project]")

            .forEach(button => {

                button.onclick = () => deleteProject(

                    button.dataset.deleteProject,

                    container

                );

            });

    }

    // PAGE EVENTS

    function bindEvents(container) {

        container.querySelector("#project-form")

            .addEventListener("submit", event => {

                event.preventDefault();

                saveProject(container);

            });

        container.querySelector("#cancel-project-edit")

            ?.addEventListener("click", () => {

                editingId = null;

                render(container);

            });

        container.querySelector("#project-search")

            .addEventListener("input", event => {

                searchText = event.target.value.toLowerCase();

                renderCards(container);

            });

        container.querySelector("#project-type-filter")

            .addEventListener("change", event => {

                filterType = event.target.value;

                renderCards(container);

            });

        container.querySelector("#project-status-filter")

            .addEventListener("change", event => {

                filterStatus = event.target.value;

                renderCards(container);

            });

        container.querySelectorAll("[data-add-project-idea]")

            .forEach(button => {

                button.onclick = () => {

                    const idea = ideas[

                        Number(button.dataset.addProjectIdea)

                    ];

                    if (!idea) return;

                    if (projects.some(project =>

                        project.title.toLowerCase() ===

                            idea.title.toLowerCase()

                    )) return;

                    projects.push(createProject(idea));

                    if (!saveProjects()) {

                        projects.pop();

                        return;

                    }

                    filterType = "all";
                    filterStatus = "all";
                    searchText = "";

                    render(container);

                };

            });

    }

    return {

        render,

        getStats

    };

})();