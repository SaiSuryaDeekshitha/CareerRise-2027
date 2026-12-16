const syllabusTracker = (() => {

    const STORAGE_KEY = "careerrise-syllabus-v1";

    // =====================================
    // IT SYLLABUS
    // =====================================

    const itSyllabus = [

        {
            id: "python",
            icon: "🐍",
            name: "Python Programming",
            topics: [
                "Python Introduction and Installation",
                "Variables and Data Types",
                "Input and Output",
                "Operators",
                "Type Conversion",
                "Conditional Statements",
                "For Loops",
                "While Loops",
                "Break, Continue and Pass",
                "Strings",
                "Lists",
                "Tuples",
                "Sets",
                "Dictionaries",
                "Functions",
                "Arguments and Parameters",
                "Lambda Functions",
                "Recursion",
                "List Comprehension",
                "Classes and Objects",
                "Constructors",
                "Inheritance",
                "Polymorphism",
                "Encapsulation",
                "Abstraction",
                "Exception Handling",
                "File Handling",
                "Modules and Packages",
                "Iterators",
                "Generators",
                "Decorators",
                "Regular Expressions",
                "Python Coding Exercises"
            ]
        },

        {
            id: "dsa",
            icon: "🧠",
            name: "Data Structures and Algorithms",
            topics: [
                "Logic Building",
                "Time Complexity",
                "Space Complexity",
                "Arrays",
                "Strings",
                "Linear Search",
                "Binary Search",
                "Bubble Sort",
                "Selection Sort",
                "Insertion Sort",
                "Merge Sort",
                "Quick Sort",
                "Hashing",
                "Linked Lists",
                "Stacks",
                "Queues",
                "Recursion",
                "Trees",
                "Binary Search Trees",
                "Heaps",
                "Graphs",
                "Two Pointers",
                "Sliding Window",
                "Backtracking",
                "Greedy Algorithms",
                "Dynamic Programming",
                "Coding Interview Problems"
            ]
        },

        {
            id: "html",
            icon: "🌐",
            name: "HTML",
            topics: [
                "HTML Introduction",
                "HTML Document Structure",
                "Headings and Paragraphs",
                "Text Formatting",
                "Links and Images",
                "Lists",
                "Tables",
                "Forms and Inputs",
                "Semantic HTML",
                "Audio and Video",
                "Accessibility",
                "HTML Mini Project"
            ]
        },

        {
            id: "css",
            icon: "🎨",
            name: "CSS",
            topics: [
                "CSS Introduction",
                "Selectors",
                "Colors and Backgrounds",
                "Typography",
                "Units and Measurements",
                "Box Model",
                "Margin and Padding",
                "Borders",
                "Display Properties",
                "Positioning",
                "Flexbox",
                "CSS Grid",
                "Pseudo Classes",
                "Pseudo Elements",
                "Media Queries",
                "Responsive Design",
                "Transitions",
                "Transforms",
                "Animations",
                "CSS Mini Project"
            ]
        },

        {
            id: "javascript",
            icon: "⚡",
            name: "JavaScript",
            topics: [
                "JavaScript Introduction",
                "Variables and Constants",
                "Data Types",
                "Operators",
                "Conditional Statements",
                "Loops",
                "Functions",
                "Arrays",
                "Objects",
                "Array Methods",
                "String Methods",
                "DOM Manipulation",
                "Events",
                "Form Validation",
                "ES6 Features",
                "Destructuring",
                "Spread and Rest Operators",
                "Callbacks",
                "Promises",
                "Async and Await",
                "Fetch API",
                "JSON",
                "LocalStorage",
                "Error Handling",
                "JavaScript Mini Project"
            ]
        },

        {
            id: "react",
            icon: "⚛️",
            name: "React",
            topics: [
                "React Introduction",
                "React Project Setup",
                "JSX",
                "Components",
                "Props",
                "State",
                "Event Handling",
                "Conditional Rendering",
                "Lists and Keys",
                "Forms",
                "useState",
                "useEffect",
                "React Router",
                "API Integration",
                "React Mini Project"
            ]
        },

        {
            id: "sql",
            icon: "🗄️",
            name: "SQL and Databases",
            topics: [
                "Database Introduction",
                "MySQL Setup",
                "SQLite",
                "DDL Commands",
                "DML Commands",
                "DQL Commands",
                "DCL and TCL Commands",
                "CREATE and ALTER",
                "INSERT",
                "SELECT",
                "UPDATE and DELETE",
                "WHERE Clause",
                "ORDER BY",
                "GROUP BY",
                "HAVING",
                "Aggregate Functions",
                "Primary and Foreign Keys",
                "Constraints",
                "INNER JOIN",
                "LEFT JOIN",
                "RIGHT JOIN",
                "Subqueries",
                "Views",
                "Indexes",
                "Transactions",
                "Normalization",
                "SQL Interview Queries"
            ]
        },

        {
            id: "flask",
            icon: "🌶️",
            name: "Flask Backend Development",
            topics: [
                "Flask Introduction",
                "Virtual Environment",
                "Flask Installation",
                "Routing",
                "Jinja Templates",
                "Static Files",
                "GET and POST Requests",
                "Forms and Validation",
                "Database Integration",
                "SQLAlchemy",
                "CRUD Operations",
                "User Registration",
                "User Login",
                "Password Hashing",
                "Sessions and Cookies",
                "Authentication",
                "Authorization",
                "REST APIs",
                "JSON Responses",
                "Error Handling",
                "Backend Security",
                "API Testing",
                "Flask Deployment",
                "Full Stack Project"
            ]
        },

        {
            id: "dbms",
            icon: "📊",
            name: "DBMS",
            topics: [
                "DBMS Introduction",
                "DBMS Architecture",
                "Data Models",
                "ER Diagrams",
                "Relational Model",
                "Keys",
                "Relational Algebra",
                "Functional Dependencies",
                "Normalization",
                "Transactions",
                "ACID Properties",
                "Concurrency Control",
                "Database Recovery",
                "DBMS Interview Questions"
            ]
        },

        {
            id: "os",
            icon: "🖥️",
            name: "Operating Systems",
            topics: [
                "Operating System Introduction",
                "Types of Operating Systems",
                "Processes",
                "Threads",
                "CPU Scheduling",
                "Process Synchronization",
                "Deadlocks",
                "Memory Management",
                "Paging",
                "Segmentation",
                "Virtual Memory",
                "File Systems",
                "OS Interview Questions"
            ]
        },

        {
            id: "networks",
            icon: "🌍",
            name: "Computer Networks",
            topics: [
                "Networking Introduction",
                "Network Types",
                "Network Topologies",
                "OSI Model",
                "TCP/IP Model",
                "IP Addressing",
                "Subnetting",
                "TCP and UDP",
                "HTTP and HTTPS",
                "DNS",
                "DHCP",
                "Network Devices",
                "Network Security",
                "Networking Interview Questions"
            ]
        },

        {
            id: "git",
            icon: "🔧",
            name: "Git and GitHub",
            topics: [
                "Git Introduction",
                "Git Installation",
                "Repository Initialization",
                "Git Add and Commit",
                "Git Status and Log",
                "Branches",
                "Merge",
                "Merge Conflicts",
                "GitHub Repository",
                "Push and Pull",
                "Clone",
                "Pull Requests",
                "README Documentation",
                "Gitignore",
                "GitHub Portfolio"
            ]
        },

        {
            id: "cloud",
            icon: "☁️",
            name: "Cloud and Deployment",
            topics: [
                "Cloud Computing Introduction",
                "IaaS, PaaS and SaaS",
                "Cloud Deployment Models",
                "AWS Fundamentals",
                "Hosting Fundamentals",
                "Environment Variables",
                "Application Deployment",
                "Deployment Testing"
            ]
        },

        {
            id: "software",
            icon: "⚙️",
            name: "Software Engineering and Tools",
            topics: [
                "Software Development Life Cycle",
                "Agile Methodology",
                "Scrum",
                "Software Testing",
                "Unit Testing",
                "Integration Testing",
                "Debugging",
                "VS Code",
                "Command Line",
                "Postman",
                "API Testing",
                "Technical Documentation"
            ]
        },

        {
            id: "placement",
            icon: "💼",
            name: "Placement Preparation",
            topics: [
                "Technical Aptitude",
                "Quantitative Aptitude",
                "Logical Reasoning",
                "Verbal Ability",
                "Resume Preparation",
                "Self Introduction",
                "Technical Interviews",
                "HR Interviews",
                "Project Explanation",
                "Communication Skills",
                "Mock Interviews",
                "Company Specific Preparation",
                "Job Applications"
            ]
        }

    ];

    // =====================================
    // BANKING SYLLABUS
    // =====================================

    const bankingSyllabus = [

        {
            id: "quant",
            icon: "🔢",
            name: "Quantitative Aptitude",
            topics: [
                "Tables, Squares and Cubes",
                "Fractions and Decimals",
                "BODMAS",
                "Number System",
                "HCF and LCM",
                "Simplification",
                "Approximation",
                "Percentages",
                "Ratio and Proportion",
                "Averages",
                "Problems on Ages",
                "Profit and Loss",
                "Discount",
                "Simple Interest",
                "Compound Interest",
                "Partnership",
                "Mixtures and Alligation",
                "Time and Work",
                "Pipes and Cisterns",
                "Time, Speed and Distance",
                "Trains",
                "Boats and Streams",
                "Mensuration",
                "Probability",
                "Permutations and Combinations",
                "Number Series",
                "Quadratic Equations",
                "Data Sufficiency",
                "Data Interpretation"
            ]
        },

        {
            id: "reasoning",
            icon: "🧩",
            name: "Reasoning Ability",
            topics: [
                "Alphabet Tests",
                "Alphanumeric Series",
                "Coding and Decoding",
                "Blood Relations",
                "Directions",
                "Order and Ranking",
                "Inequalities",
                "Syllogisms",
                "Linear Seating Arrangement",
                "Circular Seating Arrangement",
                "Floor Puzzles",
                "Box Puzzles",
                "Scheduling Puzzles",
                "Input and Output",
                "Data Sufficiency",
                "Statement and Conclusion",
                "Critical Reasoning"
            ]
        },

        {
            id: "english",
            icon: "📖",
            name: "English Language",
            topics: [
                "Parts of Speech",
                "Tenses",
                "Articles",
                "Prepositions",
                "Subject Verb Agreement",
                "Vocabulary",
                "Synonyms and Antonyms",
                "Idioms and Phrases",
                "Error Spotting",
                "Fill in the Blanks",
                "Reading Comprehension",
                "Cloze Tests",
                "Para Jumbles",
                "Sentence Improvement",
                "Descriptive English"
            ]
        },

        {
            id: "awareness",
            icon: "🏦",
            name: "Banking Awareness",
            topics: [
                "History of Banking",
                "Reserve Bank of India",
                "Types of Banks",
                "Types of Bank Accounts",
                "Monetary Policy",
                "Repo Rate",
                "CRR and SLR",
                "Inflation",
                "Loans and Advances",
                "Non Performing Assets",
                "NEFT, RTGS and IMPS",
                "UPI",
                "Digital Banking",
                "KYC and AML",
                "Financial Inclusion",
                "Government Financial Schemes",
                "Banking Terminology"
            ]
        },

        {
            id: "current",
            icon: "📰",
            name: "Current Affairs",
            topics: [
                "Daily Current Affairs Routine",
                "National News",
                "International News",
                "Banking News",
                "Economy",
                "Government Schemes",
                "Union Budget",
                "Awards and Honours",
                "Appointments",
                "Important Days",
                "Monthly Current Affairs Revision"
            ]
        },

        {
            id: "computer",
            icon: "💻",
            name: "Computer Knowledge",
            topics: [
                "Computer Fundamentals",
                "Hardware and Software",
                "Input and Output Devices",
                "Memory and Storage",
                "Microsoft Word",
                "Microsoft Excel",
                "Microsoft PowerPoint",
                "Internet and Email",
                "Operating Systems",
                "Computer Networks",
                "Database Fundamentals",
                "Cybersecurity Fundamentals"
            ]
        },

        {
            id: "soit",
            icon: "👩‍💻",
            name: "IBPS SO IT Officer",
            topics: [
                "Programming Fundamentals",
                "Object Oriented Programming",
                "Data Structures",
                "Database Management Systems",
                "SQL",
                "Operating Systems",
                "Computer Networks",
                "Software Engineering",
                "Computer Architecture",
                "Cybersecurity",
                "Cloud Computing",
                "Professional Knowledge Practice",
                "Professional Knowledge Mock Tests"
            ]
        },

        {
            id: "banktests",
            icon: "📝",
            name: "Banking Exam Preparation",
            topics: [
                "IBPS PO Preparation",
                "IBPS CSA Preparation",
                "IBPS SO Preparation",
                "IBPS RRB Officer Preparation",
                "IBPS RRB Office Assistant Preparation",
                "SBI PO Preparation",
                "SBI Clerk Preparation",
                "Previous Year Papers",
                "Sectional Mock Tests",
                "Prelims Mock Tests",
                "Mains Mock Tests",
                "Speed and Accuracy Improvement"
            ]
        }

    ];

    // =====================================
    // LEARNING STATUS
    // =====================================

    const statuses = [

        "Not Started",
        "Learning",
        "Learning Completed",
        "Practicing",
        "Revision Required",
        "Assessment Pending",
        "Mastered"

    ];

    const masteryCriteria = [

        "Concept understood",
        "Notes completed",
        "Independent practice completed",
        "Practical implementation completed",
        "Assessment score at least 80%",
        "Interview or exam questions practiced",
        "Revision completed"

    ];

    // =====================================
    // LOCAL STORAGE
    // =====================================

    function loadProgress() {

        try {

            const saved = JSON.parse(
                localStorage.getItem(STORAGE_KEY)
            );

            return saved &&
                typeof saved === "object" &&
                !Array.isArray(saved)
                ? saved
                : {};

        } catch (error) {

            console.error(error);

            return {};

        }

    }

    let progress = loadProgress();

    let currentCategory = "it";
    let searchText = "";
    let selectedStatus = "All";
    let expandedSubjects = new Set();

    function saveProgress() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(progress)
            );

            return true;

        } catch (error) {

            console.error(error);

            alert("Unable to save syllabus progress.");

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

    function getSyllabus(category) {

        return category === "banking"
            ? bankingSyllabus
            : itSyllabus;

    }

    function getTopicKey(category, subjectId, index) {

        return `${category}-${subjectId}-${index}`;

    }

    function getRecord(key) {
        const raw = progress[key];
        if (!raw || !statuses.includes(raw.status)) return {status: "Not Started", criteria: []};
        return {...raw, criteria: Array.isArray(raw.criteria) ? [...new Set(raw.criteria.filter(n => Number.isInteger(n) && n >= 0 && n < 7))] : []};
    }

    function catalog(category) {
        return getSyllabus(category).flatMap(subject => subject.topics.map((name, index) => ({
            key: getTopicKey(category, subject.id, index), subject: subject.name, name, category,
            status: getStatus(getTopicKey(category, subject.id, index))
        })));
    }

    function markLearning(key, date) {
        const item = [...catalog("it"), ...catalog("banking")].find(t => t.key === key);
        if (!item || !safeStorage.isDate(date)) return false;
        const record = getRecord(key);
        const status = ["Not Started", "Learning"].includes(record.status) ? "Learning Completed" : record.status;
        progress[key] = {...record, status, learningCompleted:true, learnedAt:record.learnedAt||date, updatedAt: new Date().toISOString()};
        if (!saveProgress()) return false;
        revisionTracker.addTopic({category: item.category, subject:item.subject, name:item.name, learnedDate: date, priority:"Medium"}, true);
        return true;
    }

    function recordAssessment(category, topic, percentage) {
        const matches=catalog(category).filter(t=>t.name===topic);
        if(matches.length!==1 || !Number.isFinite(percentage))return false;
        const key=matches[0].key, record=getRecord(key);
        const criteria = new Set(record.criteria);
        // A failed retest does not silently remove an earlier successful mastery.
        if(percentage>=80)criteria.add(4);
        progress[key]={...record,criteria:[...criteria],lastAssessment:percentage,updatedAt:new Date().toISOString()};
        return saveProgress();
    }

    function getStatus(key) {

        return getRecord(key).status;

    }

    // =====================================
    // PROGRESS CALCULATION
    // =====================================

    function getSubjectStats(category, subject) {

        let mastered = 0;
        let started = 0;

        subject.topics.forEach((topic, index) => {

            const key = getTopicKey(
                category,
                subject.id,
                index
            );

            const status = getStatus(key);

            if (status === "Mastered") {
                mastered++;
            }

            if (status !== "Not Started") {
                started++;
            }

        });

        return {

            total: subject.topics.length,

            mastered,

            started,

            percentage: Math.round(
                mastered / subject.topics.length * 100
            )

        };

    }

        function getStats(category = "all") {

        if (category === "all") {

            const it = getStats("it");
            const banking = getStats("banking");

            return {
                subjects: it.subjects + banking.subjects,
                total: it.total + banking.total,
                mastered: it.mastered + banking.mastered,
                started: it.started + banking.started,
                learningCompleted: it.learningCompleted+banking.learningCompleted,
                pending: it.pending + banking.pending,

                percentage: Math.round(
                    (it.mastered / it.total) * 70 +
                    (banking.mastered / banking.total) * 30
                ),

                it,
                banking
            };
        }

        const syllabus = getSyllabus(category);

        let total = 0;
        let mastered = 0;
        let started = 0;
        let learningCompleted = 0;

        syllabus.forEach(subject => {

            const stats = getSubjectStats(
                category,
                subject
            );

            total += stats.total;
            mastered += stats.mastered;
            started += stats.started;
            learningCompleted += subject.topics.filter((_,i)=>(getRecord(getTopicKey(category,subject.id,i)).learningCompleted === true || ["Learning Completed","Mastered"].includes(getStatus(getTopicKey(category,subject.id,i))))).length;

        });

        return {
            subjects: syllabus.length,
            total,
            mastered,
            started,
            pending: total - mastered,
            learningCompleted,

            percentage: total
                ? Math.round(mastered / total * 100)
                : 0
        };
    }

    // =====================================
    // MASTERY CHECKLIST
    // =====================================

    function renderMasteryChecklist(key) {

        const record = getRecord(key);

        return `

            <details class="mastery-checklist">

                <summary>
                    Mastery Checklist
                    (${record.criteria.length}/7)
                </summary>

                ${(key.startsWith("banking-") ? ["Concept understood","Notes completed","Independent questions practiced","Timed questions practiced","Assessment score at least 80%","Exam questions practiced","Revision completed"] : masteryCriteria).map((criterion, index) => `

                    <label class="mastery-item">

                        <input
                            type="checkbox"
                            data-criterion="${escapeHTML(key)}"
                            data-index="${index}"
                            ${record.criteria.includes(index)
                                ? "checked" : ""}
                        >

                        ${escapeHTML(criterion)}

                    </label>

                `).join("")}

                <small>
                    Confirm each item only after completing it.
                </small>

            </details>

        `;

    }

    // =====================================
    // TOPIC ROW
    // =====================================

    function renderTopic(category, subject, topic, index) {

        const key = getTopicKey(
            category,
            subject.id,
            index
        );

        const status = getStatus(key);

        const statusClass = status
            .toLowerCase()
            .replaceAll(" ", "-");

        return `

            <div class="syllabus-topic">

                <div class="topic-main">

                    <div class="topic-name">

                        <span class="topic-number">
                            ${index + 1}
                        </span>

                        <span>
                            ${escapeHTML(topic)}
                        </span>

                    </div>

                    <select
                        class="topic-status ${statusClass}"
                        data-topic="${escapeHTML(key)}"
                        aria-label="Status for ${escapeHTML(topic)}"
                    >

                        ${statuses.map(option => `

                            <option
                                value="${option}"
                                ${status === option
                                    ? "selected" : ""}
                            >
                                ${option}
                            </option>

                        `).join("")}

                    </select>

                </div>

                <button class="secondary-button" data-learned="${escapeHTML(key)}" ${getRecord(key).learningCompleted || ["Learning Completed","Mastered"].includes(status)?"disabled":""}>${getRecord(key).learningCompleted || ["Learning Completed","Mastered"].includes(status)?"✓ Learning Completed":"Mark Learning Complete"}</button>
                ${Number.isFinite(getRecord(key).lastAssessment)?`<small>Last recorded topic assessment: ${getRecord(key).lastAssessment}%</small>`:""}
                ${renderMasteryChecklist(key)}

            </div>

        `;

    }

    // =====================================
    // SUBJECT CARD
    // =====================================

    function renderSubject(category, subject) {

        const stats = getSubjectStats(
            category,
            subject
        );

        const matchingTopics = subject.topics
            .map((topic, index) => ({
                topic,
                index
            }))
            .filter(item => {

                const key = getTopicKey(
                    category,
                    subject.id,
                    item.index
                );

                const matchesSearch =
                    item.topic.toLowerCase().includes(searchText) ||
                    subject.name.toLowerCase().includes(searchText);

                const matchesStatus =
                    selectedStatus === "All" ||
                    getStatus(key) === selectedStatus;

                return matchesSearch && matchesStatus;

            });

        if (!matchingTopics.length) return "";

        const subjectKey = `${category}-${subject.id}`;

        const isOpen =
            expandedSubjects.has(subjectKey) ||
            searchText !== "" ||
            selectedStatus !== "All";

        return `

            <details
                class="panel subject-card"
                data-subject="${subjectKey}"
                ${isOpen ? "open" : ""}
            >

                <summary class="subject-summary">

                    <div class="subject-heading">

                        <span class="subject-icon">
                            ${subject.icon}
                        </span>

                        <div>

                            <h3>
                                ${escapeHTML(subject.name)}
                            </h3>

                            <small>
                                ${stats.mastered}/${stats.total}
                                topics mastered
                            </small>

                        </div>

                    </div>

                    <div class="subject-percentage">
                        ${stats.percentage}%
                    </div>

                </summary>

                <div class="progress-track">

                    <div
                        class="progress-fill
                            ${category === "banking"
                                ? "banking-fill" : ""}"
                        style="width:${stats.percentage}%"
                    ></div>

                </div>

                <div class="subject-topics">

                    ${matchingTopics.map(item =>

                        renderTopic(
                            category,
                            subject,
                            item.topic,
                            item.index
                        )

                    ).join("")}

                </div>

            </details>

        `;

    }

    // =====================================
    // RENDER SYLLABUS PAGE
    // =====================================

    function render(container, category) {

        if (currentCategory !== category) {

            searchText = "";
            selectedStatus = "All";

        }

        currentCategory = category;

        const syllabus = getSyllabus(category);

        const stats = getStats(category);

        const isBanking = category === "banking";

        const recent=dailyPlanner.allSessions().filter(s=>s.category===(isBanking?"Banking":"IT")&&s.topicKey&&getStatus(s.topicKey)!=="Mastered").at(-1);
        const nextTopic=catalog(category).find(t=>t.key===recent?.topicKey)||catalog(category).find(t=>t.status!=="Mastered");
        const subjectCards = syllabus.map(subject =>

            renderSubject(category, subject)

        ).join("");

        container.innerHTML = `

            <div class="planner-heading">

                <div>

                    <h1>
                        ${isBanking
                            ? "🏦 Banking Preparation"
                            : "💻 IT Preparation"}
                    </h1>

                    <p>
                        Learn, practice, revise and master
                        every topic.
                    </p>

                </div>

                <span class="tag ${isBanking ? "green" : ""}">
                    ${isBanking
                        ? "Backup Career Goal"
                        : "Primary Career Goal"}
                </span>

            </div>

            <div class="stats-grid">

                <article class="stat-card">
                    <p>Total Subjects</p>
                    <h2>${stats.subjects}</h2>
                </article>

                <article class="stat-card">
                    <p>Total Topics</p>
                    <h2>${stats.total}</h2>
                </article>

                <article class="stat-card">
                    <p>Topics Mastered</p>
                    <h2>${stats.mastered}</h2>
                </article>

                <article class="stat-card">
                    <p>Mastery Progress</p>
                    <h2>${stats.percentage}%</h2>
                </article>

            </div>

            <div class="panel syllabus-overview">

                <h3>Overall Syllabus Mastery</h3>

                <div class="progress-track">

                    <div
                        class="progress-fill
                            ${isBanking ? "banking-fill" : ""}"
                        style="width:${stats.percentage}%"
                    ></div>

                </div>

                <p>
                    ${stats.learningCompleted} learning completed · ${stats.started} topics started ·
                    ${stats.mastered} mastered ·
                    ${stats.pending} not yet mastered
                </p>

            </div>

            ${nextTopic ? `<div class="panel cr-log"><h3>Continue learning</h3><p>${escapeHTML(nextTopic.subject)} · ${escapeHTML(nextTopic.name)}</p><button class="secondary-button" id="cr-continue-learning" data-continue-key="${escapeHTML(nextTopic.key)}">Open topic</button></div>` : ""}
            ${isBanking ? `

                <div class="panel exam-info">

                    <h3>Target Banking Exams</h3>

                    <div class="exam-tags">

                        ${[
                            "IBPS PO",
                            "IBPS CSA",
                            "IBPS SO IT",
                            "IBPS RRB Officer",
                            "IBPS RRB Assistant",
                            "SBI PO",
                            "SBI Clerk"
                        ].map(exam => `
                            <span class="tag green">
                                ${exam}
                            </span>
                        `).join("")}

                    </div>

                </div>

            ` : ""}

            <h2 class="section-title">
                Subject-wise Syllabus
            </h2>

            <div class="syllabus-filters">

                <input
                    type="search"
                    id="syllabus-search"
                    placeholder="Search subjects or topics..."
                    value="${escapeHTML(searchText)}"
                    aria-label="Search syllabus"
                >

                <select
                    id="syllabus-filter"
                    aria-label="Filter by learning status"
                >

                    ${["All", ...statuses].map(status => `

                        <option
                            value="${status}"
                            ${selectedStatus === status
                                ? "selected" : ""}
                        >
                            ${status === "All"
                                ? "All Statuses"
                                : status}
                        </option>

                    `).join("")}

                </select>

            </div>

            <div class="syllabus-list">

                ${subjectCards || `

                    <div class="panel empty-message">
                        No matching topics found.
                    </div>

                `}

            </div>

            <div class="motivation-card">

                <h3>🎯 Skill Mastery Reminder</h3>

                <p>
                    Watching a video is not mastery.
                    Understand the concept, practice independently,
                    complete an assessment and revise.
                </p>

            </div>

        `;

        bindEvents(container);

    }

    // =====================================
    // EVENT HANDLING
    // =====================================

    function bindEvents(container) {
        const next=container.querySelector("#cr-continue-learning");
        if(next)next.onclick=()=>{
            const selected=catalog(currentCategory).find(x=>x.key===next.dataset.continueKey);
            if(!selected)return;
            searchText=selected.name.toLowerCase();selectedStatus="All";
            const subject=getSyllabus(currentCategory).find(s=>s.name===selected.subject);
            if(subject)expandedSubjects.add(currentCategory+"-"+subject.id);
            render(container,currentCategory);
            const row=[...container.querySelectorAll("[data-topic]")].find(el=>el.dataset.topic===selected.key);
            if(row){const details=row.closest("details.syllabus-subject")||row.closest("[data-subject]");if(details)details.open=true;row.scrollIntoView({block:"center"});row.focus();}
        };
        container.querySelectorAll("[data-learned]").forEach(button => button.onclick = () => {
            const date = new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
            if (markLearning(button.dataset.learned, date)) render(container, currentCategory);
        });

        container.querySelectorAll("[data-subject]")
            .forEach(details => {

                details.addEventListener("toggle", () => {

                    const key = details.dataset.subject;

                    if (details.open) {

                        expandedSubjects.add(key);

                    } else {

                        expandedSubjects.delete(key);

                    }

                });

            });

        container.querySelectorAll("[data-topic]")
            .forEach(select => {

                select.addEventListener("change", () => {

                    const key = select.dataset.topic;

                    const record = getRecord(key);

                    if (
                        select.value === "Mastered" &&
                        record.criteria.length !==
                            masteryCriteria.length
                    ) {

                        alert(
                            "Complete all seven mastery criteria first."
                        );

                        select.value = record.status;

                        return;

                    }

                    if (select.value === "Learning Completed") {
                        const date = new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
                        markLearning(key, date);
                        render(container, currentCategory);
                        return;
                    }
                    progress[key] = {

                        ...record,

                        status: select.value,

                        updatedAt: new Date().toISOString()

                    };

                    saveProgress();

                    render(container, currentCategory);

                });

            });

        container.querySelectorAll("[data-criterion]")
            .forEach(checkbox => {

                checkbox.addEventListener("change", () => {

                    const key = checkbox.dataset.criterion;

                    const index = Number(
                        checkbox.dataset.index
                    );

                    const record = getRecord(key);

                    const criteria = new Set(record.criteria);

                    if (checkbox.checked) {

                        criteria.add(index);

                    } else {

                        criteria.delete(index);

                    }

                    let status = record.status;

                    if (
                        status === "Mastered" &&
                        criteria.size < masteryCriteria.length
                    ) {

                        status = "Revision Required";

                    }

                    progress[key] = {

                        status,

                        criteria: [...criteria],

                        updatedAt: new Date().toISOString()

                    };

                    saveProgress();

                    const checklist = checkbox.closest(
                        ".mastery-checklist"
                    );

                    checklist.querySelector("summary")
                        .textContent =
                        `Mastery Checklist (${criteria.size}/7)`;

                    if (status !== record.status) {

                        render(container, currentCategory);

                    }

                });

            });

        const search = container.querySelector(
            "#syllabus-search"
        );

        search.addEventListener("input", event => {

            searchText = event.target.value.toLowerCase();

            const cursor = event.target.selectionStart;

            render(container, currentCategory);

            const newSearch = container.querySelector(
                "#syllabus-search"
            );

            newSearch.focus();

            if (cursor !== null) {
                newSearch.setSelectionRange(cursor, cursor);
            }

        });

        container.querySelector("#syllabus-filter")
            .addEventListener("change", event => {

                selectedStatus = event.target.value;

                render(container, currentCategory);

            });

    }

    // =====================================
    // DASHBOARD INTEGRATION
    // =====================================

    function updateDashboard() {

        const it = getStats("it");

        const banking = getStats("banking");

        const overall = getStats("all").percentage;

        const values = {

            "syllabus-overall-progress": `${overall}%`,

            "syllabus-it-progress": `${it.percentage}%`,

            "syllabus-banking-progress":
                `${banking.percentage}%`,

            "syllabus-mastered-topics":
                `${it.mastered + banking.mastered}/` +
                `${it.total + banking.total}`

        };

        Object.entries(values).forEach(([id, value]) => {

            const element = document.getElementById(id);

            if (element) {

                element.textContent = value;

            }

        });

    }

    return {

        render,

        getStats,

        updateDashboard, catalog, markLearning, recordAssessment

    };

})();