const appDiagnostics = (() => {

    function run() {
        const checks = [
            ["Application Data", () => typeof careerData !== "undefined"],
            ["Daily Planner", () => typeof dailyPlanner.render === "function"],
            ["Syllabus Tracker", () => typeof syllabusTracker.render === "function"],
            ["Learning Resources", () => typeof learningResources.render === "function"],
            ["Skill Tracker", () => typeof skillTracker.render === "function"],
            ["Practice Zone", () => typeof practiceZone.render === "function"],
            ["Mock Tests", () => typeof mockTests.render === "function"],
            ["Monthly Roadmap", () => typeof monthlyRoadmap.render === "function"],
            ["Revision Tracker", () => typeof revisionTracker.render === "function"],
            ["Project Tracker", () => typeof projectTracker.render === "function"],
            ["Resume Builder", () => typeof resumeBuilder.render === "function"],
            ["Interview Preparation", () => typeof interviewPreparation.render === "function"],
            ["Job Tracker", () => typeof jobTracker.render === "function"],
            ["Study Notes", () => typeof studyNotes.render === "function"],
            ["Study Calendar", () => typeof studyCalendar.render === "function"],
            ["Reports", () => typeof performanceReports.render === "function"],
            ["Achievements", () => typeof achievementTracker.render === "function"],
            ["Settings", () => typeof appSettings.render === "function"],
            ["Dashboard Integration", () => typeof finalDashboard.update === "function"]
        ];

        const results = checks.map(([module, test]) => {
            try {
                return {
                    module,
                    status: test() ? "PASS" : "FAIL"
                };
            } catch {
                return { module, status: "FAIL" };
            }
        });

        const requiredPages = [
            "dashboard", "planner", "roadmap",
            "it", "banking", "resources",
            "skills", "practice", "tests",
            "revision", "projects", "resume",
            "interview", "jobs", "notes",
            "calendar", "reports", "achievements", "settings"
        ];

        requiredPages.forEach(page => {
            let exists = false;

            try {
                exists = Object.hasOwn(careerData.pages, page);
            } catch {}

            results.push({
                module: `Navigation: ${page}`,
                status: exists ? "PASS" : "FAIL"
            });
        });

        Object.keys(localStorage)
            .filter(key => key.startsWith("careerrise-"))
            .filter(key => key !== "careerrise-theme")
            .forEach(key => {
                try {
                    JSON.parse(localStorage.getItem(key));

                    results.push({
                        module: `Storage: ${key}`,
                        status: "PASS"
                    });
                } catch {
                    results.push({
                        module: `Storage: ${key}`,
                        status: "FAIL"
                    });
                }
            });

        console.table(results);

        const passed = results.filter(r => r.status === "PASS").length;

        console.log(`CareerRise Diagnostics: ${passed}/${results.length} passed`);

        return results;
    }

    return { run };
})();