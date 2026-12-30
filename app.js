const $=s=>document.querySelector(s);let expr='',deg=true,history=[];
function render(){ $('#expression').textContent=expr||'0';$('#mode').textContent=deg?'DEG':'RAD';preview(); }
function toast(s){$('#toast').textContent=s;$('#toast').classList.add('show');setTimeout(()=>$('#toast').classList.remove('show'),1800)}
function append(v){expr+=v;render()}
function calc(input){let t=input.replaceAll('×','*').replaceAll('÷','/').replaceAll('−','-').replaceAll('π','pi');let i=0;
const ws=()=>{while(/\s/.test(t[i]||''))i++}, eat=c=>{ws();if(t[i]===c){i++;return true}return false};
function atom(){ws();if(eat('+'))return atom();if(eat('-'))return-atom();if(eat('(')){let x=add();if(!eat(')'))throw Error('Missing )');return x}
let m=t.slice(i).match(/^(\d*\.?\d+(?:e[+-]?\d+)?)/i);if(m){i+=m[0].length;return +m[0]}
m=t.slice(i).match(/^(sin|cos|tan|sqrt|log|ln|pi|e)/i);if(m){i+=m[0].length;let n=m[0].toLowerCase();if(n==='pi')return Math.PI;if(n==='e')return Math.E;if(!eat('('))throw Error('Use brackets');let x=add();if(!eat(')'))throw Error('Missing )');if(n==='sqrt')return Math.sqrt(x);if(n==='log')return Math.log10(x);if(n==='ln')return Math.log(x);let a=deg?x*Math.PI/180:x;return Math[n](a)}throw Error('Check expression')}
function power(){let x=atom();while(eat('%'))x/=100;if(eat('^'))x=Math.pow(x,power());return x}
function mul(){let x=power();while(true){if(eat('*'))x*=power();else if(eat('/'))x/=power();else break}return x}
function add(){let x=mul();while(true){if(eat('+'))x+=mul();else if(eat('-'))x-=mul();else break}return x}
let v=add();ws();if(i<t.length||!Number.isFinite(v))throw Error('Math error');return Number(v.toPrecision(12)).toString()}
function preview(){try{$('#result').textContent=expr?calc(expr):'0';$('#status').textContent=expr?'PREVIEW':'READY'}catch{$('#result').textContent='—';$('#status').textContent='ENTER EXPRESSION'}}
function equal(){if(!expr)return;try{let old=expr,ans=calc(expr);expr=ans;$('#result').textContent=ans;$('#status').textContent='COMPLETE';history.unshift([old,ans]);history=history.slice(0,10);showHistory();}catch(e){$('#status').textContent='ERROR';$('#result').textContent=e.message}}
$('.keys').addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;let a=b.dataset.a,v=b.dataset.v;if(a==='clear')expr='';else if(a==='del')expr=expr.slice(0,-1);else if(a==='equal')return equal();else if(a==='sign')expr+='-';else if(v)expr+=v;render()});
$('#angle').addEventListener('click',e=>{deg=!deg;e.target.textContent='Angle: '+(deg?'Degrees':'Radians');render()});
$('#theme').onclick=()=>document.body.classList.toggle('light');
$('#historyToggle').onclick=()=>$('#history').classList.toggle('open');
function showHistory(){let box=$('#historyItems');box.innerHTML='';if(!history.length){box.textContent='No calculations yet.';return}history.forEach(([x,y])=>{let row=document.createElement('div');row.className='history-item';let s=document.createElement('span');s.textContent=x;let b=document.createElement('button');b.textContent='= '+y;b.onclick=()=>{expr=y;render();$('#history').classList.remove('open')};row.append(s,b);box.append(row)})}
$('#clearHistory').onclick=()=>{history=[];showHistory()};
document.addEventListener('keydown',e=>{if(/^[0-9.]$/.test(e.key))append(e.key);else if(['+','-','(',')','%'].includes(e.key))append(e.key);else if(e.key==='*')append('×');else if(e.key==='/'){e.preventDefault();append('÷')}else if(e.key==='Enter'||e.key==='='){e.preventDefault();equal()}else if(e.key==='Backspace'){expr=expr.slice(0,-1);render()}else if(e.key==='Escape'){expr='';render()}});
$('#year').textContent=new Date().getFullYear();showHistory();render();
let promptEvent;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;$('#install').hidden=false});
$('#install').onclick=async()=>{if(promptEvent){promptEvent.prompt();await promptEvent.userChoice;promptEvent=null;$('#install').hidden=true}else toast('Open browser menu and choose Install app / Add to Home screen')};
if('serviceWorker'in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{}));