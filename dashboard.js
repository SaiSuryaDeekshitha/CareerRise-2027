const finalDashboard = (() => {

    function update() {
        const container = document.getElementById("final-dashboard");

        if (!container) return;

        const stats = performanceReports.getStats();
        const badges = achievementTracker.getStats();

        const cards = [
            ["💻", "Skill Progress",
                `${stats.skills.percentage ?? 0}%`, "skills"],

            ["🎯", "Mock Test Average",
                `${stats.tests.average ?? 0}%`, "tests"],

            ["📝", "Practice Sessions",
                stats.practice.sessions ?? 0, "practice"],

            ["🔄", "Revisions Due",
                stats.revision.dueToday ?? 0, "revision"],

            ["⚠️", "Overdue Revisions",
                stats.revision.overdue ?? 0, "revision"],

            ["🗺️", "Roadmap Progress",
                `${stats.roadmap.percentage ?? 0}%`, "roadmap"],

            ["🚀", "Portfolio Ready",
                stats.projects.completed ?? 0, "projects"],

            ["📄", "Resume Readiness",
                `${stats.resume.readiness ?? 0}%`, "resume"],

            ["🎤", "Mock Interviews",
                stats.interview.totalSessions ?? 0, "interview"],

            ["💼", "Applications Submitted",
                stats.jobs.applied ?? 0, "jobs"],

            ["📚", "Study Notes",
                stats.notes.total ?? 0, "notes"],

            ["🏆", "Achievements",
                `${badges.unlocked}/${badges.total}`, "achievements"]
        ];

        container.innerHTML = `
            <h2 class="section-title">Career Preparation Overview</h2>

            <div class="stats-grid">
                ${cards.map(([icon, label, value, page]) => `
                    <article class="stat-card dashboard-link-card">
                        <span class="stat-icon">${icon}</span>
                        <p>${label}</p>
                        <h2>${value}</h2>

                        <button class="secondary-button" data-open="${page}">
                            View Details →
                        </button>
                    </article>
                `).join("")}
            </div>

            <h2 class="section-title">Quick Actions</h2>

            <div class="final-card-grid">
                ${[
                    ["📅", "Plan Today's Study", "planner"],
                    ["📚", "Continue Learning", "resources"],
                    ["🧠", "Practice Questions", "practice"],
                    ["🔄", "Review Due Topics", "revision"],
                    ["📊", "View Performance", "reports"],
                    ["💾", "Backup My Progress", "settings"]
                ].map(([icon, label, page]) => `
                    <button class="panel quick-action-card"
                        data-open="${page}">
                        <span>${icon}</span>
                        <strong>${label}</strong>
                        <span>→</span>
                    </button>
                `).join("")}
            </div>
        `;
    }

    return { update };
})();