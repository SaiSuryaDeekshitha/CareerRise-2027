const appSettings = (() => {

    const KEY = "careerrise-settings-v1";

    const defaults = {
        name: "Deekshi",
        targetRole: "Software Developer",
        targetDate: "2027-06-30",
        itHours: 5,
        bankingHours: 2
    };

    function loadSettings() {
        try {
            return {
                ...defaults,
                ...safeStorage.loadObject(KEY, {})
            };
        } catch {
            return { ...defaults };
        }
    }

    const escape = value => String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");

    function getAppKeys() {
        return Object.keys(localStorage).filter(
            key => key.startsWith("careerrise-")
        );
    }

    // ==========================================
    // VALID BACKUP STORAGE KEYS
    // ==========================================

    const arrayKeys = new Set([
        "resources",
        "skills",
        "practice",
        "tests",
        "revision",
        "projects",
        "jobs",
        "notes",
        "calendar"
    ].map(name => `careerrise-${name}-v1`));

    const objectKeys = new Set([
        "planner",
        "syllabus",
        "roadmap",
        "resume",
        "interview",
        "settings"
    ].map(name => `careerrise-${name}-v1`));
    objectKeys.add("careerrise-assessments-v2");

    const isObject = value =>
        value !== null &&
        typeof value === "object" &&
        !Array.isArray(value);

    // ==========================================
    // CREATE STORAGE SNAPSHOT
    // ==========================================

    function snapshot() {
        return Object.fromEntries(
            getAppKeys().map(key => [
                key,
                localStorage.getItem(key)
            ])
        );
    }

    // ==========================================
    // DOWNLOAD BACKUP
    // ==========================================

    function downloadBackup(
        data,
        prefix = "CareerRise-Backup"
    ) {
        const backup = {
            application: "CareerRise 2027",
            version: 1,
            exportedAt: new Date().toISOString(),
            data
        };

        const blob = new Blob(
            [JSON.stringify(backup, null, 2)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;

        link.download =
            `${prefix}-${new Date()
                .toISOString()
                .replace(/[:.]/g, "-")}.json`;

        document.body.appendChild(link);

        link.click();
        link.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);
    }

    function exportBackup() {
        try {
            downloadBackup(snapshot());
        } catch (error) {
            alert(
                "Backup download failed: " +
                error.message
            );
        }
    }

    // ==========================================
    // VALIDATE BACKUP
    // ==========================================

    function validateBackup(backup) {

        if (
            !isObject(backup) ||
            backup.application !== "CareerRise 2027" ||
            backup.version !== 1 ||
            !isObject(backup.data) || Object.keys(backup.data).length === 0
        ) {
            throw new Error(
                "Invalid CareerRise backup format."
            );
        }

        for (
            const [key, raw]
            of Object.entries(backup.data)
        ) {

            if (typeof raw !== "string") {
                throw new Error(
                    `Invalid value: ${key}`
                );
            }

            if (key === "careerrise-theme") {

                if (!["light", "dark"].includes(raw)) {
                    throw new Error("Invalid theme.");
                }

                continue;
            }

            if (
                !arrayKeys.has(key) &&
                !objectKeys.has(key)
            ) {
                throw new Error(
                    `Unknown backup key: ${key}`
                );
            }

            let value;

            try {
                value = JSON.parse(raw);
            } catch {
                throw new Error(
                    `Invalid JSON: ${key}`
                );
            }

            if (arrayKeys.has(key)) {

                if (
                    !Array.isArray(value) ||
                    !value.every(item =>
                        isObject(item) &&
                        Object.keys(item).length > 0
                    )
                ) {
                    throw new Error(
                        `Invalid records: ${key}`
                    );
                }

            } else if (!isObject(value)) {

                throw new Error(
                    `Expected an object: ${key}`
                );
            }
        }
    }

    // ==========================================
    // SAFE BACKUP RESTORE
    // ==========================================

    async function restoreBackup(file) {

        if (!file) return;
        if(dailyPlanner.hasTimer()){alert("Stop the study timer before restoring.");return;}
        if(safeStorage.loadObject("cr-cloud-meta-v2",{}).enabled){alert("Sign out before restoring a backup. Re-enable sync only after checking the restored progress.");return;}

        let backup;
        let previous;

        try {

            backup = JSON.parse(await file.text());

            validateBackup(backup);

            previous = snapshot();

        } catch (error) {

            alert(
                "Restore rejected. No data changed. " +
                error.message
            );

            return;
        }

        const confirmed = confirm(
            "Restore this complete snapshot?\n\n" +
            "All current CareerRise data will be replaced, " +
            "including modules absent from the backup.\n\n" +
            "A safety backup will be downloaded first."
        );

        if (!confirmed) return;

        try {

            downloadBackup(
                previous,
                "CareerRise-Before-Restore"
            );

        } catch (error) {

            alert(
                "Safety backup failed. Restore cancelled."
            );

            return;
        }

        if (!confirm(
            "Check that the safety backup downloaded " +
            "successfully.\n\n" +
            "Continue only after saving it."
        )) {
            return;
        }

        try {

            // Remove existing CareerRise data

            getAppKeys().forEach(key => {
                localStorage.removeItem(key);
            });

            // Restore validated backup

            Object.entries(backup.data).forEach(
                ([key, value]) => {
                    localStorage.setItem(key, value);
                }
            );

        } catch (error) {

            // Attempt recovery of previous data

            try {

                getAppKeys().forEach(key => {
                    localStorage.removeItem(key);
                });

                Object.entries(previous).forEach(
                    ([key, value]) => {
                        localStorage.setItem(key, value);
                    }
                );

                alert(
                    "Restore failed. Previous data recovered."
                );

            } catch {

                alert(
                    "Restore and automatic recovery failed. " +
                    "Keep your safety backup and recover it " +
                    "when storage is available."
                );
            }

            return;
        }

        alert("Backup restored successfully.");

        location.reload();
    }

    // ==========================================
    // RESET APPLICATION DATA
    // ==========================================

    function resetData() {
        if(dailyPlanner.hasTimer()){alert("Stop the study timer before resetting.");return;}
        if(safeStorage.loadObject("cr-cloud-meta-v2",{}).uid){alert("This browser is bound to a cloud account. Use a fresh browser profile for a clean local copy to avoid deleting synced progress.");return;}

        if (!confirm(
            "This will permanently remove all " +
            "CareerRise saved progress. Continue?"
        )) {
            return;
        }

        const confirmation = prompt(
            'Type RESET to confirm. Download a backup first.'
        );

        if (confirmation !== "RESET") return;

        getAppKeys().forEach(key => {
            localStorage.removeItem(key);
        });

        location.reload();
    }

    // ==========================================
    // SETTINGS PAGE
    // ==========================================

    function render(container) {

        const settings = loadSettings();

        const storageSize = getAppKeys().reduce(
            (total, key) => {

                return total + new Blob([
                    localStorage.getItem(key)
                ]).size;

            }, 0
        );

        container.innerHTML = `

            <div class="planner-heading">
                <div>
                    <h1>⚙️ Settings</h1>
                    <p>
                        Manage preferences and protect
                        your study data.
                    </p>
                </div>
            </div>

            <article class="panel practice-form-panel">

                <h3>👤 Profile & Study Preferences</h3>

                <form id="settings-form">

                    <div class="practice-form-grid">

                        <label class="practice-label">
                            Name

                            <input
                                id="settings-name"
                                value="${escape(settings.name)}"
                                required
                            >
                        </label>

                        <label class="practice-label">
                            Target Job Role

                            <input
                                id="settings-role"
                                value="${escape(settings.targetRole)}"
                                required
                            >
                        </label>

                        <label class="practice-label">
                            Target Date

                            <input
                                id="settings-date"
                                type="date"
                                value="${escape(settings.targetDate)}"
                                required
                            >
                        </label>

                        <label class="practice-label">
                            IT Study Hours

                            <input
                                id="settings-it"
                                type="number"
                                min="0"
                                max="16"
                                step="0.5"
                                value="${escape(settings.itHours)}"
                                required
                            >
                        </label>

                        <label class="practice-label">
                            Banking Study Hours

                            <input
                                id="settings-banking"
                                type="number"
                                min="0"
                                max="16"
                                step="0.5"
                                value="${escape(settings.bankingHours)}"
                                required
                            >
                        </label>

                    </div>

                    <p class="final-muted">
                        Study preferences are saved here.
                        Targets apply to the dashboard and planner; existing task durations are not rewritten. Sundays remain a two-hour review day.
                    </p>

                    <button
                        type="submit"
                        class="primary-button"
                    >
                        Save Preferences
                    </button>

                </form>

            </article>

            <article class="panel final-card final-spacing">

                <h3>🎨 Appearance</h3>

                <div class="final-actions">

                    <button
                        id="settings-light"
                        class="secondary-button"
                    >
                        ☀️ Light Mode
                    </button>

                    <button
                        id="settings-dark"
                        class="secondary-button"
                    >
                        🌙 Dark Mode
                    </button>

                </div>

            </article>

            <article class="panel final-card final-spacing">

                <h3>💾 Data Backup & Restore</h3>

                <p>
                    Saved modules: ${getAppKeys().length}
                </p>

                <p>
                    Storage used:
                    ${(storageSize / 1024).toFixed(2)} KB
                </p>

                <p>
                    Download a backup regularly.
                    Keep your backup file private because
                    it may contain resume and application
                    details.
                </p>

                <div class="final-actions">

                    <button
                        id="export-backup"
                        class="primary-button"
                    >
                        Download Complete Backup
                    </button>

                    <button
                        id="import-backup"
                        class="secondary-button"
                    >
                        Restore Backup
                    </button>

                </div>

                <input
                    type="file"
                    id="backup-file"
                    accept=".json,application/json"
                    hidden
                >

            </article>

            <article class="panel final-card final-spacing">

                <h3>ℹ️ About CareerRise 2027</h3>

                <p>Version: 2.0</p>

                <p>
                    Technology: HTML, CSS, JavaScript
                </p>

                <p>Storage: Browser LocalStorage</p>

                <p>
                    Purpose: Personal career and study
                    preparation.
                </p>

            </article>

            <article class="
                panel
                final-card
                final-spacing
                settings-danger
            ">

                <h3>⚠️ Reset Application Data</h3>

                <p>
                    Remove all saved CareerRise progress,
                    notes, projects, resume and applications.
                </p>

                <button
                    id="reset-careerrise"
                    class="danger-button"
                >
                    Reset All Data
                </button>

            </article>

        `;

        // ======================================
        // SAVE PREFERENCES
        // ======================================

        if(typeof cloudSync!=="undefined")cloudSync.mount(container);
        container.querySelector(
            "#settings-form"
        ).onsubmit = event => {

            event.preventDefault();

            const value = id =>
                container.querySelector(`#${id}`).value;

            const itHours =
                Number(value("settings-it"));

            const bankingHours =
                Number(value("settings-banking"));

            if (
                itHours < 0 ||
                bankingHours < 0 ||
                itHours + bankingHours > 16
            ) {

                alert(
                    "Enter a reasonable total study duration."
                );

                return;
            }

            localStorage.setItem(
                KEY,
                JSON.stringify({

                    name: value("settings-name").trim(),

                    targetRole:
                        value("settings-role").trim(),

                    targetDate:
                        value("settings-date"),

                    itHours,

                    bankingHours

                })
            );

            alert("Preferences saved successfully.");
        };

        // ======================================
        // THEME SETTINGS
        // ======================================

        function setTheme(theme) {

            localStorage.setItem(
                "careerrise-theme",
                theme
            );

            document.body.classList.toggle("dark", theme === "dark");
            const button = document.getElementById("theme-toggle");
            if (button) { button.textContent = theme === "dark" ? "☀️" : "🌙"; button.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode"); }
        }

        container.querySelector(
            "#settings-light"
        ).onclick = () => setTheme("light");

        container.querySelector(
            "#settings-dark"
        ).onclick = () => setTheme("dark");

        // ======================================
        // BACKUP EVENTS
        // ======================================

        container.querySelector(
            "#export-backup"
        ).onclick = exportBackup;

        container.querySelector(
            "#import-backup"
        ).onclick = () => {

            container.querySelector(
                "#backup-file"
            ).click();
        };

        container.querySelector(
            "#backup-file"
        ).onchange = event => {

            const file = event.target.files[0];

            event.target.value = "";

            restoreBackup(file);
        };

        // ======================================
        // RESET EVENT
        // ======================================

        container.querySelector(
            "#reset-careerrise"
        ).onclick = resetData;
    }

    return {
        render,
        loadSettings,
        exportBackup, validateBackup, snapshot
    };

})();