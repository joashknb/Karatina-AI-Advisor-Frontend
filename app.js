async function api(url,opts={}){const r=await fetch(url,{headers:{'Content-Type':'application/json'},...opts});const d=await r.json();if(!r.ok)throw Error(d.error||'Request failed');return d;}
function showPage(id){document.querySelectorAll('.section').forEach(x=>x.classList.remove('show'));document.getElementById(id).classList.add('show');document.querySelectorAll('.navbtn').forEach(x=>x.classList.toggle('active',x.dataset.page===id));if(id==='rules')loadRules();if(id==='history')loadHistory();}
document.querySelectorAll('.navbtn').forEach(x=>x.onclick=()=>showPage(x.dataset.page));
function sample(q){showPage('ask');document.getElementById('question').value=q;}
function toggle3D(){let a=document.getElementById('tree2d'),b=document.getElementById('tree3d'),show=a.classList.contains('hidden');a.classList.toggle('hidden',!show);b.classList.toggle('hidden',show);}
function courseInfo(c){document.getElementById('courseInfo').textContent=c+' — sample course in the COM 316 pathway. Verify the official prerequisite list.';}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function askAdvisor(){
 const question=document.getElementById('question').value.trim(),box=document.getElementById('answer');
 if(!question){box.textContent='Please type your question first.';return;}
 const completed=[...document.getElementById('completed').selectedOptions].map(x=>x.text);
 box.className='result mt-4';box.textContent='Checking your question...';
 try{
  const d=await api('/api/advisor',{method:'POST',body:JSON.stringify({question,completed_courses:completed,admission_number:document.getElementById('admission').value})});
  const x=d.result,p=d.parsed,elig=x.eligibility||'Guidance';
  box.className='result mt-4 '+(elig.startsWith('ELIGIBLE')?'good':elig.startsWith('NOT ELIGIBLE')?'bad':'');
  let out='<b>'+esc(elig)+'</b><br>'+esc(x.explanation||x.evidence.map(y=>y.decision).join(' '));
  if(x.prerequisites?.length)out+='<br><br><b>Prerequisites:</b> '+x.prerequisites.map(y=>esc(y.course_code)).join(', ');
  if(x.missing_prerequisites?.length)out+='<br><b>Missing:</b> '+x.missing_prerequisites.map(esc).join(', ');
  out+='<br><br><b>WHY / HOW:</b><br>'+x.evidence.map(y=>'<br><b>'+esc(y.rule_code)+' — '+esc(y.title)+'</b><br>'+esc(y.why)+'<br><small>Reference: '+esc(y.source_clause)+'</small>').join('<br>');
  out+='<br><br><small class="text-amber-800">'+esc(d.notice)+'</small>';box.innerHTML=out;
  document.getElementById('parsed').textContent='NLP extracted: '+JSON.stringify(p);
 }catch(e){box.textContent='Error: '+e.message+'. Check that Node.js and MySQL are running.';}
}
let rules=[];
async function loadRules(){const box=document.getElementById('ruleList');box.textContent='Loading...';try{rules=await api('/api/rules');document.getElementById('ruleCount').textContent=rules.length;drawRules(rules);}catch(e){box.textContent=e.message;}}
function drawRules(rows){document.getElementById('ruleList').innerHTML=rows.map(r=>'<article class="border rounded-xl p-4"><b>'+esc(r.rule_code)+' · '+esc(r.title)+'</b><span class="float-right text-xs text-blue-700">'+esc(r.category)+'</span><p class="text-sm mt-2">'+esc(r.condition_text)+'</p><p class="text-sm text-slate-600 mt-1">'+esc(r.conclusion_text)+'</p><p class="text-xs text-amber-700 mt-2">Clause: '+esc(r.source_clause)+'</p></article>').join('');}
function filterRules(){let q=document.getElementById('ruleSearch').value.toLowerCase();drawRules(rules.filter(x=>JSON.stringify(x).toLowerCase().includes(q)));}
async function loadHistory(){let box=document.getElementById('historyList');box.textContent='Loading...';try{let rows=await api('/api/history');box.innerHTML=rows.length?rows.map(x=>'<article class="border rounded-lg p-3"><b>'+esc(x.question)+'</b><p class="text-blue-700 mt-1">'+esc(x.decision)+'</p><small>'+new Date(x.created_at).toLocaleString()+'</small></article>').join(''):'No saved questions yet.';}catch(e){box.textContent=e.message;}}
async function startup(){try{await api('/api/health');let s=document.getElementById('dbStatus');s.textContent='● MySQL database connected';s.className='mt-5 text-xs p-3 rounded-lg bg-green-50 text-green-800';let c=await api('/api/courses');document.getElementById('courseCount').textContent=c.length;}catch(e){let s=document.getElementById('dbStatus');s.textContent='● MySQL not connected — check setup';s.className='mt-5 text-xs p-3 rounded-lg bg-red-50 text-red-800';}}
startup();
