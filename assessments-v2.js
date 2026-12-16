/* Topic-specific practice assessments. No paid AI API or secret keys. */
const topicAssessments = (() => {
    const KEY = "careerrise-assessments-v2";
    const types = {Daily:"Daily Test",Saturday:"Weekly Test",Sunday:"Topic Assessment",Monthly:"Monthly Test"};
    const esc = value=>String(value??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
    let state = safeStorage.loadObject(KEY,{draft:null, results:[]});
    if (!Array.isArray(state.results)) state.results=[];
    // Revalidate imported/restored records before rendering them.
    function validRecord(record) {
        try {
            if(!record || typeof record.id!=="string" || !["it","banking"].includes(record.category) || !Object.hasOwn(types,record.period) || !Array.isArray(record.answers) || !Array.isArray(record.questions))return null;
            const questions=validateQuestions({questions:record.questions},[...new Set(record.questions.map(q=>q.topic))]);
            const answers=questions.map((_,i)=>Number.isInteger(record.answers[i])&&record.answers[i]>=0&&record.answers[i]<=3?record.answers[i]:null);
            return {...record,questions,answers,...score(questions,answers)};
        }catch{return null;}
    }
    state.results=state.results.map(validRecord).filter(Boolean);
    if(state.draft){
        const record=validRecord(state.draft);
        state.draft=record&&Number.isFinite(record.startedAt)?record:null;
    }
    let period = "Daily", category = "it", box;
    const save = ()=>safeStorage.save(KEY,state);
    const dateOffset=(date,num)=>{const d=new Date(date+"T00:00:00Z");d.setUTCDate(d.getUTCDate()+num);return d.toISOString().slice(0,10);};
    function topicsFor(mode,cat){
        const today=dailyPlanner.today(), all=dailyPlanner.allSessions();
        const weekday=new Date(today+"T00:00:00Z").getUTCDay();
        const start=mode==="Monthly"?today.slice(0,7)+"-01":mode==="Daily"?today:dateOffset(today,-((weekday+6)%7));
        const studied=all.filter(s=>s.date>=start && s.date<=today && s.category===(cat==="it"?"IT":"Banking") && s.topic);
        const list = [...new Set(studied.map(s=>s.topic))];
        if(mode==="Sunday"){
            const weak = state.results.filter(r=>r && r.category===cat && Array.isArray(r.topics)).slice(-10).flatMap(r=>r.topics.filter(t=>t && t.total>0 && t.correct/t.total<.8).map(t=>t.topic));
            return [...new Set([...weak,...list])];
        }
        return list;
    }
    function validateQuestions(raw,allowed){
        if(!raw || !Array.isArray(raw.questions) || raw.questions.length<1 || raw.questions.length>50) throw Error("Import 1–50 questions in a questions array.");
        if(!Array.isArray(allowed)||!allowed.length) throw Error("Choose studied topics before importing.");
        return raw.questions.map((q,i)=>{
            const goodText=(v,max)=>typeof v==="string" && v.trim().length>0 && v.length<=max;
            if(!q || !goodText(q.question,2000) || !allowed.includes(q.topic) || !Array.isArray(q.options) || q.options.length!==4 || !q.options.every(x=>goodText(x,1000)) || new Set(q.options.map(x=>x.trim())).size!==4 || !Number.isInteger(q.answer) || q.answer<0 || q.answer>3 || !goodText(q.explanation,3000)) throw Error("Invalid question "+(i+1)+": verify topic, four distinct options, answer index 0–3 and explanation.");
            return {question:q.question,topic:q.topic,options:q.options,answer:q.answer,explanation:q.explanation};
        });
    }
    function score(questions,answers){
        const topics=new Map();
        let correct=0,incorrect=0,skipped=0;
        questions.forEach((q,i)=>{
            const t=topics.get(q.topic)||{topic:q.topic,correct:0,incorrect:0,skipped:0,total:0};
            t.total++;
            const a=answers[i];
            if(!Number.isInteger(a)||a<0||a>3){skipped++;t.skipped++;}
            else if(a===q.answer){correct++;t.correct++;}else{incorrect++;t.incorrect++;}
            topics.set(q.topic,t);
        });
        return {correct,incorrect,skipped,total:questions.length,percentage:Math.round(correct/questions.length*100),topics:[...topics.values()]};
    }
    function makePrompt(topics,n,cat,mode){
        return "Act as my "+(cat==="it"?"software IT":"banking exam")+" tutor. Create "+n+" multiple-choice questions for a "+mode+" assessment, only from these studied topics: "+JSON.stringify(topics)+". Make the questions appropriate for an MCA graduate learning the foundations. Return ONLY valid JSON, no markdown. Schema: "+JSON.stringify({questions:[{topic:topics[0],question:"Question text",options:["A option","B option","C option","D option"],answer:0,explanation:"Why the correct answer is correct"}]})+". Each topic must exactly match a provided topic string. The answer is a zero-based integer (0,1,2,3). Exactly four unique answer choices. Verify each solution. Vary correct option positions. For coding questions use output prediction and concept MCQs; hands-on coding must be assessed separately.";
    }
    function finish(draft){
        const result=score(draft.questions,draft.answers);
        const record={...result,id:draft.id,category:draft.category,period:draft.period,date:dailyPlanner.today(),questions:draft.questions,answers:draft.answers,topics:result.topics};
        const saved=mockTests.recordImported({id:draft.id,date:record.date,title:draft.period+" topic assessment",category:draft.category,subject:result.topics.map(t=>t.topic).join(", ").slice(0,250),type:types[draft.period]||"Topic Assessment",difficulty:"Mixed",correct:result.correct,incorrect:result.incorrect,skipped:result.skipped,minutes:Math.max(0,Math.min(1440,Math.round((Date.now()-draft.startedAt)/60000))),marksPerQuestion:1,negativeMarks:0,notes:result.topics.map(t=>t.topic+": "+t.correct+"/"+t.total).join("; "),createdAt:new Date().toISOString()});
        if(!saved) throw Error("Unable to save assessment result.");
        for(const t of result.topics) syllabusTracker.recordAssessment(draft.category,t.topic,Math.round(t.correct/t.total*100));
        if(!state.results.some(r=>r?.id===draft.id))state.results.push(record);
        state.draft=null;
        if(!save()){state.draft=draft;throw Error("Result saved to Mock Tests; detailed result could not be saved. Retry after clearing space.");}
        return record;
    }
    function resultHTML(record){
        return `<div class="cr-log"><h3>Result: ${record.percentage}% — ${record.percentage>=80?"Pass (80% target)":"Needs more practice"}</h3><p>${record.correct} correct · ${record.incorrect} wrong · ${record.skipped} skipped</p>
        ${record.topics.map(t=>`<div class="cr-log-row"><span>${esc(t.topic)} — ${t.correct}/${t.total} correct</span>${t.correct/t.total<.8?`<button class="secondary-button" data-revise-topic="${esc(t.topic)}">Add revision</button>`:""}</div>`).join("")}
        <details><summary>Review answers & explanations</summary>${record.questions.map((q,i)=>`<p><strong>${i+1}. ${esc(q.question)}</strong><br>Your answer: ${esc(q.options[record.answers[i]]||"Skipped")}<br>Correct: ${esc(q.options[q.answer])}<br>${esc(q.explanation)}</p>`).join("")}</details>
        <button class="secondary-button" data-retest>Retake with same questions</button></div>`;
    }
    function render(){
        if(!box?.isConnected)return;
        const d=state.draft;
        if(d && Array.isArray(d.questions) && d.questions.length && Array.isArray(d.answers)){
            box.innerHTML=`<h3>${esc(d.period)} assessment — ${esc(d.category)}</h3><p>Questions: ${d.questions.length}. Answer keys appear after submission. Skips count toward the score.</p><form id="cr-answer-form">${d.questions.map((q,i)=>`<fieldset class="cr-question"><legend>${i+1}. ${esc(q.question)}</legend><small>${esc(q.topic)}</small>${q.options.map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}" ${d.answers[i]===j?"checked":""}> ${esc(o)}</label>`).join("")}<button class="secondary-button" type="button" data-clear-answer="${i}">Skip</button></fieldset>`).join("")}<button class="primary-button" type="submit">Submit assessment</button> <button class="secondary-button" type="button" data-discard>Discard draft</button></form><p role="status" id="cr-test-message"></p>`;
            box.querySelector("form").onchange=e=>{if(e.target.type==="radio"){d.answers[Number(e.target.name.slice(1))]=Number(e.target.value);save();}};
            box.querySelectorAll("[data-clear-answer]").forEach(b=>b.onclick=()=>{d.answers[Number(b.dataset.clearAnswer)]=null;save();render();});
            box.querySelector("[data-discard]").onclick=()=>{if(confirm("Discard this unfinished assessment?")){state.draft=null;save();render();}};
            box.querySelector("form").onsubmit=e=>{e.preventDefault();if(!confirm("Submit this assessment? Blank answers count as skipped."))return;try{finish(d);mockTests.render(box.closest("#page-content")||document.getElementById("page-content"));}catch(err){box.querySelector("#cr-test-message").textContent=err.message;}};
            return;
        }
        const topics=topicsFor(period,category);
        const last=state.results.filter(r=>r && r.category===category && Array.isArray(r.questions) && Array.isArray(r.topics) && Array.isArray(r.answers)).at(-1);
        box.innerHTML=`<h3>Topic assessments</h3><p>Choose questions based on what you actually studied. Saturday covers the current week; Sunday reviews weak topics; monthly covers this month.</p>
        <div class="cr-form-grid"><label>Schedule <select id="cr-mode">${Object.keys(types).map(v=>`<option ${period===v?"selected":""}>${v}</option>`).join("")}</select></label>
        <label>Category <select id="cr-category"><option value="it" ${category==="it"?"selected":""}>IT</option><option value="banking" ${category==="banking"?"selected":""}>Banking</option></select></label><label>Questions <input id="cr-count" type="number" min="1" max="50" value="10"></label></div>
        <p>Studied topics:</p><textarea id="cr-topics" rows="4" placeholder="Log study sessions first, or enter topics studied (one per line).">${esc(topics.join("\n"))}</textarea>
        <button class="primary-button" id="cr-prompt">Generate ChatGPT prompt</button>
        <textarea id="cr-prompt-output" readonly rows="4" aria-label="Generated prompt" placeholder="Copy the prompt into ChatGPT."></textarea><button class="secondary-button" id="cr-copy">Copy prompt</button>
        <label class="practice-label">Paste ChatGPT JSON response<textarea id="cr-import" rows="5" placeholder='{"questions":[...]}'></textarea></label><button class="primary-button" id="cr-import-start">Import and start</button><p id="cr-test-message" role="status"></p>
        ${last?resultHTML(last):""}`;
        const readTopics=()=>[...new Set(box.querySelector("#cr-topics").value.split("\n").map(x=>x.trim()).filter(Boolean))];
        const status=()=>box.querySelector("#cr-test-message");
        box.querySelector("#cr-mode").onchange=e=>{period=e.target.value;render();};
        box.querySelector("#cr-category").onchange=e=>{category=e.target.value;render();};
        box.querySelector("#cr-prompt").onclick=()=>{const t=readTopics(),n=Number(box.querySelector("#cr-count").value);if(!t.length||!Number.isInteger(n)||n<1||n>50){status().textContent="Enter at least one studied topic and 1–50 questions.";return;}box.querySelector("#cr-prompt-output").value=makePrompt(t,n,category,period);status().textContent="Prompt ready. Paste it into ChatGPT and copy its JSON back here.";};
        box.querySelector("#cr-copy").onclick=async()=>{const field=box.querySelector("#cr-prompt-output");try{await navigator.clipboard.writeText(field.value);status().textContent="Copied.";}catch{field.select();status().textContent="Copy the selected prompt manually."; }};
        box.querySelector("#cr-import-start").onclick=()=>{try{
            const raw=box.querySelector("#cr-import").value.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,"").replace(/\s*\x60\x60\x60$/,"");
            const questions=validateQuestions(JSON.parse(raw),readTopics());
            state.draft={id:safeStorage.generateId(),questions,answers:questions.map(()=>null),category,period,startedAt:Date.now()}; if(!save()){state.draft=null;throw Error("Unable to save draft.");}render();
        }catch(e){status().textContent=e.message;}};
        if(last){
            box.querySelector("[data-retest]").onclick=()=>{state.draft={id:safeStorage.generateId(),questions:last.questions,answers:last.questions.map(()=>null),category,period:last.period,startedAt:Date.now()};if(save())render();};
            box.querySelectorAll("[data-revise-topic]").forEach(b=>b.onclick=()=>{
                const t=b.dataset.reviseTopic, match=syllabusTracker.catalog(category).find(x=>x.name===t);
                const ok=revisionTracker.addTopic({category,subject:match?.subject||"Assessment",name:t,learnedDate:dailyPlanner.today(),priority:"High"},true);
                status().textContent=ok?"Revision scheduled.":"Topic already exists or could not be saved.";
            });
        }
    }
    function mount(container){
        const strategy=container.querySelector(".test-guide");
        if(!strategy)return;
        const div=document.createElement("section");div.className="panel cr-assessment";strategy.after(div);box=div;
        strategy.querySelectorAll(".test-guide-grid > div").forEach((card,index)=>{
            const mode=Object.keys(types)[index], button=document.createElement("button");button.className="secondary-button";button.textContent="Open "+mode;button.onclick=()=>{period=mode;render();box.scrollIntoView({block:"start",behavior:"smooth"});};card.append(button);
        });
        render();
    }
    return {mount,validateQuestions,score,topicsFor};
})();
