const interviewPreparation = (() => {

    const STORAGE_KEY = "careerrise-interview-v1";

    const questionBank = {

        "Python": [
            "What are the main features of Python?",
            "What is the difference between a list and a tuple?",
            "Explain mutable and immutable objects.",
            "What is the difference between == and is?",
            "Explain Python dictionaries and sets.",
            "What are *args and **kwargs?",
            "Explain exception handling in Python.",
            "What are lambda functions?",
            "Explain list comprehension.",
            "What are generators and iterators?"
        ],

        "OOP": [
            "What is Object Oriented Programming?",
            "Explain classes and objects.",
            "What is encapsulation?",
            "What is inheritance?",
            "Explain polymorphism.",
            "What is abstraction?",
            "What is the purpose of __init__?",
            "Explain instance and class variables."
        ],

        "SQL": [
            "What is SQL?",
            "Explain primary and foreign keys.",
            "What is the difference between WHERE and HAVING?",
            "Explain different types of SQL joins.",
            "What is GROUP BY?",
            "Explain subqueries.",
            "What is the difference between DELETE, DROP and TRUNCATE?",
            "What are database indexes?",
            "Explain aggregate functions.",
            "What are SQL constraints?"
        ],

        "DSA": [
            "What is a data structure?",
            "Explain time and space complexity.",
            "What is Big O notation?",
            "Explain linear search and binary search.",
            "What is the difference between stack and queue?",
            "Explain linked lists.",
            "What is recursion?",
            "Explain hashing.",
            "Explain sorting algorithms.",
            "What is a binary search tree?"
        ],

        "HTML": [
            "What is HTML?",
            "What are semantic HTML elements?",
            "Explain block and inline elements.",
            "What is the purpose of HTML forms?",
            "What is the difference between id and class?"
        ],

        "CSS": [
            "Explain the CSS box model.",
            "What is CSS specificity?",
            "Explain Flexbox and Grid.",
            "What are media queries?",
            "Explain relative, absolute and fixed positioning."
        ],

        "JavaScript": [
            "What is JavaScript?",
            "Explain var, let and const.",
            "What is the DOM?",
            "Explain event bubbling.",
            "What are closures?",
            "Explain promises.",
            "What is async and await?",
            "Explain localStorage and sessionStorage.",
            "What is the difference between == and ===?",
            "Explain map, filter and reduce."
        ],

        "React": [
            "What is React?",
            "What are components?",
            "Explain props and state.",
            "What is the virtual DOM?",
            "Explain useState.",
            "Explain useEffect.",
            "What is conditional rendering?",
            "Why are keys important in React lists?"
        ],

        "Flask": [
            "What is Flask?",
            "Explain Flask routing.",
            "What are GET and POST requests?",
            "What is Jinja templating?",
            "How do you connect Flask to a database?",
            "Explain sessions in Flask.",
            "How do you handle errors in Flask?",
            "What is a REST API?"
        ],

        "DBMS": [
            "What is a DBMS?",
            "What is normalization?",
            "Explain ACID properties.",
            "What is a database transaction?",
            "What is the difference between DBMS and RDBMS?",
            "Explain database relationships."
        ],

        "Operating Systems": [
            "What is an operating system?",
            "Explain process and thread.",
            "What is deadlock?",
            "What is virtual memory?",
            "Explain CPU scheduling.",
            "What is paging?"
        ],

        "Computer Networks": [
            "What is a computer network?",
            "Explain TCP and UDP.",
            "What is an IP address?",
            "What is DNS?",
            "Explain HTTP and HTTPS.",
            "Explain the OSI model."
        ],

        "Git & GitHub": [
            "What is Git?",
            "What is the difference between Git and GitHub?",
            "Explain git add, commit and push.",
            "What is a Git branch?",
            "What is a merge conflict?"
        ],

        "Project Interview": [
            "Explain your project in two minutes.",
            "What problem does your project solve?",
            "Why did you choose these technologies?",
            "Explain your project architecture.",
            "What features did you personally implement?",
            "What challenges did you face?",
            "How did you test your application?",
            "How do you handle invalid user inputs?",
            "What would you improve in your project?",
            "Demonstrate your understanding of the project code."
        ],

        "HR Interview": [
            "Tell me about yourself.",
            "Why should we hire you?",
            "What are your strengths?",
            "What is your weakness?",
            "Why do you want this role?",
            "Why do you want to join our company?",
            "Where do you see yourself in five years?",
            "Tell me about a challenge you faced.",
            "How do you handle pressure?",
            "Describe a situation where you worked in a team.",
            "How do you learn new technologies?",
            "Are you willing to relocate?",
            "What are your salary expectations?",
            "Do you have any questions for us?"
        ],

        "Banking Interview": [
            "Why do you want to work in banking?",
            "What are the main functions of a bank?",
            "What is the role of RBI?",
            "Explain the difference between savings and current accounts.",
            "What is KYC?",
            "What is digital banking?",
            "How would you handle a difficult customer?",
            "How can technology improve banking services?"
        ]

    };

    const defaultData = {

        answers: {},

        profile: {

            introduction: "",
            projectExplanation: "",
            strengths: "",
            weakness: "",
            situation: "",
            task: "",
            action: "",
            result: ""

        },

        sessions: []

    };

    let data = loadData();

    let selectedSubject = "all";
    let selectedConfidence = "all";
    let searchText = "";

    // LOCAL STORAGE

    function loadData() {

        try {

            const saved = JSON.parse(
                localStorage.getItem(STORAGE_KEY)
            );

            return {

                answers: saved?.answers || {},

                profile: {

                    ...defaultData.profile,
                    ...(saved?.profile || {})

                },

                sessions: Array.isArray(saved?.sessions)

                    ? saved.sessions

                    : []

            };

        } catch (error) {

            return JSON.parse(
                JSON.stringify(defaultData)
            );

        }

    }

    function saveData() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(data)
            );

            return true;

        } catch (error) {

            alert("Unable to save interview preparation.");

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

        return new Date(
            date + "T00:00:00Z"
        ).toLocaleDateString("en-IN", {

            timeZone: "UTC",
            day: "numeric",
            month: "short",
            year: "numeric"

        });

    }

    // QUESTION LIST

    const questions = Object.entries(questionBank)

        .flatMap(([subject, items]) =>

            items.map((question, index) => ({

                id: `${subject}-${index}`,

                subject,

                question

            }))

        );

    function getAnswer(id) {

        return data.answers[id] || {

            answer: "",

            confidence: "Not Practiced"

        };

    }

    // STATISTICS

    function getStats() {

        const prepared = questions.filter(question => {

            return getAnswer(question.id)
                .answer.trim().length > 0;

        }).length;

        const confident = questions.filter(question => {

            return getAnswer(question.id)
                .confidence === "High";

        }).length;

        const weak = questions.filter(question => {

            return getAnswer(question.id)
                .confidence === "Low";

        }).length;

        const average = data.sessions.length

            ? Math.round(

                data.sessions.reduce(

                    (sum, session) => sum + session.score,

                    0

                ) / data.sessions.length * 10

            ) / 10

            : 0;

        return {

            total: questions.length,

            prepared,

            confident,

            weak,

            percentage: Math.round(

                prepared / questions.length * 100

            ),

            confidencePercentage: Math.round(

                confident / questions.length * 100

            ),

            totalSessions: data.sessions.length,

            average

        };

    }

    function updateStats(container) {

        const stats = getStats();

        const values = {

            "interview-total": stats.total,

            "interview-prepared": stats.prepared,

            "interview-confident": stats.confident,

            "interview-sessions": stats.totalSessions,

            "interview-weak": stats.weak,

            "interview-progress": `${stats.percentage}%`,

            "interview-average": data.sessions.length

                ? `${stats.average}/10`

                : "—"

        };

        Object.entries(values).forEach(([id, value]) => {

            const element = container.querySelector(`#${id}`);

            if (element) {

                element.textContent = value;

            }

        });

        container.querySelector("#interview-progress-bar")

            .style.width = `${stats.percentage}%`;

    }

    // PERSONAL PREPARATION

    function profileField(label, key, placeholder, rows = 4) {

        return `

            <label class="practice-label">

                ${label}

                <textarea

                    data-interview-profile="${key}"

                    rows="${rows}"

                    maxlength="10000"

                    placeholder="${escapeHTML(placeholder)}"

                >${escapeHTML(data.profile[key])}</textarea>

            </label>

        `;

    }

    function renderProfile() {

        return `

            <article class="panel interview-profile">

                <h3>👤 Self Introduction</h3>

                <p>

                    Prepare a clear 60–90 second introduction.

                    Include education, relevant skills, projects

                    and your career objective.

                </p>

                ${profileField(

                    "My Self Introduction",

                    "introduction",

                    "Hello, my name is...",

                    7

                )}

            </article>

            <article class="panel interview-profile">

                <h3>🚀 Project Explanation</h3>

                <p>

                    Explain the problem, technologies,

                    your contribution, features and challenges.

                </p>

                ${profileField(

                    "My Project Explanation",

                    "projectExplanation",

                    "Project name, objective, technology stack, features and challenges...",

                    8

                )}

            </article>

            <article class="panel interview-profile">

                <h3>💪 Strengths & Weaknesses</h3>

                ${profileField(

                    "My Strengths",

                    "strengths",

                    "Mention genuine strengths with examples."

                )}

                ${profileField(

                    "My Weakness",

                    "weakness",

                    "Mention a genuine weakness and how you are improving."

                )}

            </article>

            <article class="panel interview-profile">

                <h3>⭐ STAR Method Preparation</h3>

                <p>

                    Use a real experience to answer

                    behavioral interview questions.

                </p>

                ${profileField(

                    "S — Situation",

                    "situation",

                    "Describe the situation."

                )}

                ${profileField(

                    "T — Task",

                    "task",

                    "What was your responsibility?"

                )}

                ${profileField(

                    "A — Action",

                    "action",

                    "What actions did you take?"

                )}

                ${profileField(

                    "R — Result",

                    "result",

                    "What was the actual outcome?"

                )}

            </article>

        `;

    }

    // QUESTION CARD

    function renderQuestion(question) {

        const saved = getAnswer(question.id);

        return `

            <article class="panel interview-question"

                data-question-card="${escapeHTML(question.id)}">

                <div class="panel-heading">

                    <span class="tag">

                        ${escapeHTML(question.subject)}

                    </span>

                    <span class="interview-confidence-tag

                        ${saved.confidence === "High"

                            ? "confidence-high"

                            : saved.confidence === "Low"

                                ? "confidence-low"

                                : saved.confidence === "Medium"

                                    ? "confidence-medium"

                                    : ""}

                    ">

                        ${escapeHTML(saved.confidence)}

                    </span>

                </div>

                <h3>

                    ${escapeHTML(question.question)}

                </h3>

                <details class="interview-answer-details">

                    <summary>Prepare / Review Answer</summary>

                    <label class="practice-label">

                        My Answer

                        <textarea

                            class="interview-answer"

                            rows="6"

                            maxlength="15000"

                            placeholder="Write your answer in your own words..."

                        >${escapeHTML(saved.answer)}</textarea>

                    </label>

                    <label class="practice-label">

                        Confidence Level

                        <select class="interview-confidence">

                            ${[

                                "Not Practiced",

                                "Low",

                                "Medium",

                                "High"

                            ].map(level => `

                                <option

                                    ${saved.confidence === level

                                        ? "selected" : ""}

                                >

                                    ${level}

                                </option>

                            `).join("")}

                        </select>

                    </label>

                    <div class="interview-actions">

                        <button

                            class="primary-button"

                            data-save-answer="${escapeHTML(question.id)}"

                        >

                            Save Answer

                        </button>

                        <button

                            class="secondary-button"

                            data-question-prompt="${escapeHTML(question.id)}"

                        >

                            ✨ Practice with ChatGPT

                        </button>

                    </div>

                </details>

            </article>

        `;

    }

    // FILTER QUESTIONS

    function renderQuestions(container) {

        const filtered = questions.filter(question => {

            const saved = getAnswer(question.id);

            return (

                selectedSubject === "all" ||

                question.subject === selectedSubject

            ) && (

                selectedConfidence === "all" ||

                saved.confidence === selectedConfidence

            ) && (

                `${question.subject} ${question.question}`

                    .toLowerCase()

                    .includes(searchText)

            );

        });

        container.querySelector("#interview-question-count")

            .textContent = `${filtered.length} questions`;

        container.querySelector("#interview-question-grid")

            .innerHTML = filtered.length

                ? filtered.map(renderQuestion).join("")

                : `

                    <div class="panel empty-message">

                        <p>No matching interview questions.</p>

                    </div>

                `;

        bindQuestionEvents(container);

    }

    // COPY TEXT

    async function copyText(text) {

        try {

            await navigator.clipboard.writeText(text);

            alert("Prompt copied successfully!");

        } catch (error) {

            window.prompt("Copy this prompt:", text);

        }

    }

    // INDIVIDUAL QUESTION PRACTICE

    function practiceQuestion(id) {

        const question = questions.find(

            item => item.id === id

        );

        if (!question) return;

        const prompt = `Act as an interview preparation tutor.

Subject: ${question.subject}

Interview Question:
${question.question}

My Prepared Answer:
${getAnswer(id).answer || "Not prepared yet"}

Instructions:

1. Ask me to answer independently first.
2. Evaluate my answer for technical accuracy.
3. Explain missing concepts in simple Telugu.
4. Provide a clear professional English answer.
5. Include a practical example wherever applicable.
6. Ask one relevant follow-up question.
7. Assess my confidence as Low, Medium or High.
8. Do not invent my experience or achievements.`;

        copyText(prompt);

    }

    // SAVE INDIVIDUAL ANSWER

    function saveAnswer(id, card, container) {

        const answer = card.querySelector(

            ".interview-answer"

        ).value.trim();

        const confidence = card.querySelector(

            ".interview-confidence"

        ).value;

        if (

            confidence === "High" &&

            !answer

        ) {

            alert("Prepare your answer before marking High confidence.");

            return;

        }

        const previous = data.answers[id];

        data.answers[id] = {

            answer,

            confidence,

            updatedAt: new Date().toISOString()

        };

        if (!saveData()) {

            if (previous) {

                data.answers[id] = previous;

            } else {

                delete data.answers[id];

            }

            return;

        }

        updateStats(container);

        const question = questions.find(

            item => item.id === id

        );

        if (

            selectedConfidence !== "all" &&

            confidence !== selectedConfidence

        ) {

            renderQuestions(container);

            return;

        }

        card.outerHTML = renderQuestion(question);

        const updatedCard = [...container.querySelectorAll(

            "[data-question-card]"

        )].find(item => item.dataset.questionCard === id);

        if (updatedCard) {

            updatedCard.querySelector("details").open = true;

        }

        bindQuestionEvents(container);

    }

    // MOCK INTERVIEW GENERATOR

    function generateMockPrompt(container) {

        const role = container.querySelector(

            "#mock-interview-role"

        ).value.trim();

        const type = container.querySelector(

            "#mock-interview-type"

        ).value;

        const subject = container.querySelector(

            "#mock-interview-subject"

        ).value;

        const difficulty = container.querySelector(

            "#mock-interview-difficulty"

        ).value;

        const count = Number(

            container.querySelector(

                "#mock-interview-count"

            ).value

        );

        if (!role) {

            alert("Enter your target job role.");

            return;

        }

        if (

            !Number.isInteger(count) ||

            count < 1 ||

            count > 30

        ) {

            alert("Choose between 1 and 30 questions.");

            return;

        }

        const prompt = `Act as a professional interviewer.

Candidate: MCA fresher preparing for entry-level jobs.

Target Role: ${role}
Interview Type: ${type}
Subject: ${subject}
Difficulty: ${difficulty}
Number of Questions: ${count}

INTERVIEW RULES:

1. Conduct a realistic interview.
2. Ask one question at a time.
3. Wait for my answer.
4. Ask relevant follow-up questions when needed.
5. Do not reveal model answers during the interview.
6. Evaluate technical accuracy, communication and clarity.
7. Include practical scenarios wherever relevant.
8. Do not assume that I have professional experience.
9. After the interview, explain mistakes in simple Telugu.
10. Provide improved English answers.

FINAL FEEDBACK:

Technical Knowledge: /10
Communication: /10
Problem Solving: /10
Answer Clarity: /10
Overall Score: /10

Strong Areas:
Weak Areas:
Questions to Revise:
Recommended Improvements:

Do not guarantee job selection based on the score.

Start the interview now.`;

        container.querySelector(

            "#mock-interview-prompt"

        ).value = prompt;

        container.querySelector(

            "#mock-interview-output"

        ).hidden = false;

    }

    // SAVE MOCK INTERVIEW

    function saveSession(container) {

        const value = id =>

            container.querySelector(`#${id}`).value;

        const date = value("interview-session-date");

        const title = value("interview-session-title").trim();

        const type = value("mock-interview-type");

        const scoreValue = value("interview-session-score");

        const score = Number(scoreValue);

        const minutes = Number(

            value("interview-session-minutes")

        );

        const feedback = value(

            "interview-session-feedback"

        ).trim();

        const weakTopics = value(

            "interview-session-weak"

        ).trim();

        if (

            !title ||

            !date ||

            date > getToday()

        ) {

            alert("Enter a valid interview title and date.");

            return;

        }

        if (

            scoreValue === "" ||

            !Number.isFinite(score) ||

            score < 0 ||

            score > 10

        ) {

            alert("Enter a score between 0 and 10.");

            return;

        }

        if (

            !Number.isInteger(minutes) ||

            minutes < 1 ||

            minutes > 300

        ) {

            alert("Enter a valid duration between 1 and 300 minutes.");

            return;

        }

        data.sessions.push({

            id: crypto.randomUUID(),

            title,

            date,

            type,

            score,

            minutes,

            feedback,

            weakTopics,

            createdAt: new Date().toISOString()

        });

        if (!saveData()) {

            data.sessions.pop();

            return;

        }

        alert("Interview results saved!");

        render(container);

    }

    // INTERVIEW HISTORY

    function renderHistory() {

        if (!data.sessions.length) {

            return `

                <div class="panel empty-message">

                    <h3>No mock interviews recorded</h3>

                    <p>

                        Complete your first mock interview

                        and record your feedback.

                    </p>

                </div>

            `;

        }

        return [...data.sessions].sort((a, b) =>

            b.date.localeCompare(a.date) ||

            b.createdAt.localeCompare(a.createdAt)

        ).map(session => `

            <article class="panel interview-session">

                <div class="panel-heading">

                    <div>

                        <h3>

                            ${escapeHTML(session.title)}

                        </h3>

                        <p>

                            ${formatDate(session.date)}

                            · ${escapeHTML(session.type)}

                        </p>

                    </div>

                    <strong class="interview-score">

                        ${session.score}/10

                    </strong>

                </div>

                <p>

                    Duration: ${session.minutes} minutes

                </p>

                <div class="progress-track">

                    <div

                        class="progress-fill"

                        style="width:${session.score * 10}%"

                    ></div>

                </div>

                ${session.feedback ? `

                    <div class="mistake-box">

                        <strong>Interview Feedback</strong>

                        <p>

                            ${escapeHTML(session.feedback)}

                        </p>

                    </div>

                ` : ""}

                ${session.weakTopics ? `

                    <div class="mistake-box">

                        <strong>Topics to Improve</strong>

                        <p>

                            ${escapeHTML(session.weakTopics)}

                        </p>

                    </div>

                ` : ""}

                <button

                    class="danger-button"

                    data-delete-interview="${escapeHTML(session.id)}"

                >

                    Delete Record

                </button>

            </article>

        `).join("");

    }

    // MAIN PAGE

    function render(container) {

        container.innerHTML = `

            <div class="planner-heading">

                <div>

                    <h1>🎤 Interview Preparation</h1>

                    <p>

                        Prepare. Practice. Communicate confidently.

                    </p>

                </div>

                <span class="tag">

                    Career Preparation

                </span>

            </div>

            <div class="stats-grid">

                <article class="stat-card">

                    <span class="stat-icon">❓</span>

                    <p>Interview Questions</p>

                    <h2 id="interview-total">0</h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">📝</span>

                    <p>Answers Prepared</p>

                    <h2 id="interview-prepared">0</h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">💪</span>

                    <p>High Confidence</p>

                    <h2 id="interview-confident">0</h2>

                </article>

                <article class="stat-card">

                    <span class="stat-icon">🎤</span>

                    <p>Mock Interviews</p>

                    <h2 id="interview-sessions">0</h2>

                </article>

            </div>

            <div class="panel interview-overview">

                <div class="panel-heading">

                    <h3>Interview Preparation Progress</h3>

                    <strong id="interview-progress">0%</strong>

                </div>

                <div class="progress-track">

                    <div

                        class="progress-fill"

                        id="interview-progress-bar"

                    ></div>

                </div>

                <div class="interview-summary-grid">

                    <div>

                        <span>Weak Questions</span>

                        <strong id="interview-weak">0</strong>

                    </div>

                    <div>

                        <span>Average Mock Score</span>

                        <strong id="interview-average">—</strong>

                    </div>

                </div>

            </div>

            <h2 class="section-title">

                👤 Personal Interview Preparation

            </h2>

            <div class="interview-profile-grid">

                ${renderProfile()}

            </div>

            <div class="panel interview-save-profile">

                <button

                    class="primary-button"

                    id="save-interview-profile"

                >

                    Save Personal Preparation

                </button>

            </div>

            <h2 class="section-title">

                🎯 Mock Interview Practice

            </h2>

            <div class="panel practice-form-panel">

                <h3>Generate Mock Interview</h3>

                <form id="interview-session-form">

                    <div class="practice-form-grid">

                        <label class="practice-label">

                            Target Job Role

                            <input

                                type="text"

                                id="mock-interview-role"

                                value="Python Developer"

                                maxlength="150"

                            >

                        </label>

                        <label class="practice-label">

                            Interview Type

                            <select id="mock-interview-type">

                                <option>Technical Interview</option>

                                <option>HR Interview</option>

                                <option>Project Interview</option>

                                <option>Banking Interview</option>

                                <option>Combined Interview</option>

                            </select>

                        </label>

                        <label class="practice-label">

                            Subject

                            <select id="mock-interview-subject">

                                <option>Mixed Subjects</option>

                                ${Object.keys(questionBank)

                                    .map(subject => `

                                        <option>

                                            ${escapeHTML(subject)}

                                        </option>

                                    `).join("")}

                            </select>

                        </label>

                        <label class="practice-label">

                            Difficulty

                            <select id="mock-interview-difficulty">

                                <option>Beginner</option>

                                <option>Intermediate</option>

                                <option>Advanced</option>

                                <option>Mixed</option>

                            </select>

                        </label>

                        <label class="practice-label">

                            Number of Questions

                            <input

                                type="number"

                                id="mock-interview-count"

                                value="10"

                                min="1"

                                max="30"

                            >

                        </label>

                    </div>

                    <button

                        type="button"

                        class="secondary-button"

                        id="generate-interview-prompt"

                    >

                        ✨ Generate Mock Interview

                    </button>

                    <div id="mock-interview-output" hidden>

                        <textarea

                            id="mock-interview-prompt"

                            rows="14"

                            readonly

                        ></textarea>

                        <div class="interview-actions">

                            <button

                                type="button"

                                class="primary-button"

                                id="copy-interview-prompt"

                            >

                                Copy Prompt

                            </button>

                            <a

                                href="https://chatgpt.com/"

                                target="_blank"

                                rel="noopener noreferrer"

                                class="secondary-button"

                            >

                                Open ChatGPT ↗

                            </a>

                        </div>

                    </div>

                    <h3 class="practice-subheading">

                        Record Interview Results

                    </h3>

                    <div class="practice-form-grid">

                        <label class="practice-label">

                            Interview Title

                            <input

                                type="text"

                                id="interview-session-title"

                                maxlength="150"

                                placeholder="Python Mock Interview 1"

                                required

                            >

                        </label>

                        <label class="practice-label">

                            Interview Date

                            <input

                                type="date"

                                id="interview-session-date"

                                value="${getToday()}"

                                max="${getToday()}"

                                required

                            >

                        </label>

                        <label class="practice-label">

                            Overall Score (0–10)

                            <input

                                type="number"

                                id="interview-session-score"

                                min="0"

                                max="10"

                                step="0.1"

                                required

                            >

                        </label>

                        <label class="practice-label">

                            Duration (Minutes)

                            <input

                                type="number"

                                id="interview-session-minutes"

                                min="1"

                                max="300"

                                value="20"

                                required

                            >

                        </label>

                    </div>

                    <label class="practice-label">

                        Interview Feedback

                        <textarea

                            id="interview-session-feedback"

                            rows="4"

                            maxlength="10000"

                            placeholder="Strengths, mistakes and suggestions..."

                        ></textarea>

                    </label>

                    <label class="practice-label">

                        Weak Topics

                        <textarea

                            id="interview-session-weak"

                            rows="3"

                            maxlength="5000"

                            placeholder="Topics to revise before the next interview..."

                        ></textarea>

                    </label>

                    <button

                        type="submit"

                        class="primary-button"

                    >

                        Save Interview Results

                    </button>

                </form>

            </div>

            <h2 class="section-title">

                📚 Interview Question Bank

            </h2>

            <div class="syllabus-filters">

                <input

                    type="search"

                    id="interview-search"

                    placeholder="Search questions..."

                    value="${escapeHTML(searchText)}"

                    aria-label="Search interview questions"

                >

                <select

                    id="interview-subject-filter"

                    aria-label="Filter interview subject"

                >

                    <option value="all">All Subjects</option>

                    ${Object.keys(questionBank).map(subject => `

                        <option

                            value="${escapeHTML(subject)}"

                            ${selectedSubject === subject

                                ? "selected" : ""}

                        >

                            ${escapeHTML(subject)}

                        </option>

                    `).join("")}

                </select>

                <select

                    id="interview-confidence-filter"

                    aria-label="Filter interview confidence"

                >

                    ${[

                        ["all", "All Confidence Levels"],

                        ["Not Practiced", "Not Practiced"],

                        ["Low", "Low Confidence"],

                        ["Medium", "Medium Confidence"],

                        ["High", "High Confidence"]

                    ].map(([value, label]) => `

                        <option

                            value="${value}"

                            ${selectedConfidence === value

                                ? "selected" : ""}

                        >

                            ${label}

                        </option>

                    `).join("")}

                </select>

            </div>

            <p id="interview-question-count"></p>

            <div

                class="interview-question-grid"

                id="interview-question-grid"

            ></div>

            <h2 class="section-title">

                📋 Mock Interview History

            </h2>

            <div class="interview-history">

                ${renderHistory()}

            </div>

            <div class="motivation-card">

                <h3>💡 Interview Rule</h3>

                <p>

                    Understand concepts instead of memorizing

                    answers. Practice explaining them clearly

                    using your own words and practical examples.

                </p>

            </div>

        `;

        updateStats(container);

        renderQuestions(container);

        bindEvents(container);

    }

    // QUESTION EVENTS

    function bindQuestionEvents(container) {

        container.querySelectorAll("[data-save-answer]")

            .forEach(button => {

                button.onclick = () => {

                    saveAnswer(

                        button.dataset.saveAnswer,

                        button.closest(".interview-question"),

                        container

                    );

                };

            });

        container.querySelectorAll("[data-question-prompt]")

            .forEach(button => {

                button.onclick = () => {

                    practiceQuestion(

                        button.dataset.questionPrompt

                    );

                };

            });

    }

    // PAGE EVENTS

    function bindEvents(container) {

        container.querySelectorAll("[data-interview-profile]")

            .forEach(input => {

                input.addEventListener("change", () => {

                    data.profile[

                        input.dataset.interviewProfile

                    ] = input.value;

                    saveData();

                });

            });

        container.querySelector("#save-interview-profile")

            .onclick = () => {

                container.querySelectorAll(

                    "[data-interview-profile]"

                ).forEach(input => {

                    data.profile[

                        input.dataset.interviewProfile

                    ] = input.value;

                });

                if (saveData()) {

                    alert("Personal preparation saved!");

                }

            };

        container.querySelector("#interview-search")

            .addEventListener("input", event => {

                searchText = event.target.value.toLowerCase();

                renderQuestions(container);

            });

        container.querySelector("#interview-subject-filter")

            .addEventListener("change", event => {

                selectedSubject = event.target.value;

                renderQuestions(container);

            });

        container.querySelector("#interview-confidence-filter")

            .addEventListener("change", event => {

                selectedConfidence = event.target.value;

                renderQuestions(container);

            });

        container.querySelector("#generate-interview-prompt")

            .onclick = () => generateMockPrompt(container);

        container.querySelector("#copy-interview-prompt")

            .onclick = () => copyText(

                container.querySelector(

                    "#mock-interview-prompt"

                ).value

            );

        container.querySelector("#interview-session-form")

            .addEventListener("submit", event => {

                event.preventDefault();

                saveSession(container);

            });

        container.querySelectorAll("[data-delete-interview]")

            .forEach(button => {

                button.onclick = () => {

                    if (!confirm(

                        "Delete this interview record?"

                    )) return;

                    const previous = [...data.sessions];

                    data.sessions = data.sessions.filter(

                        session => session.id !==

                            button.dataset.deleteInterview

                    );

                    if (!saveData()) {

                        data.sessions = previous;

                        return;

                    }

                    render(container);

                };

            });

    }

    return {

        render,

        getStats

    };

})();