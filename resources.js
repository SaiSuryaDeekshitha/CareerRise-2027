const learningResources = (() => {

    const STORAGE_KEY = "careerrise-resources-v1";

    const defaultCourses = [
        ["python", "it", "Python", "SRK Codes", 69],
        ["advanced-python", "it", "Advanced Python & OOP", "Code and Debug", 0],
        ["dsa", "it", "Data Structures and Algorithms", "SRK Codes", 365],
        ["dsa-practice", "it", "DSA Additional Practice", "Code and Debug", 230],
        ["logic", "it", "Logic Building", "Swaroop Talks", 0],
        ["html", "it", "HTML", "Telugu WebTech", 11],
        ["css", "it", "CSS", "Telugu WebTech", 31],
        ["js", "it", "JavaScript", "Telugu WebTech", 55],
        ["advanced-js", "it", "Advanced JavaScript", "Telugu WebTech", 10],
        ["js-practice", "it", "JavaScript Practicals", "Telugu WebTech", 8],
        ["react", "it", "React 19", "Telugu WebTech", 19],
        ["sql", "it", "SQL", "Vamsi Bhavani", 8],
        ["flask", "it", "Flask", "Nerchuko Academy", 10],
        ["dbms", "it", "DBMS", "Vamsi Bhavani", 19],
        ["os", "it", "Operating Systems", "Vamsi Bhavani", 10],
        ["networks", "it", "Computer Networks", "Vamsi Bhavani", 10],
        ["git", "it", "Git & GitHub", "Vamsi Bhavani", 1],
        ["cloud", "it", "Cloud Computing", "Vamsi Bhavani", 0],
        ["placement", "it", "Placement Preparation", "Vamsi Bhavani", 0],

        ["quant", "banking", "Quantitative Aptitude", "Feel Free to Learn", 0],
        ["reasoning", "banking", "Reasoning", "Feel Free to Learn", 0],
        ["english", "banking", "English", "English with Rani Mam", 0],
        ["awareness", "banking", "Banking Awareness", "Adda247 Telugu", 0],
        ["current", "banking", "Current Affairs", "AffairsCloud", 0],
        ["computer", "banking", "Computer Knowledge", "YouTube", 0],
        ["soit", "banking", "IBPS SO IT", "Technical Preparation", 0]

    ].map(([id, category, subject, channel, total]) => ({
        id,
        category,
        subject,
        channel,
        total,
        completed: 0,
        lastStudied: "",
        url: ""
    }));

   function isValidCourse(course) {

    return safeStorage.isObject(course) &&

        safeStorage.isText(course.id) &&

        ["it", "banking"].includes(course.category) &&

        safeStorage.isText(course.subject) &&

        safeStorage.isText(course.channel) &&

        Number.isSafeInteger(course.total) &&

        course.total >= 0 &&

        Number.isSafeInteger(course.completed) &&

        course.completed >= 0 &&

        course.completed <= course.total &&

        typeof course.lastStudied === "string" &&

        typeof course.url === "string";
}

function loadCourses() {

    return safeStorage.loadArray(
        STORAGE_KEY,
        defaultCourses,
        isValidCourse
    );
}

    let courses = loadCourses();
    let category = "all";
    let searchText = "";

    function saveCourses() {

    const saved = safeStorage.save(
        STORAGE_KEY,
        courses
    );

    if (!saved) {
        alert("Unable to save course progress.");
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

        return new Intl.DateTimeFormat("en-IN", {
            timeZone: "Asia/Kolkata",
            day: "numeric",
            month: "short",
            year: "numeric"
        }).format(new Date());
    }

    function getPercentage(course) {

        return course.total > 0
            ? Math.round(course.completed / course.total * 100)
            : 0;
    }

    function getStatus(course) {

        if (course.total > 0 &&
            course.completed === course.total) {

            return "Completed";
        }

        if (course.completed > 0) {
            return "In Progress";
        }

        return "Not Started";
    }

    function getCourseURL(course) {

        if (course.url) {

            try {

                const url = new URL(course.url);

                if (url.protocol === "https:" ||
                    url.protocol === "http:") {

                    return url.href;
                }

            } catch (error) {
                // Use search link instead.
            }
        }

        return "https://www.youtube.com/results?search_query=" +
            encodeURIComponent(
                course.channel + " " + course.subject
            );
    }

    function getStats() {

        return {
            total: courses.length,

            completed: courses.filter(course =>
                getStatus(course) === "Completed"
            ).length,

            active: courses.filter(course =>
                getStatus(course) === "In Progress"
            ).length,

            lessons: courses.reduce(
                (sum, course) => sum + course.completed,
                0
            )
        };
    }

    function renderCard(course) {

        const percentage = getPercentage(course);
        const status = getStatus(course);

        return `

            <article class="panel resource-card">

                <div class="resource-header">

                    <span class="resource-icon">
                        ${course.category === "it" ? "💻" : "🏦"}
                    </span>

                    <span class="tag
                        ${status === "Completed" ? "green" : ""}">
                        ${status}
                    </span>

                </div>

                <h3>${escapeHTML(course.subject)}</h3>

                <p>${escapeHTML(course.channel)}</p>

                <div class="resource-progress-label">

                    <span>
                        ${course.completed}/${course.total || "?"}
                        lessons
                    </span>

                    <strong>
                        ${course.total ? percentage + "%" : "—"}
                    </strong>

                </div>

                <div class="progress-track">

                    <div class="progress-fill"
                        style="width:${percentage}%">
                    </div>

                </div>

                <div class="lesson-controls">

                    <button
                        class="secondary-button"
                        data-minus="${escapeHTML(course.id)}"
                        ${course.completed === 0 ? "disabled" : ""}
                    >−</button>

                    <span>${course.completed} completed</span>

                    <button
                        class="secondary-button"
                        data-plus="${escapeHTML(course.id)}"
                        ${course.total > 0 &&
                          course.completed >= course.total
                            ? "disabled" : ""}
                    >+</button>

                </div>

                <small>
                    Last studied:
                    ${escapeHTML(course.lastStudied || "Not started")}
                </small>

                <div class="resource-actions">

                    <a
                        class="youtube-button"
                        href="${escapeHTML(getCourseURL(course))}"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        ▶ Open Resource
                    </a>

                    <button
                        class="secondary-button"
                        data-edit="${escapeHTML(course.id)}"
                    >
                        Edit
                    </button>

                </div>

            </article>

        `;
    }

    function renderCards(container) {

        const filtered = courses.filter(course => {

            const matchesCategory =
                category === "all" ||
                course.category === category;

            const matchesSearch =
                `${course.subject} ${course.channel}`
                    .toLowerCase()
                    .includes(searchText);

            return matchesCategory && matchesSearch;
        });

        container.querySelector("#resource-grid").innerHTML =
            filtered.length

                ? filtered.map(renderCard).join("")

                : `<div class="panel empty-message">
                       No matching courses found.
                   </div>`;

        bindCardEvents(container);
    }

    function render(container) {

        const stats = getStats();

        container.innerHTML = `

            <div class="planner-heading">

                <div>
                    <h1>📚 Learning Resources</h1>
                    <p>Learn consistently. Build strong skills.</p>
                </div>

                <button
                    class="action-button"
                    id="add-course"
                >
                    + Add Course
                </button>

            </div>

            <div class="stats-grid">

                <article class="stat-card">
                    <p>Total Resources</p>
                    <h2>${stats.total}</h2>
                </article>

                <article class="stat-card">
                    <p>Courses In Progress</p>
                    <h2>${stats.active}</h2>
                </article>

                <article class="stat-card">
                    <p>Courses Completed</p>
                    <h2>${stats.completed}</h2>
                </article>

                <article class="stat-card">
                    <p>Lessons Completed</p>
                    <h2>${stats.lessons}</h2>
                </article>

            </div>

            <div class="panel resource-reminder">

                <h3>🎯 Learning Reminder</h3>

                <p>
                    Watch the lesson, understand the concept,
                    write notes and practice independently.
                    Course completion is not skill mastery.
                </p>

            </div>

            <div class="syllabus-filters">

                <input
                    type="search"
                    id="resource-search"
                    placeholder="Search subject or channel..."
                    value="${escapeHTML(searchText)}"
                    aria-label="Search learning resources"
                >

                <select id="resource-category"
                        aria-label="Resource category">

                    <option value="all"
                        ${category === "all" ? "selected" : ""}>
                        All Resources
                    </option>

                    <option value="it"
                        ${category === "it" ? "selected" : ""}>
                        IT Preparation
                    </option>

                    <option value="banking"
                        ${category === "banking" ? "selected" : ""}>
                        Banking Preparation
                    </option>

                </select>

            </div>

            <div class="resource-grid" id="resource-grid"></div>

        `;

        renderCards(container);

        container.querySelector("#resource-search")
            .addEventListener("input", event => {

                searchText = event.target.value.toLowerCase();

                renderCards(container);
            });

        container.querySelector("#resource-category")
            .addEventListener("change", event => {

                category = event.target.value;

                renderCards(container);
            });

        container.querySelector("#add-course")
            .addEventListener("click", () => {

                addCourse(container);
            });
    }

    function updateLesson(id, amount, container) {

        const course = courses.find(item => item.id === id);

        if (!course) return;

        if (course.total === 0 && amount > 0) {

            alert("Set the total number of lessons using Edit first.");

            return;
        }

        course.completed = Math.max(
            0,
            Math.min(course.total, course.completed + amount)
        );

        course.lastStudied = getToday();

        saveCourses();

        render(container);
    }

    function editCourse(id, container) {

        const course = courses.find(item => item.id === id);

        if (!course) return;

        const totalInput = prompt(
            "Enter total number of lessons:",
            course.total
        );

        if (totalInput === null) return;

        const total = Number(totalInput);

        if (!Number.isInteger(total) || total < 0) {

            alert("Enter a valid lesson count.");

            return;
        }

        if (total < course.completed) {

            alert("Total lessons cannot be less than completed lessons.");

            return;
        }

        const url = prompt(
            "Paste the exact playlist or course URL:",
            course.url
        );

        if (url === null) return;

        if (url.trim()) {

            try {

                const parsed = new URL(url.trim());

                if (!["https:", "http:"].includes(parsed.protocol)) {
                    throw new Error("Invalid URL");
                }

            } catch (error) {

                alert("Please enter a valid website URL.");

                return;
            }
        }

        course.total = total;
        course.url = url.trim();

        saveCourses();

        render(container);
    }

    function addCourse(container) {

        const subject = prompt("Enter subject or course name:");

        if (!subject || !subject.trim()) return;

        const channel = prompt("Enter channel or resource name:");

        if (!channel || !channel.trim()) return;

        const type = prompt(
            "Enter category: it or banking",
            "it"
        );

        if (!["it", "banking"].includes(type)) {

            alert("Choose it or banking.");

            return;
        }

        const input = prompt("Total number of lessons:", "0");

        if (input === null) return;

        const total = Number(input);

        if (!Number.isInteger(total) || total < 0) {

            alert("Enter a valid lesson count.");

            return;
        }

        courses.push({

            id: "custom-" + crypto.randomUUID(),
            category: type,
            subject: subject.trim(),
            channel: channel.trim(),
            total,
            completed: 0,
            lastStudied: "",
            url: ""

        });

        saveCourses();

        category = "all";
        searchText = "";

        render(container);
    }

    function bindCardEvents(container) {

        container.querySelectorAll("[data-plus]")
            .forEach(button => {

                button.onclick = () => updateLesson(
                    button.dataset.plus,
                    1,
                    container
                );
            });

        container.querySelectorAll("[data-minus]")
            .forEach(button => {

                button.onclick = () => updateLesson(
                    button.dataset.minus,
                    -1,
                    container
                );
            });

        container.querySelectorAll("[data-edit]")
            .forEach(button => {

                button.onclick = () => editCourse(
                    button.dataset.edit,
                    container
                );
            });
    }

    return {
        render,
        getStats
    };

})();