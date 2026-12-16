document.addEventListener("DOMContentLoaded", function () {

    const pageContent = document.getElementById("page-content");
    const pageTitle = document.getElementById("page-title");
    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menu-toggle");
    const themeToggle = document.getElementById("theme-toggle");

    const dashboardHTML = pageContent.innerHTML;

    // ==========================================
    // BROWSER STORAGE
    // ==========================================

    function getSavedValue(key) {

        try {
            return localStorage.getItem(key);
        } catch (error) {
            console.warn("Storage read error:", error);
            return null;
        }
    }

    function saveValue(key, value) {

        try {
            localStorage.setItem(key, value);
        } catch (error) {
            console.warn("Browser storage is unavailable.");
        }
    }

    // ==========================================
    // INDIAN TIMEZONE
    // ==========================================

    function getToday() {

        const parts = new Intl.DateTimeFormat("en-GB", {
            timeZone: careerData.user.timezone,
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).formatToParts(new Date());

        const values = {};

        parts.forEach(part => {
            values[part.type] = part.value;
        });

        return new Date(
            `${values.year}-${values.month}-${values.day}T00:00:00Z`
        );
    }

    // ==========================================
    // CURRENT DATE
    // ==========================================

    function displayDate() {

        const element = document.getElementById("current-date");

        if (!element) return;

        element.textContent =
            new Intl.DateTimeFormat("en-IN", {
                timeZone: careerData.user.timezone,
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }).format(new Date());
    }

    // ==========================================
    // SAFE MODULE EXECUTION
    // ==========================================

    function safeExecute(name, callback) {

        try {

            callback();

            return true;

        } catch (error) {

            console.error(
                `CareerRise ${name} error:`,
                error
            );

            return false;
        }
    }

    // ==========================================
    // DASHBOARD
    // ==========================================

    function updateDashboard() {

        const today = getToday();

        const startDate = new Date(
            careerData.user.startDate + "T00:00:00Z"
        );

        const prefs = appSettings.loadSettings();
        const target = safeStorage.isDate(prefs.targetDate) ? prefs.targetDate : careerData.user.targetDate;
        const targetDate = new Date(target + "T00:00:00Z");
        const sunday = today.getUTCDay() === 0;
        const setText = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
        setText("dashboard-greeting", "Welcome back, " + (prefs.name || "Deekshi") + "! 👋");
        setText("dashboard-target-date", targetDate.toLocaleDateString("en-IN", {dateStyle:"long",timeZone:"UTC"}));
        setText("dashboard-it-target", (sunday ? 1 : Number(prefs.itHours) || 0) + " Hours");
        setText("dashboard-bank-target", (sunday ? 1 : Number(prefs.bankingHours) || 0) + " Hours");
        setText("dashboard-study-target", "Today's target: " + (sunday ? 2 : (Number(prefs.itHours)||0)+(Number(prefs.bankingHours)||0)) + " Hours");

        const oneDay = 86400000;

        const preparationDay = Math.max(
            0,
            Math.floor((today - startDate) / oneDay) + 1
        );

        const daysRemaining = Math.max(
            0,
            Math.ceil((targetDate - today) / oneDay)
        );

        const dayElement =
            document.getElementById("preparation-day");

        const countdownElement =
            document.getElementById("days-remaining");

        if (dayElement) {

            dayElement.textContent =
                preparationDay === 0
                    ? "Not Started"
                    : `Day ${preparationDay}`;
        }

        if (countdownElement) {

            countdownElement.textContent = daysRemaining;
        }

        // Daily Planner

        safeExecute("Planner Dashboard", () => {

            if (typeof dailyPlanner !== "undefined") {

                dailyPlanner.updateDashboard();
            }
        });

        // Syllabus

        safeExecute("Syllabus Dashboard", () => {

            if (typeof syllabusTracker !== "undefined") {

                syllabusTracker.updateDashboard();
            }
        });

        // Final Dashboard

        safeExecute("Final Dashboard", () => {

            if (typeof finalDashboard !== "undefined") {

                finalDashboard.update();
            }
        });
    }

    // ==========================================
    // SIDEBAR
    // ==========================================

    function closeSidebar() {

        sidebar?.classList.remove("open");

        menuToggle?.setAttribute(
            "aria-expanded",
            "false"
        );
    }

    // ==========================================
    // ERROR / PLACEHOLDER PAGE
    // ==========================================

    function showPlaceholder(page, message) {

        pageContent.innerHTML = `

            <div class="placeholder-page">

                <h1 id="placeholder-title"></h1>

                <p id="placeholder-message"></p>

                <div class="final-actions">

                    <button
                        class="primary-button"
                        id="retry-page"
                    >
                        Try Again
                    </button>

                    <button
                        class="secondary-button"
                        data-open="dashboard"
                    >
                        ← Back to Dashboard
                    </button>

                </div>

            </div>
        `;

        pageContent.querySelector(
            "#placeholder-title"
        ).textContent =
            careerData.pages[page] || "Page Unavailable";

        pageContent.querySelector(
            "#placeholder-message"
        ).textContent = message;

        pageContent.querySelector(
            "#retry-page"
        ).onclick = () => openPage(page);
    }

    // ==========================================
    // SAFE MODULE RENDERING
    // ==========================================

    function renderModule(page, module, fileName, ...args) {

        if (!module || typeof module.render !== "function") {

            showPlaceholder(
                page,
                `Unable to load ${fileName}.`
            );

            return;
        }

        module.render(pageContent, ...args);
    }

    // ==========================================
    // PAGE NAVIGATION
    // ==========================================

    function openPage(page) {

        try {

            if (!Object.hasOwn(careerData.pages, page)) {

                page = "dashboard";
            }

            pageTitle.textContent = careerData.pages[page];

            document.querySelectorAll(".nav-link")
                .forEach(button => {

                    const isActive =
                        button.dataset.page === page;

                    button.classList.toggle(
                        "active",
                        isActive
                    );

                    if (isActive) {

                        button.setAttribute(
                            "aria-current",
                            "page"
                        );

                    } else {

                        button.removeAttribute(
                            "aria-current"
                        );
                    }
                });

            switch (page) {

                // DASHBOARD

                case "dashboard":

                    pageContent.innerHTML = dashboardHTML;

                    displayDate();

                    updateDashboard();

                    break;

                // DAILY PLANNER

                case "planner":

                    renderModule(
                        page,
                        typeof dailyPlanner !== "undefined"
                            ? dailyPlanner : null,
                        "planner.js"
                    );

                    break;

                // IT SYLLABUS

                case "it":

                    renderModule(
                        page,
                        typeof syllabusTracker !== "undefined"
                            ? syllabusTracker : null,
                        "syllabus.js",
                        "it"
                    );

                    break;

                // BANKING SYLLABUS

                case "banking":

                    renderModule(
                        page,
                        typeof syllabusTracker !== "undefined"
                            ? syllabusTracker : null,
                        "syllabus.js",
                        "banking"
                    );

                    break;

                // LEARNING RESOURCES

                case "resources":

                    renderModule(
                        page,
                        typeof learningResources !== "undefined"
                            ? learningResources : null,
                        "resources.js"
                    );

                    break;

                // SKILL TRACKER

                case "skills":

                    renderModule(
                        page,
                        typeof skillTracker !== "undefined"
                            ? skillTracker : null,
                        "skills.js"
                    );

                    break;

                // PRACTICE ZONE

                case "practice":

                    renderModule(
                        page,
                        typeof practiceZone !== "undefined"
                            ? practiceZone : null,
                        "practice.js"
                    );

                    break;

                // MOCK TESTS

                case "tests":

                    renderModule(
                        page,
                        typeof mockTests !== "undefined"
                            ? mockTests : null,
                        "tests.js"
                    );

                    break;

                // MONTHLY ROADMAP

                case "roadmap":

                    renderModule(
                        page,
                        typeof monthlyRoadmap !== "undefined"
                            ? monthlyRoadmap : null,
                        "roadmap.js"
                    );

                    break;

                // REVISION TRACKER

                case "revision":

                    renderModule(
                        page,
                        typeof revisionTracker !== "undefined"
                            ? revisionTracker : null,
                        "revision.js"
                    );

                    break;

                // PROJECT TRACKER

                case "projects":

                    renderModule(
                        page,
                        typeof projectTracker !== "undefined"
                            ? projectTracker : null,
                        "projects.js"
                    );

                    break;

                // RESUME BUILDER

                case "resume":

                    renderModule(
                        page,
                        typeof resumeBuilder !== "undefined"
                            ? resumeBuilder : null,
                        "resume.js"
                    );

                    break;

                // INTERVIEW PREPARATION

                case "interview":

                    renderModule(
                        page,
                        typeof interviewPreparation !== "undefined"
                            ? interviewPreparation : null,
                        "interview.js"
                    );

                    break;

                // JOB TRACKER

                case "jobs":

                    renderModule(
                        page,
                        typeof jobTracker !== "undefined"
                            ? jobTracker : null,
                        "jobs.js"
                    );

                    break;

                // NOTES & JOURNAL

                case "notes":

                    renderModule(
                        page,
                        typeof studyNotes !== "undefined"
                            ? studyNotes : null,
                        "notes.js"
                    );

                    break;

                // STUDY CALENDAR

                case "calendar":

                    renderModule(
                        page,
                        typeof studyCalendar !== "undefined"
                            ? studyCalendar : null,
                        "calendar.js"
                    );

                    break;

                // REPORTS

                case "reports":

                    renderModule(
                        page,
                        typeof performanceReports !== "undefined"
                            ? performanceReports : null,
                        "reports.js"
                    );

                    break;

                // ACHIEVEMENTS

                case "achievements":

                    renderModule(
                        page,
                        typeof achievementTracker !== "undefined"
                            ? achievementTracker : null,
                        "achievements.js"
                    );

                    break;

                // SETTINGS

                case "settings":

                    renderModule(
                        page,
                        typeof appSettings !== "undefined"
                            ? appSettings : null,
                        "settings.js"
                    );

                    break;

                default:

                    showPlaceholder(
                        page,
                        "This page is currently unavailable."
                    );
            }

        } catch (error) {

            console.error(
                `CareerRise page error: ${page}`,
                error
            );

            showPlaceholder(
                page,
                "Unable to load this page. Try again or return to the Dashboard."
            );

        } finally {

            closeSidebar();

            window.scrollTo(0, 0);
        }
    }

    // ==========================================
    // NAVIGATION EVENTS
    // ==========================================

    document.addEventListener("click", function (event) {

        if (!(event.target instanceof Element)) return;

        const navButton =
            event.target.closest("[data-page]");

        const actionButton =
            event.target.closest("[data-open]");

        if (navButton) {

            openPage(navButton.dataset.page);

        } else if (actionButton) {

            openPage(actionButton.dataset.open);
        }

        if (
            sidebar?.classList.contains("open") &&
            !sidebar.contains(event.target) &&
            !menuToggle?.contains(event.target)
        ) {

            closeSidebar();
        }
    });

    // ==========================================
    // MOBILE MENU
    // ==========================================

    menuToggle?.addEventListener("click", function () {

        const isOpen =
            sidebar.classList.toggle("open");

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );
    });

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {

            closeSidebar();
        }
    });

    // ==========================================
    // THEME MANAGEMENT
    // ==========================================

    function updateThemeButton() {

        const darkMode =
            document.body.classList.contains("dark");

        if (!themeToggle) return;

        themeToggle.textContent =
            darkMode ? "☀️" : "🌙";

        themeToggle.setAttribute(
            "aria-label",
            darkMode
                ? "Switch to light mode"
                : "Switch to dark mode"
        );
    }

    function applyTheme(theme) {

        const darkMode = theme === "dark";

        document.body.classList.toggle(
            "dark",
            darkMode
        );

        updateThemeButton();

        saveValue(
            "careerrise-theme",
            darkMode ? "dark" : "light"
        );
    }

    const savedTheme =
        getSavedValue("careerrise-theme");

    applyTheme(
        savedTheme === "dark" ? "dark" : "light"
    );

    themeToggle?.addEventListener("click", function () {

        const isDark =
            document.body.classList.contains("dark");

        applyTheme(
            isDark ? "light" : "dark"
        );
    });

    // Synchronize theme button with Settings page

    const themeObserver = new MutationObserver(
        updateThemeButton
    );

    themeObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ["class"]
    });

    // ==========================================
    // INITIALIZE WEBSITE
    // ==========================================

    openPage("dashboard");

});