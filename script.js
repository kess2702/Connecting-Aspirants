const STORAGE_KEY = "ca_workspace_prototype_v1";
const seed = {
  adminName: "Admin User",
  employees: [
    {id:1,name:"Aarav Kumar",email:"aarav@connectingaspirants.com",department:"Development",role:"Frontend Developer",status:"Active"},
    {id:2,name:"Diya Sharma",email:"diya@connectingaspirants.com",department:"Design",role:"UI/UX Designer",status:"Active"},
    {id:3,name:"Rohan Das",email:"rohan@connectingaspirants.com",department:"Marketing",role:"Marketing Executive",status:"Active"},
    {id:4,name:"Meera Iyer",email:"meera@connectingaspirants.com",department:"Operations",role:"Operations Associate",status:"Inactive"},
    {id:5,name:"Kabir Nair",email:"kabir@connectingaspirants.com",department:"Human Resources",role:"HR Coordinator",status:"Active"}
  ],
  clients: [
    {id:1,name:"Northstar Technologies",contact:"Priya Menon",email:"priya@northstar.example",service:"Web Development",status:"Active"},
    {id:2,name:"BluePeak Learning",contact:"Arjun Rao",email:"arjun@bluepeak.example",service:"Digital Marketing",status:"Active"},
    {id:3,name:"Greenline Ventures",contact:"Nisha Shah",email:"nisha@greenline.example",service:"Business Consulting",status:"Prospect"},
    {id:4,name:"UrbanNest Studio",contact:"Vikram Jain",email:"vikram@urbannest.example",service:"UI/UX Design",status:"Inactive"}
  ],
  projects: [
    {id:1,name:"Corporate Website Revamp",client:"Northstar Technologies",owner:"Aarav Kumar",due:"2026-12-20",progress:72,status:"In Progress"},
    {id:2,name:"Learning Portal UI",client:"BluePeak Learning",owner:"Diya Sharma",due:"2026-12-28",progress:45,status:"In Progress"},
    {id:3,name:"Brand Strategy",client:"Greenline Ventures",owner:"Rohan Das",due:"2027-01-15",progress:15,status:"Planning"},
    {id:4,name:"Operations Dashboard",client:"UrbanNest Studio",owner:"Meera Iyer",due:"2026-12-10",progress:90,status:"On Hold"},
    {id:5,name:"Recruitment Landing Page",client:"Northstar Technologies",owner:"Aarav Kumar",due:"2026-11-25",progress:100,status:"Completed"}
  ],
  services: [
    {id:1,name:"Web Development",description:"Responsive websites and web applications tailored to business needs.",category:"Technology",icon:"⌘"},
    {id:2,name:"UI/UX Design",description:"User-centred interface design, wireframes and interactive prototypes.",category:"Design",icon:"✧"},
    {id:3,name:"Digital Marketing",description:"Digital campaigns, content strategy and audience growth.",category:"Marketing",icon:"↗"},
    {id:4,name:"Business Consulting",description:"Practical process improvement and business support.",category:"Consulting",icon:"◇"},
    {id:5,name:"Data Analytics",description:"Turn operational data into useful reports and insights.",category:"Technology",icon:"▥"}
  ],
  activities: [
    {id:1,text:"Project status updated",detail:"Corporate Website Revamp moved to 72% progress",time:"Today · 10:45 AM"},
    {id:2,text:"New client added",detail:"Greenline Ventures added to client directory",time:"Today · 09:20 AM"},
    {id:3,text:"Employee record updated",detail:"Diya Sharma's profile was updated",time:"Yesterday · 04:15 PM"},
    {id:4,text:"Project completed",detail:"Recruitment Landing Page marked as completed",time:"Yesterday · 11:30 AM"}
  ]
};
let data = loadData();
let chart = null;
let modalType = "";
let editingId = null;

