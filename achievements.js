const achievementTracker = (() => {

    function safe(callback) {
        try {
            return callback() || 0;
        } catch {
            return 0;
        }
    }

    function getBadges() {
        const stats = performanceReports.getStats();

        const streak = safe(() => dailyPlanner.getStreak());

        return [
            {
                icon: "🔥",
                title: "Consistent Learner",
                description: "Maintain a 3-day study streak.",
                current: streak,
                target: 3
            },
            {
                icon: "🏅",
                title: "Weekly Warrior",
                description: "Maintain a 7-day study streak.",
                current: streak,
                target: 7
            },
            {
                icon: "💻",
                title: "Skill Builder",
                description: "Start learning 5 skills.",
                current: stats.skills.started || 0,
                target: 5
            },
            {
                icon: "🎯",
                title: "Practice Starter",
                description: "Complete 5 practice sessions.",
                current: stats.practice.sessions || 0,
                target: 5
            },
            {
                icon: "🧠",
                title: "Problem Solver",
                description: "Answer 100 practice questions correctly.",
                current: stats.practice.correct || 0,
                target: 100
            },
            {
                icon: "📝",
                title: "Test Challenger",
                description: "Complete 10 mock tests.",
                current: stats.tests.totalTests || 0,
                target: 10
            },
            {
                icon: "🏆",
                title: "High Scorer",
                description: "Score at least 80% in a mock test.",
                current: stats.tests.best || 0,
                target: 80
            },
            {
                icon: "🔄",
                title: "Revision Champion",
                description: "Complete 20 revision sessions.",
                current: stats.revision.revisionsCompleted || 0,
                target: 20
            },
            {
                icon: "🚀",
                title: "Project Builder",
                description: "Complete one portfolio-ready project.",
                current: stats.projects.completed || 0,
                target: 1
            },
            {
                icon: "🐙",
                title: "GitHub Developer",
                description: "Complete two GitHub project milestones.",
                current: stats.projects.github || 0,
                target: 2
            },
            {
                icon: "📄",
                title: "Resume Ready",
                description: "Complete all resume review checklist items.",
                current: stats.resume.readiness || 0,
                target: 100
            },
            {
                icon: "🎤",
                title: "Interview Challenger",
                description: "Complete five mock interviews.",
                current: stats.interview.totalSessions || 0,
                target: 5
            },
            {
                icon: "💼",
                title: "Career Starter",
                description: "Submit your first job application.",
                current: stats.jobs.applied || 0,
                target: 1
            },
            {
                icon: "📨",
                title: "Opportunity Hunter",
                description: "Submit 25 job applications.",
                current: stats.jobs.applied || 0,
                target: 25
            },
            {
                icon: "📚",
                title: "Knowledge Collector",
                description: "Create 20 study notes.",
                current: stats.notes.total || 0,
                target: 20
            },
            {
                icon: "🌟",
                title: "Career Milestone",
                description: "Record your first job or internship offer.",
                current: stats.jobs.offers || 0,
                target: 1
            }
        ];
    }

    function getStats() {
        const badges = getBadges();

        const unlocked = badges.filter(
            badge => badge.current >= badge.target
        ).length;

        return {
            total: badges.length,
            unlocked,
            locked: badges.length - unlocked,
            percentage: Math.round(unlocked / badges.length * 100)
        };
    }

    function render(container) {
        const stats = getStats();

        container.innerHTML = `
            <div class="planner-heading">
                <div>
                    <h1>🏆 Achievements & Badges</h1>
                    <p>Celebrate every milestone in your career journey.</p>
                </div>
            </div>

            <div class="stats-grid">
                ${[
                    ["Total Badges", stats.total],
                    ["Unlocked", stats.unlocked],
                    ["Locked", stats.locked],
                    ["Achievement Progress", `${stats.percentage}%`]
                ].map(([label, value]) => `
                    <article class="stat-card">
                        <p>${label}</p>
                        <h2>${value}</h2>
                    </article>
                `).join("")}
            </div>

            <div class="final-card-grid">
                ${getBadges().map(badge => {
                    const unlocked = badge.current >= badge.target;
                    const percentage = Math.min(
                        100,
                        Math.round(badge.current / badge.target * 100)
                    );

                    return `
                        <article class="panel badge-card
                            ${unlocked ? "badge-unlocked" : "badge-locked"}">

                            <div class="badge-icon">${badge.icon}</div>

                            <span class="tag">
                                ${unlocked ? "Unlocked ✓" : "🔒 Locked"}
                            </span>

                            <h3>${badge.title}</h3>
                            <p>${badge.description}</p>

                            <strong>
                                ${Math.min(badge.current, badge.target)}
                                / ${badge.target}
                            </strong>

                            <div class="progress-track">
                                <div class="progress-fill"
                                    style="width:${percentage}%"></div>
                            </div>
                        </article>
                    `;
                }).join("")}
            </div>

            <div class="motivation-card">
                <h3>Every Small Step Matters</h3>
                <p>
                    Badges reflect your recorded progress.
                    Focus on genuine learning rather than collecting badges.
                </p>
            </div>
        `;
    }

    return { render, getStats };
})();