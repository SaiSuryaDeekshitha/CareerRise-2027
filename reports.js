const performanceReports = (() => {

    function safeStats(callback) {
        try {
            return callback() || {};
        } catch (error) {
            console.warn("Report statistics unavailable:", error);
            return {};
        }
    }

    function getStats() {
        return {
            planner: safeStats(() => dailyPlanner.getStats()),
            syllabus: safeStats(() => syllabusTracker.getStats("all")),
            skills: safeStats(() => skillTracker.getStats()),
            practice: safeStats(() => practiceZone.getStats()),
            tests: safeStats(() => mockTests.getStats()),
            roadmap: safeStats(() => monthlyRoadmap.getStats()),
            revision: safeStats(() => revisionTracker.getStats()),
            projects: safeStats(() => projectTracker.getStats()),
            resume: safeStats(() => resumeBuilder.getStats()),
            interview: safeStats(() => interviewPreparation.getStats()),
            jobs: safeStats(() => jobTracker.getStats()),
            notes: safeStats(() => studyNotes.getStats()),
            resources: safeStats(() => learningResources.getStats())
        };
    }

    function display(value, suffix = "") {
        return typeof value === "number" &&
            Number.isFinite(value)
            ? `${value}${suffix}`
            : "—";
    }

    function formatDuration(seconds) {
        if (!Number.isFinite(seconds) || seconds < 0) {
            return "—";
        }

        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const remaining = Math.floor(seconds % 60);

        return `${hours}h ${minutes}m ${remaining}s`;
    }

    function progressRow(label, value) {

        const available =
            typeof value === "number" &&
            Number.isFinite(value);

        const width = available
            ? Math.max(0, Math.min(100, value))
            : 0;

        return `
            <div class="report-progress-row">

                <div class="panel-heading">
                    <span>${label}</span>

                    <strong>
                        ${available ? `${value}%` : "Unavailable"}
                    </strong>
                </div>

                <div class="progress-track">
                    <div class="progress-fill"
                        style="width:${width}%">
                    </div>
                </div>

            </div>
        `;
    }

    function render(container) {

        const stats = getStats();

        container.innerHTML = `

            <div class="planner-heading">

                <div>
                    <h1>📊 Performance Reports</h1>

                    <p>
                        Understand your progress across all
                        preparation modules.
                    </p>
                </div>

                <button id="download-report"
                    class="primary-button">
                    Download Report
                </button>

            </div>

            <div class="stats-grid">

                ${[
                    [
                        "Today's Study Time",
                        formatDuration(stats.planner.studySeconds),
                        "⏱️"
                    ],
                    [
                        "Practice Sessions",
                        display(stats.practice.sessions),
                        "📝"
                    ],
                    [
                        "Mock Tests",
                        display(stats.tests.totalTests),
                        "🎯"
                    ],
                    [
                        "Revisions Completed",
                        display(stats.revision.revisionsCompleted),
                        "🔄"
                    ],
                    [
                        "Applications Submitted",
                        display(stats.jobs.applied),
                        "💼"
                    ]

                ].map(([label, value, icon]) => `

                    <article class="stat-card">
                        <span class="stat-icon">${icon}</span>
                        <p>${label}</p>
                        <h2>${value}</h2>
                    </article>

                `).join("")}

            </div>

            <h2 class="section-title">
                Learning Performance
            </h2>

            <div class="final-card-grid">

                <article class="panel final-card">

                    <h3>📚 Syllabus Mastery</h3>

                    ${progressRow(
                        "Overall Mastery (70% IT / 30% Banking)",
                        stats.syllabus.percentage
                    )}

                    ${progressRow(
                        "IT Mastery",
                        stats.syllabus.it?.percentage
                    )}

                    ${progressRow(
                        "Banking Mastery",
                        stats.syllabus.banking?.percentage
                    )}

                    <p>
                        Total Subjects:
                        ${display(stats.syllabus.subjects)}
                    </p>

                    <p>
                        Topics Mastered:
                        ${display(stats.syllabus.mastered)} /
                        ${display(stats.syllabus.total)}
                    </p>

                </article>

                <article class="panel final-card">

                    <h3>⏱️ Daily Study Summary</h3>

                    <p>
                        Actual Study Time:
                        ${formatDuration(stats.planner.studySeconds)}
                    </p>

                    <p>
                        Target Minutes:
                        ${display(stats.planner.targetMinutes)}
                    </p>

                    <p>
                        Tasks Completed:
                        ${display(stats.planner.completed)} /
                        ${display(stats.planner.total)}
                    </p>

                    ${progressRow(
                        "Daily Completion",
                        stats.planner.progress
                    )}

                </article>

                <article class="panel final-card">

                    <h3>📺 Learning Resources</h3>

                    <p>
                        Total Courses:
                        ${display(stats.resources.total)}
                    </p>

                    <p>
                        Completed Courses:
                        ${display(stats.resources.completed)}
                    </p>

                    <p>
                        Active Courses:
                        ${display(stats.resources.active)}
                    </p>

                </article>

                <article class="panel final-card">

                    <h3>💻 Skill Development</h3>

                    ${progressRow(
                        "Skill Progress",
                        stats.skills.percentage
                    )}

                    ${progressRow(
                        "Monthly Roadmap",
                        stats.roadmap.percentage
                    )}

                    ${progressRow(
                        "Practice Accuracy",
                        stats.practice.accuracy
                    )}

                    ${progressRow(
                        "Average Mock Test Score",
                        stats.tests.average
                    )}

                </article>

                <article class="panel final-card">

                    <h3>💼 Career Readiness</h3>

                    ${progressRow(
                        "Portfolio Progress",
                        stats.projects.average
                    )}

                    ${progressRow(
                        "Resume Completion",
                        stats.resume.profileCompletion
                    )}

                    ${progressRow(
                        "Resume Checklist",
                        stats.resume.readiness
                    )}

                    ${progressRow(
                        "Interview Preparation",
                        stats.interview.percentage
                    )}

                </article>

                <article class="panel final-card">

                    <h3>📝 Practice Summary</h3>

                    <p>
                        Correct Answers:
                        ${display(stats.practice.correct)}
                    </p>

                    <p>
                        Incorrect Answers:
                        ${display(stats.practice.incorrect)}
                    </p>

                    <p>
                        Skipped Questions:
                        ${display(stats.practice.skipped)}
                    </p>

                    <p>
                        Practice Minutes:
                        ${display(stats.practice.minutes)}
                    </p>

                </article>

                <article class="panel final-card">

                    <h3>🎯 Assessment Summary</h3>

                    <p>
                        Total Tests:
                        ${display(stats.tests.totalTests)}
                    </p>

                    <p>
                        Average Score:
                        ${display(stats.tests.average, "%")}
                    </p>

                    <p>
                        Best Score:
                        ${display(stats.tests.best, "%")}
                    </p>

                    <p>
                        Accuracy:
                        ${display(stats.tests.accuracy, "%")}
                    </p>

                </article>

                <article class="panel final-card">

                    <h3>🔄 Revision Summary</h3>

                    <p>
                        Total Topics:
                        ${display(stats.revision.total)}
                    </p>

                    <p>
                        Due Today:
                        ${display(stats.revision.dueToday)}
                    </p>

                    <p>
                        Overdue:
                        ${display(stats.revision.overdue)}
                    </p>

                    <p>
                        Completed Topics:
                        ${display(stats.revision.completed)}
                    </p>

                </article>

                <article class="panel final-card">

                    <h3>🚀 Portfolio Summary</h3>

                    <p>
                        Total Projects:
                        ${display(stats.projects.total)}
                    </p>

                    <p>
                        Portfolio Ready:
                        ${display(stats.projects.completed)}
                    </p>

                    <p>
                        GitHub Projects:
                        ${display(stats.projects.github)}
                    </p>

                    <p>
                        Overdue Projects:
                        ${display(stats.projects.overdue)}
                    </p>

                </article>

                <article class="panel final-card">

                    <h3>🎤 Interview Summary</h3>

                    <p>
                        Prepared Answers:
                        ${display(stats.interview.prepared)}
                    </p>

                    <p>
                        High Confidence:
                        ${display(stats.interview.confident)}
                    </p>

                    <p>
                        Mock Interviews:
                        ${display(stats.interview.totalSessions)}
                    </p>

                    <p>
                        Average Score:
                        ${display(stats.interview.average, "/10")}
                    </p>

                </article>

                <article class="panel final-card">

                    <h3>💼 Application Summary</h3>

                    <p>
                        Total Opportunities:
                        ${display(stats.jobs.total)}
                    </p>

                    <p>
                        Submitted:
                        ${display(stats.jobs.applied)}
                    </p>

                    <p>
                        Offers / Accepted:
                        ${display(stats.jobs.offers)}
                    </p>

                    <p>
                        Rejected:
                        ${display(stats.jobs.rejected)}
                    </p>

                </article>

            </div>

            <div class="motivation-card">

                <h3>📈 Focus on Improvement</h3>

                <p>
                    Review your performance every Sunday.
                    Identify weak areas and plan the next week
                    accordingly.
                </p>

            </div>
        `;

        container.querySelector("#download-report").onclick = () => {

            const report = {
                application: "CareerRise 2027",
                generatedAt: new Date().toISOString(),
                ...getStats()
            };

            const blob = new Blob(
                [JSON.stringify(report, null, 2)],
                { type: "application/json" }
            );

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = "CareerRise-Performance-Report.json";

            link.click();

            setTimeout(() => URL.revokeObjectURL(url), 1000);
        };
    }

    return {
        render,
        getStats
    };

})();