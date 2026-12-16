# CareerRise 2027 — V2.0 update candidate

Prepared from the uploaded V1.0 source ZIP. This is an **updated source package**, not a change to your live GitHub Pages website. All 19 original pages and 398 syllabus topics (272 IT / 126 Banking) remain. No personal study data or test records are included.

## Step 1 — Protect your existing progress
1. On each of your three devices, stop any timer. Open the existing live CareerRise website, then Settings → Download Complete Backup. Keep each JSON backup private and name it laptop, phone or tablet. The backup contains personal information if you entered it.
2. Keep your current source folder and the V1.0 backup ZIP. Extract this new ZIP to a **separate** folder.
3. Open the extracted folder in VS Code. Run using Live Server (preferred), or open index.html through a local HTTP server. A local website and GitHub Pages use different browser storage origins; starting at zero locally is normal.
4. For meaningful local testing, restore a **copy** of one existing backup on the local origin. Never reset the live app just to test. Do not restore one device's backup over another device's unique progress.

## Step 2 — Try these changes
- **Daily Planner**: select a task and press Study. Choose a subject, exact topic or custom topic, and activity. Pause/Resume/Stop & Save. Closing or refreshing pauses the session; a 15-second checkpoint is kept in case of a crash. A session longer than four hours requires confirmation. Start timer from today's date.
- **Flexible schedule**: move an uncompleted task to Morning, Afternoon or Night (its time becomes a flexible slot). Skip or carry it to tomorrow. The original record stays on the original day. After two carries the next carry places it in the backlog. Schedule a backlog task when ready. Skipped and carried tasks aren't falsely marked completed.
- **Actual time**: press Log Study for manual time. Choose actual minutes and optionally link to a planned task. Example: 60 minutes aptitude, 35 minutes reasoning, even if originally planned for 45 and 30. Edit or delete individual saved sessions. Dashboard and Reports use actual minutes, not planned duration.
- **IT/Banking**: mark a topic Learning Completed once you actually finish learning it. This is not mastery. Revision is scheduled in the existing Revision Tracker; duplicate topics are not added. The mastery checklist is tailored for IT or banking. The continue-learning panel suggests the last logged unfinished syllabus topic or the next unmastered topic.
- **Mock Tests**: click Open Daily/Saturday/Sunday/Monthly. Topics are suggested from today's study log, current week, weak topics or current month respectively. You can edit the studied topics. Generate a prompt, paste it into ChatGPT, then paste the returned JSON here. Imported MCQs use four options and a zero-based correct-answer index. The app validates the format, saves a draft, scores the completed test and explains weak areas. Add revisions for weak topics and retake a test. Imported results count in the existing mock-test reports. The existing manual test recorder remains available for coding tasks or other exams. No paid AI API is used.
- **Settings**: name, target date and regular study targets affect the dashboard. Sunday remains a 2-hour light revision day (1 hour IT, 1 hour Banking); Mon–Sat default is 5h IT + 2h Banking. Existing timed task durations and the original monthly roadmap are not rewritten when preferences change. The mastery threshold is 80%, carried tasks are limited to two consecutive carry actions.

## Step 3 — Quick browser smoke test (before deployment)
Use a test copy and test data only. Expected:
1. Open all 19 navigation pages; no error placeholder. Console: appDiagnostics.run().
2. Planner: enter a banking study task, select Quantitative Aptitude and a syllabus topic, start timer, pause, resume, stop. Refresh: recorded time and subject remain. Start again, refresh: timer is paused, then resume and save.
3. Move a banking task into morning, skip a separate task, carry another to tomorrow. Verify the original day and following day. Manual log 60 minutes aptitude and 35 minutes reasoning, link to their tasks. Actual total is 95 minutes (plus any timer time). Study Targets remain separate.
4. Mark an IT or banking syllabus topic Learning Completed. Verify mastery stays unchanged and revision appears. Switch subjects and use Continue learning.
5. Mock Tests: choose studied topic, generate prompt and import the response. For a quick test, enter topic Number series, paste the JSON below. Select 4 and submit; expected 100%, recorded one time in Mock Tests. Retest with a different answer; the score should be 0% and revision should be available.
6. Settings: change name and target date, check Dashboard, change dark mode, check header icon. Download backup and restore in the **test copy**, including study sessions and imported assessments.
7. Check phone/tablet screen: planner task actions, dialogs, dark-mode dropdowns, tests and syllabus expansion. Only after successful tests, deploy to GitHub Pages.