const DEMO_USERS = [
  {email:"ceo@connectingaspirants.com",password:"CEO@1234",name:"Kavya Raman",role:"CEO",department:"All Departments"},
  {email:"manager@connectingaspirants.com",password:"Mgr@1234",name:"Arjun Mehta",role:"Manager",department:"Development"},
  {email:"hr@connectingaspirants.com",password:"HR@1234",name:"Nisha Kapoor",role:"HR",department:"Human Resources"},
  {email:"admin@connectingaspirants.com",password:"Admin@1234",name:"System Admin",role:"Admin",department:"System"},
  {email:"aarav@connectingaspirants.com",password:"Emp@1234",name:"Aarav Kumar",role:"Employee",department:"Development",employeeId:1}
];
const ROLE_PAGES = {
  CEO:["dashboard","employees","clients","projects","services","reports"],
  Manager:["dashboard","employees","projects","reports"],
  HR:["employees","hr"],
  Admin:["users","settings"],
  Employee:["mywork","projects"]
};
let currentUser = null;

function authenticate(event){
  event.preventDefault();
  const email=document.getElementById("loginEmail").value.trim().toLowerCase();
  const password=document.getElementById("loginPassword").value;
  const user=DEMO_USERS.find(u=>u.email===email && u.password===password);
  const error=document.getElementById("loginError");
  if(!user){error.textContent="Email or password is incorrect. Use one of the demo accounts below.";return;}
  currentUser={...user};
  sessionStorage.setItem("ca_demo_user",JSON.stringify({email:user.email}));
  document.getElementById("loginScreen").style.display="none";
  document.getElementById("appShell").classList.add("authenticated");
  applyRoleAccess();
  render();
  const firstPage=ROLE_PAGES[currentUser.role][0];
  showPage(firstPage);
  error.textContent="";
}
function restoreSession(){
  try{
    const saved=JSON.parse(sessionStorage.getItem("ca_demo_user")||"null");
    currentUser=saved?DEMO_USERS.find(u=>u.email===saved.email)||null:null;
  }catch(e){currentUser=null;}
  if(currentUser){
    document.getElementById("loginScreen").style.display="none";
    document.getElementById("appShell").classList.add("authenticated");
    applyRoleAccess();
    render();
    const requested=location.hash.slice(1);
    showPage(ROLE_PAGES[currentUser.role].includes(requested)?requested:ROLE_PAGES[currentUser.role][0],false);
  }
}
function logout(){
  currentUser=null;
  sessionStorage.removeItem("ca_demo_user");
  document.getElementById("appShell").classList.remove("authenticated");
  document.getElementById("loginScreen").style.display="flex";
  document.getElementById("loginPassword").value="";
  document.getElementById("loginError").textContent="";
  history.replaceState(null,"",location.pathname+location.search);
}
function hasPageAccess(page){return !!currentUser && (ROLE_PAGES[currentUser.role]||[]).includes(page);}
function applyRoleAccess(){
  document.querySelectorAll(".nav-link[data-roles]").forEach(link=>{
    const allowed=link.dataset.roles.split(",");
    link.hidden=!allowed.includes(currentUser.role);
  });
  const roleLabel=currentUser.role==="HR"?"Human Resources":currentUser.role==="Admin"?"System Administrator":currentUser.role;
  document.getElementById("sidebarAdminName").textContent=currentUser.name;
  document.getElementById("topAdminName").textContent=currentUser.name;
  document.getElementById("sidebarRoleLabel").textContent=roleLabel;
  document.getElementById("topRoleLabel").textContent=roleLabel;
  document.querySelectorAll(".avatar-admin").forEach(el=>el.textContent=initials(currentUser.name));
  document.getElementById("sidebarProfileBtn").hidden=currentUser.role!=="Admin";
  document.getElementById("topProfileBtn").hidden=currentUser.role!=="Admin";
}
function visibleEmployees(){
  if(currentUser.role==="Manager")return data.employees.filter(x=>x.department===currentUser.department);
  if(currentUser.role==="Employee")return data.employees.filter(x=>x.id===currentUser.employeeId);
  return data.employees;
}
function visibleProjects(){
  if(currentUser.role==="Manager"){
    const teamNames=data.employees.filter(x=>x.department===currentUser.department).map(x=>x.name);
    return data.projects.filter(x=>teamNames.includes(x.owner));
  }
  if(currentUser.role==="Employee")return data.projects.filter(x=>x.owner===currentUser.name);
  return data.projects;
}
function updateRolePages(){
  const addEmployee=document.querySelector('[data-add="employee"]');
  const addProject=document.querySelector('[data-add="project"]');
  const addClient=document.querySelector('[data-add="client"]');
  const addService=document.querySelector('[data-add="service"]');
  if(addEmployee)addEmployee.hidden=currentUser.role!=="HR";
  if(addProject)addProject.hidden=currentUser.role!=="Manager";
  if(addClient)addClient.hidden=currentUser.role!=="CEO";
  if(addService)addService.hidden=currentUser.role!=="CEO";
  const exportButton=document.getElementById("exportBtn");
  if(exportButton)exportButton.hidden=!["CEO","Manager"].includes(currentUser.role);
  const quickAdd=document.querySelector('[data-action="quick-add"]');
  if(quickAdd)quickAdd.hidden=!["CEO","Manager","HR"].includes(currentUser.role);
  const helpCard=document.querySelector(".help-card");if(helpCard)helpCard.hidden=currentUser.role!=="Admin";
}

