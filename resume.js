const resumeBuilder = (() => {

    const STORAGE_KEY = "careerrise-resume-v1";

    const defaultResume = {

        name: "",
        role: "",
        email: "",
        phone: "",
        location: "",
        linkedin: "",
        github: "",
        portfolio: "",
        summary: "",
        education: "",
        technicalSkills: "",
        professionalSkills: "",
        projects: "",
        experience: "",
        certifications: "",
        achievements: "",
        checklist: {}

    };

    const checklistItems = [

        ["contact", "Contact information is correct"],
        ["summary", "Professional summary matches target role"],
        ["education", "Education details are accurate"],
        ["skills", "Relevant technical skills included"],
        ["projects", "Projects include technologies and features"],
        ["keywords", "Relevant job description keywords included"],
        ["github", "GitHub and portfolio links are working"],
        ["format", "Simple single-column resume layout"],
        ["grammar", "Spelling and grammar checked"],
        ["honesty", "All skills and achievements are genuine"],
        ["length", "Resume length is appropriate"],
        ["pdf", "Final PDF reviewed before applying"]

    ];

    let resume = loadResume();

    // LOCAL STORAGE

    function loadResume() {

        try {

            const saved = JSON.parse(
                localStorage.getItem(STORAGE_KEY)
            );

            return {

                ...defaultResume,

                ...(saved || {}),

                checklist: saved?.checklist || {}

            };

        } catch (error) {

            return {

                ...defaultResume,

                checklist: {}

            };

        }

    }

    function saveResume() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(resume)
            );

            return true;

        } catch (error) {

            alert("Unable to save resume details.");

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

    // READINESS STATISTICS

    function getStats() {

        const requiredFields = [

            "name",
            "role",
            "email",
            "phone",
            "summary",
            "education",
            "technicalSkills",
            "projects"

        ];

        const completedFields = requiredFields.filter(

            field => String(
                resume[field] || ""
            ).trim()

        ).length;

        const checkedItems = checklistItems.filter(

            ([key]) => resume.checklist[key] === true

        ).length;

        return {

            completedFields,

            totalFields: requiredFields.length,

            profileCompletion: Math.round(

                completedFields /
                requiredFields.length * 100

            ),

            checkedItems,

            totalChecklist: checklistItems.length,

            readiness: Math.round(

                checkedItems /
                checklistItems.length * 100

            )

        };

    }

    // FORM INPUT GENERATOR

    function inputField(label, key, placeholder, type = "text") {

        return `

            <label class="practice-label">

                ${label}

                <input

                    type="${type}"

                    data-resume-field="${key}"

                    value="${escapeHTML(resume[key])}"

                    placeholder="${escapeHTML(placeholder)}"

                    maxlength="300"

                >

            </label>

        `;

    }

    function textField(label, key, placeholder, rows = 5) {

        return `

            <label class="practice-label">

                ${label}

                <textarea

                    data-resume-field="${key}"

                    rows="${rows}"

                    maxlength="20000"

                    placeholder="${escapeHTML(placeholder)}"

                >${escapeHTML(resume[key])}</textarea>

            </label>

        `;

    }

    // RESUME SECTION

    function resumeSection(title, content) {

        if (!String(content || "").trim()) {

            return "";

        }

        return `

            <section class="cv-section">

                <h2>${escapeHTML(title)}</h2>

                <div class="cv-content">

                    ${escapeHTML(content)}

                </div>

            </section>

        `;

    }

    // RESUME PREVIEW

    function getResumeHTML() {

        const contact = [

            resume.email,
            resume.phone,
            resume.location

        ].filter(value => String(value).trim());

        const links = [

            resume.linkedin
                ? `LinkedIn: ${resume.linkedin}`
                : "",

            resume.github
                ? `GitHub: ${resume.github}`
                : "",

            resume.portfolio
                ? `Portfolio: ${resume.portfolio}`
                : ""

        ].filter(Boolean);

        return `

            <div class="cv-header">

                <h1>

                    ${escapeHTML(
                        resume.name || "Your Name"
                    )}

                </h1>

                <p class="cv-role">

                    ${escapeHTML(
                        resume.role || "Target Job Role"
                    )}

                </p>

                <p class="cv-contact">

                    ${contact.map(escapeHTML).join(" | ")}

                </p>

                ${links.map(link => `

                    <p class="cv-link">

                        ${escapeHTML(link)}

                    </p>

                `).join("")}

            </div>

            ${resumeSection(
                "Professional Summary",
                resume.summary
            )}

            ${resumeSection(
                "Education",
                resume.education
            )}

            ${resumeSection(
                "Technical Skills",
                resume.technicalSkills
            )}

            ${resumeSection(
                "Projects",
                resume.projects
            )}

            ${resumeSection(
                "Experience",
                resume.experience
            )}

            ${resumeSection(
                "Certifications",
                resume.certifications
            )}

            ${resumeSection(
                "Achievements",
                resume.achievements
            )}

            ${resumeSection(
                "Professional Skills",
                resume.professionalSkills
            )}

        `;

    }

    function updatePreview(container) {

        container.querySelector("#resume-preview")

            .innerHTML = getResumeHTML();

        updateStats(container);

    }

    // UPDATE STATISTICS

    function updateStats(container) {

        const stats = getStats();

        const values = {

            "resume-profile-progress":

                `${stats.profileCompletion}%`,

            "resume-fields-completed":

                `${stats.completedFields}/${stats.totalFields}`,

            "resume-checklist-progress":

                `${stats.readiness}%`,

            "resume-checklist-completed":

                `${stats.checkedItems}/${stats.totalChecklist}`

        };

        Object.entries(values).forEach(([id, value]) => {

            const element = container.querySelector(`#${id}`);

            if (element) {

                element.textContent = value;

            }

        });

        container.querySelector("#resume-profile-bar")

            .style.width = `${stats.profileCompletion}%`;

        container.querySelector("#resume-readiness-bar")

            .style.width = `${stats.readiness}%`;

    }

    // IMPORT PROJECTS

    function importProjects(container) {

        let projects;

        try {

            projects = JSON.parse(

                localStorage.getItem(
                    "careerrise-projects-v1"
                )

            ) || [];

        } catch (error) {

            alert("Unable to read project records.");

            return;

        }

        if (!Array.isArray(projects) || !projects.length) {

            alert(

                "No saved projects found. Open Project Tracker and save your project details first."

            );

            return;

        }

        const selected = prompt(

            "Enter project numbers separated by commas:\n\n" +

            projects.map((project, index) =>

                `${index + 1}. ${project.title}`

            ).join("\n")

        );

        if (!selected) return;

        const indexes = [...new Set(

            selected.split(",").map(value =>

                Number(value.trim()) - 1

            )

        )];

        const chosenProjects = indexes

            .filter(index =>

                Number.isInteger(index) &&

                index >= 0 &&

                index < projects.length

            )

            .map(index => projects[index]);

        if (!chosenProjects.length) {

            alert("Select valid project numbers.");

            return;

        }

        const projectText = chosenProjects.map(project => {

            return [

                project.title,

                `Technologies: ${project.technologies}`,

                project.description || "",

                project.github
                    ? `GitHub: ${project.github}`
                    : "",

                project.demo
                    ? `Demo: ${project.demo}`
                    : ""

            ].filter(Boolean).join("\n");

        }).join("\n\n");

        if (

            resume.projects.trim() &&

            !confirm(

                "Replace the existing resume project section with the selected projects?"

            )

        ) return;

        resume.projects = projectText;

        saveResume();

        render(container);

    }

    // COPY RESUME IMPROVEMENT PROMPT

    async function copyReviewPrompt() {

        const prompt = `Act as a professional resume reviewer.

I am preparing for entry-level software and IT jobs.

Target Role: ${resume.role || "Entry-level Software Developer"}

Professional Summary:
${resume.summary}

Education:
${resume.education}

Technical Skills:
${resume.technicalSkills}

Projects:
${resume.projects}

Experience:
${resume.experience}

Certifications:
${resume.certifications}

Review my resume using these requirements:

1. Check clarity and relevance for fresher IT roles.
2. Identify weak or generic statements.
3. Suggest stronger action verbs.
4. Improve project descriptions.
5. Identify missing relevant technical keywords.
6. Check grammar and readability.
7. Recommend a simple ATS-friendly structure.
8. Do not invent experience, skills, achievements or metrics.
9. Explain important improvements in simple Telugu.
10. Provide an improved English resume draft.

Clearly distinguish suggestions from verified information.`;

        try {

            await navigator.clipboard.writeText(prompt);

            alert("Resume review prompt copied!");

        } catch (error) {

            window.prompt(

                "Copy this resume review prompt:",

                prompt

            );

        }

    }

    // PRINT / SAVE AS PDF

    function printResume() {

        if (!resume.name.trim()) {

            alert("Enter your name before printing.");

            return;

        }

        const printWindow = window.open(

            "",

            "_blank",

            "width=900,height=1000"

        );

        if (!printWindow) {

            alert(

                "Allow browser pop-ups to print your resume."

            );

            return;

        }

        printWindow.document.write(`

            <!DOCTYPE html>

            <html lang="en">

            <head>

                <meta charset="UTF-8">

                <title>

                    ${escapeHTML(resume.name)} - Resume

                </title>

                <style>

                    @page {

                        size: A4;

                        margin: 15mm;

                    }

                    * {

                        box-sizing: border-box;

                    }

                    body {

                        font-family: Arial, sans-serif;

                        font-size: 11pt;

                        line-height: 1.45;

                        color: #111111;

                        background: white;

                        margin: 0;

                    }

                    .cv-header {

                        text-align: center;

                        margin-bottom: 18px;

                    }

                    .cv-header h1 {

                        font-size: 24pt;

                        margin: 0 0 5px;

                    }

                    .cv-role {

                        font-size: 12pt;

                        font-weight: bold;

                        margin: 5px 0;

                    }

                    .cv-contact,

                    .cv-link {

                        font-size: 10pt;

                        margin: 4px 0;

                        overflow-wrap: anywhere;

                    }

                    .cv-section {

                        margin-bottom: 14px;

                    }

                    .cv-section h2 {

                        font-size: 12pt;

                        text-transform: uppercase;

                        border-bottom: 1px solid #333;

                        padding-bottom: 4px;

                        margin: 0 0 7px;

                        break-after: avoid;

                    }

                    .cv-content {

                        white-space: pre-wrap;

                        overflow-wrap: anywhere;

                    }

                </style>

            </head>

            <body>

                ${getResumeHTML()}

            </body>

            </html>

        `);

        printWindow.document.close();

        printWindow.focus();

        setTimeout(() => {

            printWindow.print();

        }, 300);

    }

    // READINESS CHECKLIST

    function renderChecklist() {

        return checklistItems.map(([key, label]) => `

            <label class="roadmap-task

                ${resume.checklist[key]

                    ? "task-completed" : ""}

            ">

                <input

                    type="checkbox"

                    data-resume-check="${key}"

                    ${resume.checklist[key]

                        ? "checked" : ""}

                >

                <span>${escapeHTML(label)}</span>

            </label>

        `).join("");

    }

    // MAIN PAGE

    function render(container) {

        container.innerHTML = `

            <div class="planner-heading">

                <div>

                    <h1>📄 Resume Builder</h1>

                    <p>

                        Build a professional resume.

                        Showcase your genuine skills.

                    </p>

                </div>

                <span class="tag">

                    Career Preparation

                </span>

            </div>

            <div class="stats-grid">

                <article class="stat-card">

                    <span class="stat-icon">👤</span>

                    <p>Profile Completion</p>

                    <h2 id="resume-profile-progress">

                        0%

                    </h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">📝</span>

                    <p>Required Fields</p>

                    <h2 id="resume-fields-completed">

                        0/8

                    </h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">🎯</span>

                    <p>Resume Readiness</p>

                    <h2 id="resume-checklist-progress">

                        0%

                    </h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">✅</span>

                    <p>Checklist Completed</p>

                    <h2 id="resume-checklist-completed">

                        0/12

                    </h2>

                </article>

            </div>

            <div class="panel resume-overview">

                <h3>Resume Preparation Progress</h3>

                <p>Profile Completion</p>

                <div class="progress-track">

                    <div

                        class="progress-fill"

                        id="resume-profile-bar"

                    ></div>

                </div>

                <p>Readiness Checklist</p>

                <div class="progress-track">

                    <div

                        class="progress-fill"

                        id="resume-readiness-bar"

                    ></div>

                </div>

                <small>

                    Readiness is based on your checklist,

                    not an automated ATS score.

                </small>

            </div>

            <div class="resume-builder-grid">

                <div class="resume-editor">

                    <article class="panel resume-form-section">

                        <h3>👤 Personal Information</h3>

                        <div class="practice-form-grid">

                            ${inputField(
                                "Full Name",
                                "name",
                                "Your full name"
                            )}

                            ${inputField(
                                "Target Job Role",
                                "role",
                                "Python Developer"
                            )}

                            ${inputField(
                                "Email",
                                "email",
                                "yourname@email.com",
                                "email"
                            )}

                            ${inputField(
                                "Phone Number",
                                "phone",
                                "+91...",
                                "tel"
                            )}

                            ${inputField(
                                "Location",
                                "location",
                                "City, State"
                            )}

                            ${inputField(
                                "LinkedIn URL",
                                "linkedin",
                                "LinkedIn profile URL",
                                "url"
                            )}

                            ${inputField(
                                "GitHub URL",
                                "github",
                                "GitHub profile URL",
                                "url"
                            )}

                            ${inputField(
                                "Portfolio URL",
                                "portfolio",
                                "Portfolio website URL",
                                "url"
                            )}

                        </div>

                    </article>

                    <article class="panel resume-form-section">

                        <h3>🎯 Professional Summary</h3>

                        ${textField(

                            "Summary",

                            "summary",

                            "Write a short summary highlighting your education, relevant skills and career goal.",

                            5

                        )}

                    </article>

                    <article class="panel resume-form-section">

                        <h3>🎓 Education</h3>

                        ${textField(

                            "Education Details",

                            "education",

                            "Master of Computer Applications (MCA)\nCollege / University\nGraduation Year: 2026\nCGPA: ",

                            7

                        )}

                    </article>

                    <article class="panel resume-form-section">

                        <h3>💻 Skills</h3>

                        ${textField(

                            "Technical Skills",

                            "technicalSkills",

                            "Programming Languages:\nWeb Technologies:\nDatabases:\nDeveloper Tools:",

                            6

                        )}

                        ${textField(

                            "Professional Skills",

                            "professionalSkills",

                            "Communication, problem solving, teamwork",

                            3

                        )}

                    </article>

                    <article class="panel resume-form-section">

                        <h3>🚀 Projects</h3>

                        <button

                            type="button"

                            class="secondary-button"

                            id="import-resume-projects"

                        >

                            Import from Project Tracker

                        </button>

                        ${textField(

                            "Project Details",

                            "projects",

                            "Project Name\nTechnologies\n• Describe the features you implemented.\n• Explain the problem solved.",

                            12

                        )}

                    </article>

                    <article class="panel resume-form-section">

                        <h3>💼 Experience / Internships</h3>

                        ${textField(

                            "Experience",

                            "experience",

                            "Company, role, duration and responsibilities. Leave blank if not applicable.",

                            6

                        )}

                    </article>

                    <article class="panel resume-form-section">

                        <h3>🏅 Certifications & Achievements</h3>

                        ${textField(

                            "Certifications",

                            "certifications",

                            "Certificate name, issuer and completion year",

                            5

                        )}

                        ${textField(

                            "Achievements",

                            "achievements",

                            "Relevant academic or professional achievements",

                            4

                        )}

                    </article>

                    <div class="panel resume-save-panel">

                        <span id="resume-save-status">

                            Changes are saved automatically.

                        </span>

                        <button

                            class="primary-button"

                            id="save-resume-button"

                        >

                            Save Resume

                        </button>

                    </div>

                </div>

                <div class="resume-preview-column">

                    <div class="panel resume-preview-toolbar">

                        <h3>📄 Live Resume Preview</h3>

                        <div class="resume-actions">

                            <button

                                class="primary-button"

                                id="print-resume"

                            >

                                Print / Save PDF

                            </button>

                            <button

                                class="secondary-button"

                                id="review-resume"

                            >

                                ✨ AI Review Prompt

                            </button>

                        </div>

                    </div>

                    <div

                        class="resume-paper"

                        id="resume-preview"

                    ></div>

                </div>

            </div>

            <h2 class="section-title">

                ✅ ATS-Friendly Resume Checklist

            </h2>

            <article class="panel resume-checklist-panel">

                <p>

                    Review every item before submitting

                    your resume to employers.

                </p>

                <div class="roadmap-task-list">

                    ${renderChecklist()}

                </div>

            </article>

            <div class="motivation-card">

                <h3>💡 Resume Rule</h3>

                <p>

                    Include only skills you can demonstrate

                    and projects you can confidently explain.

                    Tailor your resume to each suitable job.

                </p>

            </div>

        `;

        updatePreview(container);

        bindEvents(container);

    }

    // EVENTS

    function bindEvents(container) {

        container.querySelectorAll("[data-resume-field]")

            .forEach(input => {

                input.addEventListener("input", () => {

                    const key = input.dataset.resumeField;

                    resume[key] = input.value;

                    // Content changes require a new review.

                    resume.checklist = {};

                    container.querySelectorAll(

                        "[data-resume-check]"

                    ).forEach(checkbox => {

                        checkbox.checked = false;

                        checkbox.closest(".roadmap-task")

                            .classList.remove("task-completed");

                    });

                    const saved = saveResume();

                    container.querySelector(

                        "#resume-save-status"

                    ).textContent = saved

                        ? "✓ Changes saved automatically"

                        : "Changes not saved";

                    updatePreview(container);

                });

            });

        container.querySelectorAll("[data-resume-check]")

            .forEach(checkbox => {

                checkbox.addEventListener("change", () => {

                    const key = checkbox.dataset.resumeCheck;

                    const previous =

                        resume.checklist[key] === true;

                    resume.checklist[key] = checkbox.checked;

                    if (!saveResume()) {

                        resume.checklist[key] = previous;

                        checkbox.checked = previous;

                        return;

                    }

                    checkbox.closest(".roadmap-task")

                        .classList.toggle(

                            "task-completed",

                            checkbox.checked

                        );

                    updateStats(container);

                });

            });

        container.querySelector("#save-resume-button")

            .addEventListener("click", () => {

                if (saveResume()) {

                    alert("Resume saved successfully!");

                }

            });

        container.querySelector("#import-resume-projects")

            .addEventListener("click", () => {

                resume.checklist = {};

                importProjects(container);

            });

        container.querySelector("#print-resume")

            .addEventListener("click", printResume);

        container.querySelector("#review-resume")

            .addEventListener("click", copyReviewPrompt);

    }

    return {

        render,

        getStats

    };

})();