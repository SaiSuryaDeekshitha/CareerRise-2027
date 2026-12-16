/* Optional, account-owned cloud sync. No cloud access until explicitly enabled. */
const cloudSync=(()=>{
    const META="cr-cloud-meta-v2";
    const config=window.CAREERRISE_FIREBASE_CONFIG;
    let auth,db,sdk,user,busy=false,message="Not configured. Your progress remains on this browser.",enabled=false,pending=false;
    const configured=!!(config&&config.apiKey&&config.projectId&&config.authDomain);
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    const plain=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
    const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
    function merge(base,local,remote,path="",conflicts=[],choice){
        if(same(local,remote))return local;
        if(same(local,base))return remote;
        if(same(remote,base))return local;
        if(plain(local)&&plain(remote)&&(base===undefined||plain(base))){
            const out=Object.create(null);
            for(const k of new Set([...Object.keys(base||{}),...Object.keys(local),...Object.keys(remote)])){
                if(["__proto__","constructor","prototype"].includes(k))throw Error("Unsafe property in sync data.");
                const val=merge(base&&own(base,k)?base[k]:undefined,own(local,k)?local[k]:undefined,own(remote,k)?remote[k]:undefined,path+"/"+k,conflicts,choice);
                if(val!==undefined)out[k]=val;
            }
            return out;
        }
        const keyed = arr=>Array.isArray(arr)&&arr.every(x=>plain(x)&&typeof x.id==="string")&&new Set(arr.map(x=>x.id)).size===arr.length;
        if(keyed(local)&&keyed(remote)&&(base===undefined||keyed(base))){
            const map=a=>Object.fromEntries((a||[]).map(v=>[v.id,v]));
            return Object.values(merge(base===undefined?undefined:map(base),map(local),map(remote),path,conflicts,choice));
        }
        conflicts.push(path||"/");
        return choice==="cloud"?remote:local;
    }
    const rawMeta=()=>safeStorage.loadObject(META,{});
    const snap=()=>{
        const out=appSettings.snapshot();
        delete out["careerrise-theme"];
        // A running timer is device-specific and never synchronized.
        if(out["careerrise-planner-v1"]){
            const planner=JSON.parse(out["careerrise-planner-v1"]);
            planner.timer=null;
            out["careerrise-planner-v1"]=JSON.stringify(planner);
        }
        return out;
    };
    function parse(raw){return Object.fromEntries(Object.entries(raw||{}).map(([k,v])=>[k,JSON.parse(v)]))}
    function stringify(raw){return Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,JSON.stringify(v)]))}
    function check(snapshot){
        if(!plain(snapshot))throw Error("Invalid snapshot.");
        if(Object.keys(snapshot).length)appSettings.validateBackup({application:"CareerRise 2027",version:1,data:snapshot});
    }
    function setStatus(msg){
        message=msg;
        document.querySelectorAll("[data-cloud-status]").forEach(el=>el.textContent=msg);
        const status=document.querySelector("#cloud-account");if(status)status.textContent=user?user.email||"Signed in":"Not signed in";
        const login=document.querySelector("#cloud-login");if(login)login.disabled=!configured||!!user||busy;
        const logout=document.querySelector("#cloud-logout");if(logout)logout.disabled=!user||busy;
        const start=document.querySelector("#cloud-enable");if(start)start.disabled=!user||enabled||busy;
        const sync=document.querySelector("#cloud-now");if(sync)sync.disabled=!user||!enabled||busy;
        const conflict=document.querySelector("#cloud-conflict");if(conflict)conflict.hidden=!pending;
    }
    async function init(){
        if(!configured)return;
        try{
            const root="https://www.gstatic.com/firebasejs/13.5.1/";
            const [app,A,F]=await Promise.all([import(root+"firebase-app.js"),import(root+"firebase-auth.js"),import(root+"firebase-firestore.js")]);
            const instance=app.initializeApp(config);auth=A.getAuth(instance);db=F.getFirestore(instance);sdk={...A,...F};
            A.onAuthStateChanged(auth,u=>{
                user=u;const meta=rawMeta();
                enabled=!!u&&meta.uid===u.uid&&meta.enabled===true;
                setStatus(!u?"Signed out. Local progress is still on this browser.":meta.uid&&meta.uid!==u.uid?"This browser is bound to another account. Export a backup and use a fresh browser profile.":enabled?"Cloud sync enabled. Checking progress…":"Signed in. Enable sync to share progress with your other devices.");
                if(enabled) sync(false);
            });
        }catch(e){setStatus("Firebase connection unavailable. Local study still works. "+e.message);}
    }
    const ready=init();
    async function login(){await ready;if(!auth)return;try{await sdk.signInWithPopup(auth,new sdk.GoogleAuthProvider());}catch(e){setStatus("Sign-in failed: "+e.message);}}
    async function logout(){if(!auth)return;try{await sdk.signOut(auth);enabled=false;pending=false;safeStorage.save(META,{...rawMeta(),enabled:false});setStatus("Signed out. Your local records remain accessible on this browser.");}catch(e){setStatus(e.message);}}
    async function enable(){
        if(!user)return;
        const m=rawMeta();if(m.uid&&m.uid!==user.uid){setStatus("Different account. Use a separate browser profile to avoid exposing local records.");return;}
        if(!confirm("Enable cloud sync for this Google account? Study logs, notes, resume and applications will be stored in your private Firebase account. Download a backup first."))return;
        if(!safeStorage.save(META,{uid:user.uid,enabled:true,base:m.base||{}})){setStatus("Cannot save sync settings.");return;}
        enabled=true;await sync(true);
    }
    async function sync(manual=false,choice){
        if(!user||!enabled||busy||!sdk||document.hidden)return;
        if(dailyPlanner.hasTimer()){setStatus("Stop & save your study timer before syncing.");return;}
        const uid=user.uid,meta=rawMeta();if(meta.uid!==uid)return;
        busy=true;setStatus("Checking for saved progress…");
        try{
            const local=snap();check(local);check(meta.base||{});
            const ref=sdk.doc(db,"users",uid,"careerrise","progress");
            const result=await sdk.runTransaction(db,async(tx)=>{
                const doc=await tx.get(ref);
                const remote=doc.exists()?JSON.parse(doc.data().payload):{};
                check(remote);
                const conflicts=[];
                const merged=stringify(merge(parse(meta.base||{}),parse(local),parse(remote),"",conflicts,choice));
                check(merged);
                if(conflicts.length&&!choice)return {conflicts};
                if(!same(merged,remote)){
                    const payload=JSON.stringify(merged);
                    if(new TextEncoder().encode(payload).length>700000)throw Error("Cloud snapshot is over the 700 KB safety limit. Export a backup; local progress is unchanged.");
                    if(user?.uid!==uid)throw Error("Account changed.");
                    tx.set(ref,{payload,updatedAt:sdk.serverTimestamp(),schema:2});
                }
                return {merged};
            });
            if(result.conflicts){pending=true;setStatus("Conflicting edits: "+result.conflicts.slice(0,3).join(", ")+". Both versions preserved. Back up all devices, then resolve in Settings.");return;}
            pending=false;
            if(user?.uid!==uid||!enabled)return;
            const after=snap();
            if(dailyPlanner.hasTimer() || !same(local,after)){
                setStatus("Local data changed during sync. Checking again next time; nothing was replaced.");
                return;
            }
            if(!same(local,result.merged)){
                // Never reload an open study or resume form automatically.
                const dashboard=document.getElementById("page-title")?.textContent==="Dashboard";
                if(!manual&&!dashboard){
                    setStatus("Cloud progress available. Press Sync now in Settings to apply with a reload.");
                    return;
                }
                if(manual&&!confirm("Apply synced progress to this device and reload the page? Save any form text first.")){
                    setStatus("Cloud progress available; local data not replaced.");return;
                }
                // Save a recovery copy outside the synced namespace before applying.
                if(!safeStorage.save("cr-cloud-recovery-v2",appSettings.snapshot()))throw Error("Unable to save local recovery copy.");
                try{
                    for(const k of Object.keys(local))if(!own(result.merged,k))localStorage.removeItem(k);
                    for(const [k,v] of Object.entries(result.merged))localStorage.setItem(k,v);
                    if(!safeStorage.save(META,{uid,enabled:true,base:result.merged}))throw Error("Cannot save sync metadata.");
                }catch(e){for(const k of Object.keys(result.merged))localStorage.removeItem(k);for(const [k,v] of Object.entries(local))localStorage.setItem(k,v);throw e;}
                location.reload();return;
            }
            if(!safeStorage.save(META,{uid,enabled:true,base:result.merged}))throw Error("Cannot save sync metadata.");
            setStatus("Synced · "+new Date().toLocaleTimeString("en-IN"));
        }catch(e){setStatus("Sync paused. Local data kept. "+e.message);}
        finally{busy=false;setStatus(message);}
    }
    function mount(container){
        const el=document.createElement("article");el.className="panel final-card final-spacing";
        el.innerHTML=`<h3>☁️ Account &amp; cloud sync</h3><p id="cloud-account">Not signed in</p><p role="status" data-cloud-status></p><div class="cr-task-actions"><button id="cloud-login" class="primary-button">Sign in with Google</button><button id="cloud-enable" class="secondary-button">Enable sync</button><button id="cloud-now" class="secondary-button">Sync now</button><button id="cloud-logout" class="secondary-button">Sign out</button></div><div id="cloud-conflict" hidden><p>Export local backups before resolving. Non-conflicting records are merged; only conflicting fields use the selected version.</p><button class="secondary-button" id="cloud-keep-local">Keep device values for conflicts</button> <button class="secondary-button" id="cloud-keep-remote">Keep cloud values for conflicts</button></div><small>Use the same Google account on each device. The cloud is optional; sign out does not lock or erase browser data. Keep a separate browser profile for other users.</small>`;
        container.append(el);
        el.querySelector("#cloud-login").onclick=login;el.querySelector("#cloud-enable").onclick=enable;el.querySelector("#cloud-now").onclick=()=>sync(true);el.querySelector("#cloud-logout").onclick=logout;
        el.querySelector("#cloud-keep-local").onclick=()=>{if(confirm("Have you exported backups from all devices? Resolve conflicting values using this device?"))sync(true,"local");};
        el.querySelector("#cloud-keep-remote").onclick=()=>{if(confirm("Have you exported backups from all devices? Resolve conflicting values using the cloud?"))sync(true,"cloud");};
        setStatus(configured?message:"Cloud is not configured yet. See the setup guide. Local storage and backups are working.");
    }
    setInterval(()=>{if(enabled&&!pending)sync(false);},30000);
    return {mount,merge};
})();
