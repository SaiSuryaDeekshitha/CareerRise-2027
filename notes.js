const studyNotes = (() => {
    const KEY = "careerrise-notes-v1";

    function isValidNote(note) {

    return safeStorage.isObject(note) &&

        safeStorage.isText(note.id) &&

        safeStorage.isText(note.title) &&

        note.title.length <= 150 &&

        ["IT", "Banking", "Journal", "General"]
            .includes(note.category) &&

        typeof note.subject === "string" &&

        typeof note.tags === "string" &&

        safeStorage.isText(note.content) &&

        typeof note.favorite === "boolean" &&

        typeof note.createdAt === "string" &&

        Number.isFinite(Date.parse(note.createdAt)) &&

        typeof note.updatedAt === "string" &&

        Number.isFinite(Date.parse(note.updatedAt));
}

function load() {

    return safeStorage.loadArray(
        KEY,
        [],
        isValidNote
    );
}

    let notes = load();
    let editingId = null;

    const escape = value => String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");

    function save() {

    const saved = safeStorage.save(
        KEY,
        notes
    );

    if (!saved) {

        alert("Unable to save notes.");
    }

    return saved;
}

    function getStats() {
        return {
            total: notes.length,
            it: notes.filter(n => n.category === "IT").length,
            banking: notes.filter(n => n.category === "Banking").length,
            journal: notes.filter(n => n.category === "Journal").length,
            favorites: notes.filter(n => n.favorite).length
        };
    }

    function render(container) {
        const stats = getStats();
        const editing = notes.find(n => n.id === editingId);

        container.innerHTML = `
            <div class="planner-heading">
                <div>
                    <h1>📝 Notes & Study Journal</h1>
                    <p>Capture knowledge and reflect on your learning.</p>
                </div>
            </div>

            <div class="stats-grid">
                ${[
                    ["Total Notes", stats.total, "📝"],
                    ["IT Notes", stats.it, "💻"],
                    ["Banking Notes", stats.banking, "🏦"],
                    ["Favorites", stats.favorites, "⭐"]
                ].map(([label, value, icon]) => `
                    <article class="stat-card">
                        <span class="stat-icon">${icon}</span>
                        <p>${label}</p>
                        <h2>${value}</h2>
                    </article>
                `).join("")}
            </div>

            <div class="panel practice-form-panel">
                <h3>${editing ? "Edit Note" : "Create New Note"}</h3>

                <form id="notes-form">
                    <div class="practice-form-grid">

                        <label class="practice-label">
                            Title
                            <input id="note-title"
                                value="${escape(editing?.title)}"
                                required maxlength="150">
                        </label>

                        <label class="practice-label">
                            Category
                            <select id="note-category">
                                ${["IT", "Banking", "Journal", "General"]
                                    .map(c => `
                                        <option ${editing?.category === c ? "selected" : ""}>
                                            ${c}
                                        </option>
                                    `).join("")}
                            </select>
                        </label>

                        <label class="practice-label">
                            Subject
                            <input id="note-subject"
                                value="${escape(editing?.subject)}"
                                placeholder="Python, SQL, Aptitude...">
                        </label>

                        <label class="practice-label">
                            Tags
                            <input id="note-tags"
                                value="${escape(editing?.tags)}"
                                placeholder="Important, Revision, Interview">
                        </label>
                    </div>

                    <label class="practice-label">
                        Notes / Journal
                        <textarea id="note-content"
                            rows="12" required
                            placeholder="Write concepts, examples, mistakes and learning reflections..."
                        >${escape(editing?.content)}</textarea>
                    </label>

                    <div class="final-actions">
                        <button class="primary-button" type="submit">
                            ${editing ? "Update Note" : "Save Note"}
                        </button>

                        ${editing ? `
                            <button type="button"
                                class="secondary-button"
                                id="cancel-note">Cancel</button>
                        ` : ""}
                    </div>
                </form>
            </div>

            <h2 class="section-title">My Notes</h2>

            <div class="syllabus-filters">
                <input id="note-search"
                    type="search"
                    placeholder="Search notes...">

                <select id="note-filter">
                    <option value="all">All Notes</option>
                    <option>IT</option>
                    <option>Banking</option>
                    <option>Journal</option>
                    <option>General</option>
                    <option value="favorites">Favorites</option>
                </select>
            </div>

            <div id="notes-grid" class="final-card-grid"></div>
        `;

        function renderList() {
            const search = container.querySelector("#note-search")
                .value.toLowerCase();

            const filter = container.querySelector("#note-filter").value;

            const filtered = notes.filter(n => {
                const match = `${n.title} ${n.subject} ${n.tags} ${n.content}`
                    .toLowerCase().includes(search);

                return match && (
                    filter === "all" ||
                    n.category === filter ||
                    (filter === "favorites" && n.favorite)
                );
            }).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

            container.querySelector("#notes-grid").innerHTML =
                filtered.length ? filtered.map(n => `
                    <article class="panel final-card">
                        <div class="panel-heading">
                            <span class="tag">${escape(n.category)}</span>
                            <button class="secondary-button"
                                data-favorite="${escape(n.id)}"
                                ${n.favorite ? "⭐" : "☆"}
                            </button>
                        </div>

                        <h3>${escape(n.title)}</h3>
                        <p>${escape(n.subject)}</p>
                        <small>${escape(n.tags)}</small>

                        <details>
                            <summary>Read Full Note</summary>
                            <div class="saved-note-content">
                                ${escape(n.content)}
                            </div>
                        </details>

                        <small>
                            Updated: ${new Date(n.updatedAt).toLocaleDateString("en-IN")}
                        </small>

                        <div class="final-actions">
                            <button class="secondary-button"
                                data-edit-note="${escape(n.id)}">Edit</button>
                            <button class="danger-button"
                                data-delete-note="${escape(n.id)}">Delete</button>
                        </div>
                    </article>
                `).join("") : `
                    <div class="panel">No notes found.</div>
                `;

            container.querySelectorAll("[data-edit-note]").forEach(button => {
                button.onclick = () => {
                    editingId = button.dataset.editNote;
                    render(container);
                    container.querySelector("#notes-form")
                        .scrollIntoView({ behavior: "smooth" });
                };
            });

            container.querySelectorAll("[data-delete-note]").forEach(button => {
                button.onclick = () => {
                    if (!confirm("Delete this note?")) return;
                    notes = notes.filter(n => n.id !== button.dataset.deleteNote);
                    editingId = null;
                    save();
                    render(container);
                };
            });

            container.querySelectorAll("[data-favorite]").forEach(button => {
                button.onclick = () => {
                    const note = notes.find(n => n.id === button.dataset.favorite);
                    if (!note) return;

note.favorite = !note.favorite;
                    save();
                    render(container);
                };
            });
        }

        container.querySelector("#notes-form").onsubmit = event => {
            event.preventDefault();

            const value = id => container.querySelector(`#${id}`).value.trim();

            if (!value("note-title") || !value("note-content")) {
                alert("Enter a title and note content.");
                return;
            }

            const record = {
                title: value("note-title"),
                category: value("note-category"),
                subject: value("note-subject"),
                tags: value("note-tags"),
                content: value("note-content"),
                updatedAt: new Date().toISOString()
            };

            if (editing) {
                Object.assign(editing, record);
            } else {
                notes.push({
                    id: crypto.randomUUID(),
                    favorite: false,
                    createdAt: new Date().toISOString(),
                    ...record
                });
            }

            save();
            editingId = null;
            render(container);
        };

        container.querySelector("#cancel-note")?.addEventListener("click", () => {
            editingId = null;
            render(container);
        });

        container.querySelector("#note-search").oninput = renderList;
        container.querySelector("#note-filter").onchange = renderList;

        renderList();
    }

    return { render, getStats };
})();