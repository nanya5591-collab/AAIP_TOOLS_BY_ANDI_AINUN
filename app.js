/* AAIP TOOLS | Vanilla JavaScript | works offline */
'use strict';
const $ = id => document.getElementById(id);
const fmt = n => {const x=Number(n);if(x!==0&&Math.abs(x)<1e-9)return x.toExponential(8).replace('.',',');return x.toLocaleString('id-ID',{maximumFractionDigits:10});};
const hasFiniteNumber = v => v.trim() !== '' && Number.isFinite(Number(v));
function safeStorageRead(key){try {const data=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(data)?data:[];}catch{return [];}}
function safeStorageWrite(key,data){try{localStorage.setItem(key,JSON.stringify(data));return true;}catch{return false;}}
function newId(){return (typeof crypto!=='undefined'&&crypto.randomUUID)?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);}
function element(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=String(text);return node;}
function emptyState(title,detail){const el=element('div','empty-state');el.append(element('span','empty-icon','✧'),element('strong','',title),element('p','',detail));return el;}

// Navigation: only the selected panel is shown.
const panels=[...document.querySelectorAll('.tool-panel')];
const navButtons=[...document.querySelectorAll('[data-tool]')];
function showTool(id){if(!panels.some(p=>p.id===id))id='kalkulator';panels.forEach(p=>p.hidden=p.id!==id);navButtons.forEach(b=>{const active=b.dataset.tool===id;b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});}
navButtons.forEach(b=>b.addEventListener('click',()=>{location.hash=b.dataset.tool;showTool(b.dataset.tool);}));
window.addEventListener('hashchange',()=>showTool(location.hash.slice(1)));
showTool(location.hash.slice(1));
$('year').textContent=new Date().getFullYear();