Example assessment JSON:

    {"questions":[{"topic":"Number series","question":"What is the next number: 1, 2, 3, ?","options":["4","5","6","7"],"answer":0,"explanation":"The series increases by one."}]}

## Step 4 — Optional Firebase setup for cross-device sync
**Cloud is NOT connected out of the box.** Local operation is available while cloud-config.js is null. Cloud code has been prepared but has not been integration-tested with a real Firebase account.

1. Go to https://console.firebase.google.com/ and create your own Firebase project. You can choose the Spark (no-cost) plan. Review current quotas in https://firebase.google.com/docs/firestore/quotas. Do not enable billing unless you actually want it.
2. Add a Web App and copy its generated Firebase **web configuration** object. Paste it in cloud-config.js instead of null, e.g. window.CAREERRISE_FIREBASE_CONFIG = {apiKey: "...", authDomain: "...", projectId: "...", appId: "...", ...}; Use the exact generated fields, not placeholders. Never add service-account keys, API secrets or private credential files.
3. Enable Authentication → Sign-in method → Google. In Authentication settings, add saisuryadeekshitha.github.io to Authorized domains, with no path. This must match your deployment domain. For testing, use a separate Firebase test project approved for the testing domain.
4. Create a Cloud Firestore database in production mode. Before entering any private data, publish the **entire contents of firestore.rules** under Firestore → Rules. These restrict the only supported cloud document to its signed-in owner's UID and validate its shape. Never enable open/test rules.
5. Deploy the updated source files (including cloud-config.js) to your existing GitHub Pages repo root. Back up all three devices before proceeding. Open Settings → Account & cloud sync → Sign in with Google → Enable sync on the laptop. It explicitly asks permission to store the local data in your account. Verify Sync now succeeds.
6. Sign in with the same Google account on the phone and tablet. Enable sync, then Sync now. Non-conflicting records are merged; if the same record fields differ, the app stops and reports a conflict rather than silently deleting data. Keep backups before choosing device or cloud values for conflicting fields. Check all three device histories before resolving. After a successful pull the page reloads.
7. Test with a harmless temporary note or manual study session and verify it arrives on the other devices. Stop the timer before syncing. While a tab is visible, it checks about every 30 seconds. Changes can be pushed automatically; remote changes apply automatically on Dashboard, otherwise use Sync now in Settings after saving form text. Sign out stops cloud sync but **does not make local browser data private**. Use separate browser profiles for different people. Existing local progress is associated with only one cloud account per profile.
8. If sync reports an error, local data stays available. Export a backup before retrying. Do not reset synced data. Cloud mode uses a single private snapshot with a 700 KB safety limit; as records grow, this design will need a more granular storage model.
9. For a real security test, use a separate test account and ensure it cannot read or write your UID's data. Test an offline change on two devices and verify conflict reporting. Do not assume authentication or privacy works until rules are deployed and these tests pass.

Firebase references:
- https://firebase.google.com/docs/web/alt-setup
- https://firebase.google.com/docs/auth/web/google-signin
- https://firebase.google.com/docs/auth/faq-and-troubleshooting
- https://firebase.google.com/docs/firestore/security/rules-conditions
- https://firebase.google.com/docs/firestore/manage-data/transactions

## Step 5 — Deployment
Commit from the extracted folder to your existing repo after local checks. Copy its contents into the repo root, not an extra nested folder. Include all JS, CSS, HTML and cloud configuration/rules files. No build command is required. The GitHub origin and original storage keys stay the same. Do not reset LocalStorage during deploy. Reload with Ctrl+F5 on the laptop; reload on the phone and tablet.

Live link: https://saisuryadeekshitha.github.io/CareerRise-2027/

## Verification status
- JavaScript files passed node --check.
- 21 automated tests passed using Node's VM and a simulated DOM/LocalStorage, including script loading, rendering module templates, all syllabus totals, ID uniqueness, backup rejection, learning/revision separation, timer state, carry-forward history, manual-study calculations, assessment validation and scoring, imported result deduplication and pure cloud merge logic.
- Run from the extracted folder: node checks/unit-checks.cjs. These checks do not require npm or change your actual browser data.
- Real browser launch in the development environment was unsuccessful because the browser executable was missing. UI events, layout, download, print, mobile behavior, and Firebase Auth/Firestore end-to-end behavior still need the smoke tests above. The cloud feature is a configuration-ready candidate, not certified or tested live.
- No live website deployment or account changes were made. No real progress was erased or uploaded.