function clone(obj){ return JSON.parse(JSON.stringify(obj)); }
function loadData(){
  try { const saved = localStorage.getItem(STORAGE_KEY); return saved ? JSON.parse(saved) : clone(seed); }
  catch(e){ return clone(seed); }
}
function saveData(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
function escapeHTML(value=""){return String(value).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function initials(name=""){return name.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join("").toUpperCase();}
function toast(message){const el=document.createElement("div");el.className="toast";el.textContent=message;document.getElementById("toastRegion").appendChild(el);setTimeout(()=>el.remove(),2800);}
function recordActivity(text,detail){data.activities.unshift({id:Date.now(),text,detail,time:"Just now"});data.activities=data.activities.slice(0,30);}
function showPage(name, updateHash=true){
  if(!currentUser)return;
  if(!hasPageAccess(name))name=ROLE_PAGES[currentUser.role][0];
  const target=document.getElementById(name); if(!target || !target.classList.contains("page")) name=ROLE_PAGES[currentUser.role][0];
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===name));
  document.querySelectorAll(".nav-link").forEach(a=>a.classList.toggle("active",a.dataset.page===name));
  const active=document.querySelector(`.nav-link[data-page="${name}"]`);
  const headings={hr:"People operations",users:"User access",mywork:"My work"};
  document.getElementById("pageHeading").textContent=active?active.innerText.trim():(headings[name]||"Overview");
  document.getElementById("breadcrumb").textContent=currentUser.role.toUpperCase()+" / "+name.toUpperCase();
  if(updateHash && location.hash!=="#"+name) history.pushState(null,"","#"+name);
  document.getElementById("sidebar").classList.remove("open");
  if(name==="dashboard")renderChart();
}
function render(){
  if(!currentUser)return;
  const employees=visibleEmployees(),projects=visibleProjects();
  document.getElementById("welcomeName").textContent=currentUser.name.split(" ")[0];
  document.getElementById("sidebarAdminName").textContent=currentUser.name;
  document.getElementById("topAdminName").textContent=currentUser.name;
  document.getElementById("adminNameInput").value=currentUser.name;
  document.getElementById("statEmployees").textContent=employees.length;
  document.getElementById("statClients").textContent=currentUser.role==="Manager"?new Set(projects.map(p=>p.client)).size:data.clients.filter(x=>x.status==="Active").length;
  document.getElementById("statProjects").textContent=projects.filter(x=>x.status!=="Completed").length;
  document.getElementById("statCompleted").textContent=projects.filter(x=>x.status==="Completed").length;
  document.getElementById("employeeNavCount").textContent=employees.length;
  document.getElementById("clientNavCount").textContent=data.clients.length;
  document.getElementById("reportEmployees").textContent=employees.length;
  document.getElementById("reportClients").textContent=currentUser.role==="Manager"?new Set(projects.map(p=>p.client)).size:data.clients.length;
  document.getElementById("reportProjects").textContent=projects.length;
  document.getElementById("reportServices").textContent=data.services.length;
  document.getElementById("todayLabel").textContent=new Intl.DateTimeFormat("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date());
  document.getElementById("year").textContent=new Date().getFullYear();
  renderEmployees();renderClients();renderProjects();renderServices();renderActivity();renderStatus();renderChart();
  renderHRPage();renderUserAccess();renderMyWork();
  updateRolePages();
}
function badge(status){const cls=status.toLowerCase().replace(/\s+/g,"-");return `<span class="status-badge status-${cls}">${escapeHTML(status)}</span>`;}
function renderEmployees(){
  const q=(document.getElementById("employeeSearch").value||"").toLowerCase(),dep=document.getElementById("employeeDepartmentFilter").value;
  const rows=visibleEmployees().filter(x=>(!dep||x.department===dep)&&[x.name,x.email,x.role,x.department].join(" ").toLowerCase().includes(q));
  document.getElementById("employeeTable").innerHTML=rows.length?rows.map(x=>`<tr><td><div class="person-cell"><span class="mini-avatar">${initials(x.name)}</span><span><strong>${escapeHTML(x.name)}</strong><small>ID: CA-${String(x.id).padStart(4,"0")}</small></span></div></td><td>${escapeHTML(x.department)}</td><td>${escapeHTML(x.email)}</td><td>${escapeHTML(x.role)}</td><td>${badge(x.status)}</td><td><div class="row-actions"><button class="small-action" data-edit="employee" data-id="${x.id}">Edit</button><button class="small-action" data-delete="employee" data-id="${x.id}">Delete</button></div></td></tr>`).join(""):`<tr><td colspan="6" class="empty-row">No employees match your search.</td></tr>`;
  document.getElementById("employeeCount").textContent=`Showing ${rows.length} of ${data.employees.length} employees`;
}
function renderClients(){
  const q=(document.getElementById("clientSearch").value||"").toLowerCase(),status=document.getElementById("clientStatusFilter").value;
  const rows=data.clients.filter(x=>(!status||x.status===status)&&[x.name,x.contact,x.email,x.service].join(" ").toLowerCase().includes(q));
  document.getElementById("clientTable").innerHTML=rows.length?rows.map(x=>`<tr><td><div class="person-cell"><span class="mini-avatar">${initials(x.name)}</span><span><strong>${escapeHTML(x.name)}</strong><small>Client ID: CL-${String(x.id).padStart(4,"0")}</small></span></div></td><td>${escapeHTML(x.contact)}</td><td>${escapeHTML(x.email)}</td><td>${escapeHTML(x.service)}</td><td>${badge(x.status)}</td><td><div class="row-actions"><button class="small-action" data-edit="client" data-id="${x.id}">Edit</button><button class="small-action" data-delete="client" data-id="${x.id}">Delete</button></div></td></tr>`).join(""):`<tr><td colspan="6" class="empty-row">No clients match your search.</td></tr>`;
  document.getElementById("clientCount").textContent=`Showing ${rows.length} of ${data.clients.length} clients`;
}
function renderProjects(){
  const q=(document.getElementById("projectSearch").value||"").toLowerCase(),status=document.getElementById("projectStatusFilter").value;
  const rows=visibleProjects().filter(x=>(!status||x.status===status)&&[x.name,x.client,x.owner].join(" ").toLowerCase().includes(q));
  document.getElementById("projectTable").innerHTML=rows.length?rows.map(x=>`<tr><td><div class="person-cell"><span class="mini-avatar">▤</span><span><strong>${escapeHTML(x.name)}</strong><small>Project #${x.id}</small></span></div></td><td>${escapeHTML(x.client)}</td><td>${escapeHTML(x.owner)}</td><td>${escapeHTML(x.due)}</td><td class="progress-cell"><div class="progress-label">${Number(x.progress)||0}%</div><div class="progress-track"><div class="progress-fill" style="width:${Math.max(0,Math.min(100,Number(x.progress)||0))}%;background:#4b8dcc"></div></div></td><td>${badge(x.status)}</td><td><div class="row-actions"><button class="small-action" data-edit="project" data-id="${x.id}">Edit</button><button class="small-action" data-delete="project" data-id="${x.id}">Delete</button></div></td></tr>`).join(""):`<tr><td colspan="7" class="empty-row">No projects match your search.</td></tr>`;
  document.getElementById("projectCount").textContent=`Showing ${rows.length} of ${data.projects.length} projects`;
}
function renderServices(){
  document.getElementById("serviceGrid").innerHTML=data.services.length?data.services.map(x=>`<article class="service-card"><div class="service-symbol">${escapeHTML(x.icon||"◇")}</div><h3>${escapeHTML(x.name)}</h3><p>${escapeHTML(x.description)}</p><div class="service-card-foot"><span>${escapeHTML(x.category)}</span><div class="service-actions"><button class="small-action" data-edit="service" data-id="${x.id}">Edit</button><button class="small-action" data-delete="service" data-id="${x.id}">Delete</button></div></div></article>`).join(""):`<div class="panel empty-row">No services added yet.</div>`;
}

function renderHRPage(){
  if(!document.getElementById("hrTotalEmployees"))return;
  document.getElementById("hrTotalEmployees").textContent=data.employees.length;
  document.getElementById("hrActiveEmployees").textContent=data.employees.filter(x=>x.status==="Active").length;
  document.getElementById("hrInactiveEmployees").textContent=data.employees.filter(x=>x.status==="Inactive").length;
  document.getElementById("hrDepartments").textContent=new Set(data.employees.map(x=>x.department)).size;
}
function renderUserAccess(){
  const body=document.getElementById("userAccessTable");if(!body)return;
  const scopes={CEO:"Company-wide business overview",Manager:"Own department and assigned projects",HR:"Employee and people operations",Admin:"Accounts, roles and system settings",Employee:"Own profile and assigned work"};
  body.innerHTML=DEMO_USERS.map(u=>`<tr><td><div class="person-cell"><span class="mini-avatar">${initials(u.name)}</span><span><strong>${escapeHTML(u.name)}</strong></span></div></td><td>${escapeHTML(u.email)}</td><td>${escapeHTML(u.role)}</td><td>${escapeHTML(scopes[u.role])}</td><td>${badge("Active")}</td></tr>`).join("");
}
function renderMyWork(){
  const profile=document.getElementById("myProfileCard");if(!profile)return;
  if(currentUser.role!=="Employee")return;
  profile.innerHTML=`<span class="avatar avatar-admin">${initials(currentUser.name)}</span><div><h3>${escapeHTML(currentUser.name)}</h3><p>${escapeHTML(currentUser.department)} · ${escapeHTML(data.employees.find(x=>x.id===currentUser.employeeId)?.role||"Employee")}<br>${escapeHTML(currentUser.email)}</p></div><div class="my-profile-meta">Employee ID<br><strong>CA-${String(currentUser.employeeId).padStart(4,"0")}</strong></div>`;
  const rows=visibleProjects();
  document.getElementById("myProjectTable").innerHTML=rows.length?rows.map(p=>`<tr><td><strong>${escapeHTML(p.name)}</strong></td><td>${escapeHTML(p.client)}</td><td>${escapeHTML(p.due)}</td><td>${Number(p.progress)||0}%</td><td>${badge(p.status)}</td></tr>`).join(""):'<tr><td colspan="5" class="empty-row">No projects are currently assigned to you.</td></tr>';
}
function renderActivity(){
  const scopedActivities=currentUser.role==="Manager"?data.activities.filter(a=>[...visibleEmployees().map(x=>x.name),...visibleProjects().map(x=>x.name)].some(term=>(a.detail+" "+a.text).includes(term))):data.activities;
  const html=scopedActivities.slice(0,5).map(a=>`<div class="activity-item"><span class="activity-dot">✦</span><div class="activity-copy"><strong>${escapeHTML(a.text)}</strong><small>${escapeHTML(a.detail)}</small></div><span class="activity-time">${escapeHTML(a.time)}</span></div>`).join("")||'<p class="muted">No activity yet.</p>';
  document.getElementById("recentActivity").innerHTML=html;
  document.getElementById("fullActivity").innerHTML=scopedActivities.map(a=>`<div class="activity-item"><span class="activity-dot">✦</span><div class="activity-copy"><strong>${escapeHTML(a.text)}</strong><small>${escapeHTML(a.detail)}</small></div><span class="activity-time">${escapeHTML(a.time)}</span></div>`).join("")||'<p class="muted">No activity yet.</p>';
}
function renderStatus(){
  const statuses=["Planning","In Progress","On Hold","Completed"],colors=["#8b9db4","#4c8fd1","#d9a04e","#38a77c"],total=data.projects.length||1;
  document.getElementById("statusBreakdown").innerHTML=statuses.map((s,i)=>{const count=data.projects.filter(p=>p.status===s).length;return `<div class="status-row"><span>${s}</span><div class="status-track"><div class="status-fill" style="width:${count/total*100}%;background:${colors[i]}"></div></div><span class="status-num">${count}</span></div>`}).join("");
}
function renderChart(){
  const canvas=document.getElementById("projectChart");if(!canvas||!window.Chart)return;
  const counts=["Planning","In Progress","On Hold","Completed"].map(s=>data.projects.filter(p=>p.status===s).length);
  if(chart)chart.destroy();
  chart=new Chart(canvas,{type:"doughnut",data:{labels:["Planning","In Progress","On Hold","Completed"],datasets:[{data:counts,backgroundColor:["#8b9db4","#4c8fd1","#d9a04e","#38a77c"],borderWidth:0,hoverOffset:5}]},options:{responsive:true,maintainAspectRatio:false,cutout:"70%",plugins:{legend:{position:"right",labels:{usePointStyle:true,pointStyle:"circle",boxWidth:7,padding:17,font:{family:"DM Sans",size:10},color:"#68788d"}},tooltip:{enabled:true}}}});
}
const fields={
 employee:[["name","Full name","text",true],["email","Email address","email",true],["department","Department","select",true,["Development","Design","Marketing","Operations","Human Resources"]],["role","Job title","text",true],["status","Status","select",true,["Active","Inactive"]]],
 client:[["name","Company name","text",true],["contact","Contact person","text",true],["email","Email address","email",true],["service","Service","text",true],["status","Status","select",true,["Active","Prospect","Inactive"]]],
 project:[["name","Project name","text",true],["client","Client","text",true],["owner","Project owner","text",true],["due","Due date","date",true],["progress","Progress (%)","number",true],["status","Status","select",true,["Planning","In Progress","On Hold","Completed"]]],
 service:[["name","Service name","text",true],["category","Category","text",true],["description","Description","textarea",true],["icon","Icon / symbol","text",false]]
};
function openModal(type,id=null){
  if(!currentUser)return;
  const allowed=type==="employee"?currentUser.role==="HR":type==="project"?currentUser.role==="Manager":(type==="client"||type==="service")?currentUser.role==="CEO":false;
  if(!allowed){toast("Your role does not have permission to change this record.");return;}
  modalType=type;editingId=id;const record=id?data[type+"s"].find(x=>x.id===id):{};
  document.getElementById("modalTitle").textContent=(id?"Edit ":"Add ")+type;
  document.getElementById("modalFields").innerHTML=fields[type].map(([key,label,kind,required,opts])=>{
    let control="";
    if(kind==="select")control=`<select name="${key}" ${required?"required":""}>${opts.map(o=>`<option ${record[key]===o?"selected":""}>${o}</option>`).join("")}</select>`;
    else if(kind==="textarea")control=`<textarea name="${key}" rows="3" ${required?"required":""}>${escapeHTML(record[key]||"")}</textarea>`;
    else control=`<input name="${key}" type="${kind}" ${required?"required":""} ${kind==="number"?'min="0" max="100"':''} value="${escapeHTML(record[key]??"")}">`;
    return `<label class="${kind==="textarea"?"full":""}">${label}${control}</label>`;
  }).join("");
  document.getElementById("modalBackdrop").classList.add("open");
}
function closeModal(){document.getElementById("modalBackdrop").classList.remove("open");}
function saveRecord(event){
  event.preventDefault();const form=new FormData(event.target),record={};
  fields[modalType].forEach(([key])=>record[key]=String(form.get(key)||"").trim());
  if(modalType==="project"){record.progress=Math.max(0,Math.min(100,Number(record.progress)||0));if(record.status==="Completed")record.progress=100;}
  const list=data[modalType+"s"];
  if(editingId){const index=list.findIndex(x=>x.id===editingId);list[index]={...list[index],...record};recordActivity(`${modalType[0].toUpperCase()+modalType.slice(1)} updated`,record.name);}
  else{record.id=Date.now();list.unshift(record);recordActivity(`${modalType[0].toUpperCase()+modalType.slice(1)} added`,record.name);}
  saveData();render();closeModal();toast("Record saved successfully.");
}
function deleteRecord(type,id){
  const allowed=type==="employee"?currentUser.role==="HR":type==="project"?currentUser.role==="Manager":(type==="client"||type==="service")?currentUser.role==="CEO":false;
  if(!allowed){toast("Your role does not have permission to delete this record.");return;}
  const list=data[type+"s"],item=list.find(x=>x.id===id);if(!item)return;
  if(!confirm(`Delete "${item.name}"? This cannot be undone.`))return;
  data[type+"s"]=list.filter(x=>x.id!==id);recordActivity(`${type[0].toUpperCase()+type.slice(1)} deleted`,item.name);saveData();render();toast("Record deleted.");
}
function quickAdd(){
  if(!["CEO","Manager","HR"].includes(currentUser.role))return;
  const allowed=currentUser.role==="HR"?["employee"]:currentUser.role==="Manager"?["project"]:currentUser.role==="CEO"?["client","service"]:[];
  const choice=prompt("What would you like to add? Available: "+allowed.join(", "));
  if(choice&&allowed.includes(choice.toLowerCase())){showPage(choice.toLowerCase()+"s");openModal(choice.toLowerCase());}
}
function exportCSV(){
  const rows=[["Project","Client","Owner","Due date","Progress","Status"],...visibleProjects().map(p=>[p.name,p.client,p.owner,p.due,p.progress+"%",p.status])];
  const csv=rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\n");
  const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="connecting-aspirants-project-report.csv";a.click();URL.revokeObjectURL(url);toast("Project report exported.");
}
document.addEventListener("click",e=>{
  const nav=e.target.closest("[data-page]");if(nav){e.preventDefault();showPage(nav.dataset.page);return;}
  const add=e.target.closest("[data-add]");if(add){openModal(add.dataset.add);return;}
  const edit=e.target.closest("[data-edit]");if(edit){openModal(edit.dataset.edit,Number(edit.dataset.id));return;}
  const del=e.target.closest("[data-delete]");if(del){deleteRecord(del.dataset.delete,Number(del.dataset.id));return;}
  if(e.target.closest('[data-action="quick-add"]'))quickAdd();
});
document.querySelectorAll("#employeeSearch,#employeeDepartmentFilter").forEach(el=>el.addEventListener("input",renderEmployees));
document.querySelectorAll("#clientSearch,#clientStatusFilter").forEach(el=>el.addEventListener("input",renderClients));
document.querySelectorAll("#projectSearch,#projectStatusFilter").forEach(el=>el.addEventListener("input",renderProjects));
document.getElementById("recordForm").addEventListener("submit",saveRecord);
document.getElementById("modalClose").addEventListener("click",closeModal);
document.getElementById("modalCancel").addEventListener("click",closeModal);
document.getElementById("modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal();});
document.getElementById("mobileMenuBtn").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
document.getElementById("notificationBtn").addEventListener("click",()=>document.getElementById("notificationPopover").classList.toggle("show"));
document.getElementById("topProfileBtn").addEventListener("click",()=>showPage("settings"));
document.getElementById("sidebarProfileBtn").addEventListener("click",()=>showPage("settings"));
document.getElementById("exportBtn").addEventListener("click",exportCSV);
document.getElementById("loginForm").addEventListener("submit",authenticate);
document.getElementById("logoutBtn").addEventListener("click",logout);
document.getElementById("profileForm").addEventListener("submit",e=>{e.preventDefault();currentUser.name=document.getElementById("adminNameInput").value.trim()||currentUser.name;document.getElementById("sidebarAdminName").textContent=currentUser.name;document.getElementById("topAdminName").textContent=currentUser.name;document.getElementById("welcomeName").textContent=currentUser.name.split(" ")[0];toast("Profile updated for this demo session.");});
document.getElementById("resetDataBtn").addEventListener("click",()=>{if(confirm("Restore the original sample records?")){data=clone(seed);saveData();render();toast("Demo data restored.");}});
document.getElementById("clearDataBtn").addEventListener("click",()=>{if(confirm("Clear all employee, client, project and service records?")){data.employees=[];data.clients=[];data.projects=[];data.services=[];data.activities=[];saveData();render();toast("All records cleared.");}});
document.getElementById("globalSearch").addEventListener("keydown",e=>{if(e.key==="Enter"){const q=e.target.value.toLowerCase();const match=[["employees",data.employees],["clients",data.clients],["projects",data.projects],["services",data.services]].find(([page,items])=>items.some(x=>Object.values(x).join(" ").toLowerCase().includes(q)));if(match){showPage(match[0]);toast("Matching records are available in "+match[0]+".");}else toast("No matching record found.");}});
window.addEventListener("popstate",()=>{if(currentUser)showPage(location.hash.slice(1)||ROLE_PAGES[currentUser.role][0],false);});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();document.getElementById("globalSearch").focus();}});
restoreSession();