// Strict recursive descent arithmetic parser. No eval, Function, or dynamic code execution.
function calculate(source){
 if(typeof source!=='string'||source.length>200)throw Error('Ekspresi terlalu panjang.');
 const s=source.replace(/\s/g,'');let i=0;
 if(!s)throw Error('Masukkan perhitungan.');
 function expression(){let x=term();while(s[i]=='+'||s[i]=='-'){const op=s[i++];const y=term();x=op==='+'?x+y:x-y;}return x;}
 function term(){let x=unary();while(s[i]==='*'||s[i]==='/'){const op=s[i++];const y=unary();if(op==='/'&&y===0)throw Error('Tidak dapat membagi dengan nol.');x=op==='*'?x*y:x/y;}return x;}
 function unary(){if(s[i]==='+'){i++;return unary();}if(s[i]==='-'){i++;return -unary();}return postfix();}
 function postfix(){let x=primary();while(s[i]==='%'){i++;x/=100;}return x;}
 function primary(){if(s[i]==='('){i++;const x=expression();if(s[i]!==')')throw Error('Tanda kurung belum lengkap.');i++;return x;}
  const match=/^(?:\d+(?:\.\d*)?|\.\d+)/.exec(s.slice(i));if(!match)throw Error('Ekspresi tidak valid.');i+=match[0].length;return Number(match[0]);}
 const result=expression();if(i!==s.length)throw Error('Ekspresi tidak valid.');if(!Number.isFinite(result))throw Error('Hasil di luar jangkauan.');return result;
}
let calcInput='';let calcSolved=false;
function updateCalc(message){$('calc-expression').textContent=calcInput?calcInput.replace(/\*/g,'×').replace(/\//g,'÷'):'0';
 if(message){$('calc-output').textContent=message;return;}
 if(!calcInput){$('calc-output').textContent='0';return;}
 try{$('calc-output').textContent=fmt(calculate(calcInput));}catch{$('calc-output').textContent='…';}}
function pressCalc(key){
 if(key==='clear'){calcInput='';calcSolved=false;updateCalc();return;}
 if(key==='delete'){calcInput=calcInput.slice(0,-1);calcSolved=false;updateCalc();return;}
 if(key==='equals'){try{const res=calculate(calcInput);calcInput=String(Number(res.toPrecision(14)));calcSolved=true;updateCalc();}catch(e){updateCalc(e.message);}return;}
 if(!/^[\d.()+*/%-]$/.test(key)||calcInput.length>=200)return;
 if(calcSolved&&/[\d.(]/.test(key))calcInput='';calcSolved=false;
 calcInput+=key;updateCalc();
}
document.querySelectorAll('[data-calc]').forEach(b=>b.addEventListener('click',()=>pressCalc(b.dataset.calc)));
document.addEventListener('keydown',e=>{if($('kalkulator').hidden||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))return;
 const key=e.key;if(/^[\d.()+*/%-]$/.test(key)){e.preventDefault();pressCalc(key);}else if(key==='Enter'||key==='='){e.preventDefault();pressCalc('equals');}else if(key==='Backspace'){e.preventDefault();pressCalc('delete');}else if(key==='Escape'){e.preventDefault();pressCalc('clear');}});

// Unit conversion: base units meter, kilogram, second, and Kelvin.
const unitTable={
 panjang:[['km','Kilometer',1000],['m','Meter',1],['cm','Centimeter',0.01],['mm','Millimeter',0.001],['mi','Mile',1609.344],['ft','Feet',0.3048],['in','Inch',0.0254]],
 massa:[['kg','Kilogram',1],['g','Gram',0.001],['mg','Milligram',0.000001],['t','Ton',1000],['lb','Pound',0.45359237]],
 waktu:[['s','Detik',1],['min','Menit',60],['h','Jam',3600],['d','Hari',86400]],
 suhu:[['C','Celsius',0],['F','Fahrenheit',0],['K','Kelvin',0]]
};
function convert(value,category,from,to){const all=unitTable[category];if(!all)throw Error('Kategori tidak dikenal.');const f=all.find(x=>x[0]===from),t=all.find(x=>x[0]===to);if(!f||!t||!Number.isFinite(value))throw Error('Konversi tidak valid.');
 let result;if(category==='suhu'){const kelvin=from==='C'?value+273.15:from==='F'?(value+459.67)*5/9:value;if(kelvin<-1e-9)throw Error('Suhu lebih rendah dari nol mutlak.');result=to==='C'?kelvin-273.15:to==='F'?kelvin*9/5-459.67:kelvin;
 }else result=value*f[2]/t[2];if(!Number.isFinite(result))throw Error('Hasil terlalu besar.');return Math.abs(result)<1e-12?0:result;}
function renderUnitSelections(){const data=unitTable[$('unit-category').value];for(const id of ['unit-from','unit-to']){$(id).replaceChildren();data.forEach(([key,label])=>{const opt=element('option','',label);opt.value=key;$(id).append(opt);});}$('unit-to').selectedIndex=1;updateConversion();}
function updateConversion(){const category=$('unit-category').value,from=$('unit-from').value,to=$('unit-to').value,raw=$('unit-value').value;
 if(!hasFiniteNumber(raw)){$('unit-result').textContent='Nilai belum valid';$('unit-message').textContent='Masukkan angka yang valid.';return;}
 try{const v=Number(raw),result=convert(v,category,from,to);const fromName=unitTable[category].find(x=>x[0]===from)[1],toName=unitTable[category].find(x=>x[0]===to)[1];$('unit-result').textContent=`${fmt(v)} ${fromName} = ${fmt(result)} ${toName}`;$('unit-message').textContent='Konversi berhasil.';}catch(e){$('unit-result').textContent='Konversi tidak dapat dilakukan';$('unit-message').textContent=e.message;}}
$('unit-category').addEventListener('change',renderUnitSelections);$('unit-from').addEventListener('change',updateConversion);$('unit-to').addEventListener('change',updateConversion);$('unit-value').addEventListener('input',updateConversion);$('unit-submit').addEventListener('click',updateConversion);
$('unit-swap').addEventListener('click',()=>{const from=$('unit-from').value;$('unit-from').value=$('unit-to').value;$('unit-to').value=from;updateConversion();});renderUnitSelections();

// Study Planner, synchronized to localStorage.
const TASK_KEY='aaip_tools_tasks_v1';let tasks=safeStorageRead(TASK_KEY).filter(t=>t&&typeof t.id==='string'&&typeof t.name==='string'&&typeof t.date==='string'&&typeof t.done==='boolean');
function renderTasks(){const list=$('task-list');list.replaceChildren();$('task-count').textContent=tasks.length;$('task-progress').textContent=`${tasks.filter(t=>t.done).length} selesai`;
 if(!tasks.length){list.append(emptyState('Belum ada kegiatan','Tambahkan kegiatan pertama untuk memulai.'));return;}
 for(const task of [...tasks].sort((a,b)=>a.date.localeCompare(b.date))){const row=element('article','item task-item'),check=element('button','task-check'+(task.done?' done':''),task.done?'✓':'');check.type='button';check.setAttribute('aria-label',task.done?'Batalkan selesai: '+task.name:'Tandai selesai: '+task.name);check.setAttribute('aria-pressed',String(task.done));check.addEventListener('click',()=>{task.done=!task.done;if(!safeStorageWrite(TASK_KEY,tasks)){$('planner-error').textContent='Penyimpanan tidak tersedia di browser ini.';}renderTasks();});
 const body=element('div','item-body'+(task.done?' completed':'')),title=element('h4','',task.name),date=element('p','',formatDate(task.date));body.append(title,date);
 const del=element('button','delete-btn','Hapus');del.type='button';del.setAttribute('aria-label','Hapus kegiatan '+task.name);del.addEventListener('click',()=>{tasks=tasks.filter(t=>t.id!==task.id);if(!safeStorageWrite(TASK_KEY,tasks))$('planner-error').textContent='Penyimpanan tidak tersedia di browser ini.';renderTasks();});row.append(check,body,del);list.append(row);}}
function formatDate(iso){const values=iso.split('-').map(Number);if(values.length!==3||!values.every(Number.isFinite))return iso;const date=new Date(values[0],values[1]-1,values[2]);return date.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'});}
$('planner-form').addEventListener('submit',e=>{e.preventDefault();$('planner-error').textContent='';const name=$('task-name').value.trim(),date=$('task-date').value;if(!name||!/^\d{4}-\d{2}-\d{2}$/.test(date)){$('planner-error').textContent='Isi nama kegiatan dan tanggal tenggat yang valid.';return;}
 tasks.push({id:newId(),name,date,done:false});if(!safeStorageWrite(TASK_KEY,tasks))$('planner-error').textContent='Kegiatan hanya tersimpan sementara. Penyimpanan browser tidak tersedia.';e.target.reset();renderTasks();});renderTasks();

// Weighted grade calculator.
const gradeIds=['grade-task','grade-mid','grade-final'],weightIds=['weight-task','weight-mid','weight-final'];
function readGrades(){const grade=gradeIds.map(id=>$(id).value),weight=weightIds.map(id=>$(id).value);if([...grade,...weight].some(v=>!hasFiniteNumber(v)))throw Error('Semua nilai dan bobot harus diisi dengan angka.');const g=grade.map(Number),w=weight.map(Number);if([...g,...w].some(n=>n<0||n>100))throw Error('Nilai dan bobot harus berada pada rentang 0–100.');if(Math.abs(w.reduce((a,b)=>a+b,0)-100)>1e-9)throw Error('Total bobot harus tepat 100%.');return g.reduce((sum,n,i)=>sum+n*w[i],0)/100;}
function updateWeight(){const values=weightIds.map(id=>$(id).value);$('weight-sum').textContent=values.every(hasFiniteNumber)?fmt(values.map(Number).reduce((a,b)=>a+b,0))+'%':'—';$('grade-result-box').hidden=true;$('grade-error').textContent='';}
[...gradeIds,...weightIds].forEach(id=>$(id).addEventListener('input',updateWeight));
$('grade-form').addEventListener('submit',e=>{e.preventDefault();$('grade-error').textContent='';$('grade-result-box').hidden=true;try{$('grade-result').textContent=fmt(Number(readGrades().toFixed(4)));$('grade-result-box').hidden=false;}catch(err){$('grade-error').textContent=err.message;}});

// Quick Notes: safe textContent only (never innerHTML).
const NOTES_KEY='aaip_tools_notes_v1';let notes=safeStorageRead(NOTES_KEY).filter(n=>n&&typeof n.id==='string'&&typeof n.title==='string'&&typeof n.body==='string');
function renderNotes(){const list=$('note-list');list.replaceChildren();$('note-count').textContent=String(notes.length);if(!notes.length){list.append(emptyState('Belum ada catatan','Tulis dan simpan catatan pertamamu.'));return;}
 for(const note of [...notes].reverse()){const article=element('article','note-card'),title=element('h4','',note.title),body=element('p','',note.body),bottom=element('div','note-bottom'),date=element('time','',new Date(note.created||Date.now()).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})),del=element('button','delete-btn','Hapus');del.type='button';del.setAttribute('aria-label','Hapus catatan '+note.title);del.addEventListener('click',()=>{notes=notes.filter(n=>n.id!==note.id);if(!safeStorageWrite(NOTES_KEY,notes))$('notes-error').textContent='Penyimpanan tidak tersedia di browser ini.';renderNotes();});bottom.append(date,del);article.append(title,body,bottom);list.append(article);}}
$('notes-form').addEventListener('submit',e=>{e.preventDefault();$('notes-error').textContent='';const title=$('note-title').value.trim(),body=$('note-body').value.trim();if(!title||!body){$('notes-error').textContent='Judul dan isi catatan tidak boleh kosong.';return;}
 notes.push({id:newId(),title,body,created:Date.now()});if(!safeStorageWrite(NOTES_KEY,notes))$('notes-error').textContent='Catatan hanya tersimpan sementara. Penyimpanan browser tidak tersedia.';e.target.reset();renderNotes();});renderNotes();
// Expose pure functions for automated tests without adding UI features.
if(typeof module!=='undefined'&&module.exports)module.exports={calculate,convert,readGrades};
