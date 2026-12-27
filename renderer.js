const $ = (id) => document.getElementById(id);
const today = () => new Date().toLocaleDateString("en-CA");
const defaultData = {
  goal: "Become a better soccer player and content creator",
  xp: 0,
  lastDay: today(),
  habits: [
    {id:1,name:"Soccer skill practice",xp:25,done:false},
    {id:2,name:"Work on YouTube",xp:25,done:false},
    {id:3,name:"Schoolwork or learning",xp:25,done:false},
    {id:4,name:"Get ready for a good night's sleep",xp:25,done:false}
  ],
  nextId:5
};
let data = structuredClone(defaultData);
let editingHabitId = null;

async function init() {
  const saved = await window.bumblz.load();
  if (saved && typeof saved === "object") data = {...defaultData, ...saved};
  if (data.lastDay !== today()) {
    data.habits = data.habits.map(h => ({...h, done:false}));
    data.lastDay = today();
    await save();
  }
  $("dateLine").textContent = new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"}).toUpperCase();
  render();
}
async function save(){ await window.bumblz.save(data); }
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function completed(){return data.habits.filter(h=>h.done).length;}
function render(){
  $("goalDisplay").textContent = data.goal || "Set your first goal";
  $("xpTotal").textContent = data.xp;
  $("habitCount").textContent = `${completed()}/${data.habits.length}`;
  $("percent").textContent = `${data.habits.length ? Math.round(completed()/data.habits.length*100) : 0}%`;
  $("habitSummary").textContent = `${completed()} of ${data.habits.length} completed today`;
  const home = $("homeHabits");
  home.innerHTML = data.habits.length ? data.habits.map(h=>`
    <label class="habit-row ${h.done?'done':''}">
      <input type="checkbox" data-check="${h.id}" ${h.done?'checked':''}>
      <span class="habit-title">${escapeHtml(h.name)}</span><span class="xp-pill">+${h.xp} XP</span>
    </label>`).join("") : `<div class="empty">No habits yet. Add your first one!</div>`;
  $("habitEditor").innerHTML = data.habits.length ? data.habits.map(h=>`
    <div class="edit-row"><span class="name">${escapeHtml(h.name)}</span><span class="reward">${h.xp} XP</span>
      <button class="icon-button" data-edit="${h.id}" title="Edit habit">✎ Edit</button>
      <button class="icon-button delete" data-delete="${h.id}" title="Delete habit">Delete</button></div>`).join("") : `<div class="empty">Your habit list is empty. Add a habit to get started.</div>`;
  const sorted = [
    {name:"Atlas",xp:850},{name:"Blaze",xp:720},{name:"Ace",xp:610},{name:"Bumblz",xp:data.xp,you:true}
  ].sort((a,b)=>b.xp-a.xp);
  $("miniLeague").innerHTML = sorted.slice(0,3).map((b,i)=>`<div class="leader-row"><span class="rank">#${i+1}</span><span class="leader-name">${b.name}${b.you?'<span class="you">YOU</span>':''}</span><span class="leader-xp">${b.xp} XP</span></div>`).join("");
  $("leaderboard").innerHTML = sorted.map((b,i)=>`<div class="leader-row"><span class="rank">#${i+1}</span><span class="leader-name">${b.name}${b.you?'<span class="you">YOU</span>':''}</span><span class="leader-xp">${b.xp} XP</span></div>`).join("");
}
function showPage(name){
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===name));
  document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));
  $("pageTitle").textContent = ({home:"Dashboard",habits:"My habits",coaches:"AI coaches",bots:"Bot league"})[name];
}
document.querySelectorAll(".nav").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.tab)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.goto)));
$("editGoalBtn").addEventListener("click",()=>{$("goalInput").value=data.goal;$("goalDialog").showModal();});
$("goalForm").addEventListener("submit",async e=>{
  if(e.submitter?.value==="save"){e.preventDefault();data.goal=$("goalInput").value.trim()||"Set your first goal";await save();$("goalDialog").close();render();}
});
$("addHabitBtn").addEventListener("click",()=>openHabit());
function openHabit(id=null){
  editingHabitId=id;
  const h=data.habits.find(x=>x.id===id);
  $("habitDialogTitle").textContent=h?"Edit habit":"Add a habit";
  $("habitName").value=h?.name||"";
  $("habitXP").value=h?.xp||25;
  $("habitDialog").showModal();
  $("habitName").focus();
}
$("habitForm").addEventListener("submit",async e=>{
  if(e.submitter?.value==="save"){
    e.preventDefault();
    const name=$("habitName").value.trim(), xp=Math.max(5,Math.min(100,Number($("habitXP").value)||25));
    if(!name)return;
    if(editingHabitId!==null){data.habits=data.habits.map(h=>h.id===editingHabitId?{...h,name,xp}:h);}
    else{data.habits.push({id:data.nextId++,name,xp,done:false});}
    await save();$("habitDialog").close();render();
  }
});
document.addEventListener("click",async e=>{
  const edit=e.target.closest("[data-edit]");
  const del=e.target.closest("[data-delete]");
  if(edit)openHabit(Number(edit.dataset.edit));
  if(del){const id=Number(del.dataset.delete);const h=data.habits.find(x=>x.id===id);if(confirm(`Delete "${h.name}"?`)){data.habits=data.habits.filter(x=>x.id!==id);await save();render();}}
});
document.addEventListener("change",async e=>{
  if(e.target.matches("[data-check]")){
    const id=Number(e.target.dataset.check),h=data.habits.find(x=>x.id===id);
    if(h&&!h.done){h.done=true;data.xp+=h.xp;}
    else if(h&&h.done){h.done=false;data.xp=Math.max(0,data.xp-h.xp);}
    await save();render();
  }
});
document.querySelectorAll(".coach-btn").forEach(btn=>btn.addEventListener("click",()=>{
  const coach=btn.dataset.coach, done=data.habits.filter(h=>h.done), remaining=data.habits.filter(h=>!h.done);
  const messages={
    Atlas: done.length===data.habits.length && data.habits.length ? "Strong consistency today. Keep the routine realistic so you can repeat it tomorrow." : `Discipline is about following through. You have completed ${done.length} of ${data.habits.length} habits. Pick one unfinished habit and decide when you will do it.`,
    Blaze: done.length ? `Good start: ${done.length} habit${done.length===1?"":"s"} complete. Your next challenge is to finish ${remaining.length ? remaining[0].name : "tomorrow's first habit"} without rushing or overdoing it.` : "No points on the board yet. Choose one small habit and get started. Compete with your past progress, not just a leaderboard.",
    Ace: data.habits.length ? `Your goal is "${data.goal}". Today's data: ${done.length}/${data.habits.length} habits complete. Next step: ${remaining.length ? "schedule time for "+remaining[0].name : "review which habit helped most and plan tomorrow"}.` : "First, add a few habits that support your main goal. Keep them specific and achievable."
  };
  $("feedbackPanel").innerHTML=`<div class="eyebrow">${coach.toUpperCase()} · COACH FEEDBACK</div><h3>${coach}'s review</h3><p>${escapeHtml(messages[coach])}</p><p class="muted"><b>Main goal:</b> ${escapeHtml(data.goal)}</p>`;
  $("feedbackPanel").scrollIntoView({behavior:"smooth",block:"nearest"});
}));
init();