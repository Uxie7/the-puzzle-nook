const P=[['cottage','Cottage gate','Architecture'],['lake','Still lake at dawn','Nature'],['cats','Nap on the books','Animals'],['harbour','Harbour steps','Travel'],['florist','The flower shop','Flowers'],['winter','Snow day reading','Illustrations'],['bakery','Corner bakery','Architecture'],['cafe','Paris café','Travel'],['autumn','Autumn lane','Architecture'],['snow','Snowy evening village','Illustrations'],['greenhouse','Greenhouse blooms','Flowers'],['market','Market street','Travel'],['bookshop','Flower-covered bookshop','Architecture'],['lavender','Lavender farmhouse','Nature'],['bunnies','Blossom picnic','Animals'],['kittens','Butterfly chase','Animals'],['foxes','Fox den','Animals'],['puppies','Sleepy puppies','Animals'],['balloons','Balloon dream','Illustrations'],['archway','Garden archway','Flowers'],['seaside','Seaside garden','Flowers'],['village','Riverside village','Travel'],['paris','Paris morning','Travel'],['gate','Garden gate','Illustrations'],['woodland','Rainy woodland friends','Animals'],['flowershop','Little flower shop','Flowers'],['reading','Reading nook','Illustrations'],['marina','Lighthouse marina','Travel'],['horse','Horse in the cosmos','Animals'],['deer','Deer in the glade','Animals']];
const GRID={24:[6,4],48:[8,6],100:[10,10]},S=100,$=s=>document.querySelector(s),MULTI=document.body.dataset.page;
let db={saves:{},done:[],fav:[],recent:[]};
try{db={...db,...JSON.parse(localStorage.nook||'{}')}}catch(e){}
const store=()=>{try{localStorage.nook=JSON.stringify(db)}catch(e){}};
const grid=(n,a)=>{let b;for(let c=3;c<=n/3;c++)if(n%c===0){const s=Math.abs(Math.log(a*n/c/c));if(!b||s<=b[2]+1e-9)b=[c,n/c,s]}return b};
const ROOMS_LIVE=false; // set to true once the room server is deployed
const href=h=>MULTI?(h.split('-')[0].replace('home','index').replace('room','together'))+'.html#'+h:'#'+h;
const get=id=>P.find(p=>p[0]===id);
const card=([id,name,cat])=>`<div class="card"><a href="${href('play-'+id+'-24')}"><img loading="lazy" src="${ART[id]}" alt="${name}"></a><h3>${name}</h3><div class="row">${[[24,'Easy'],[48,'Medium'],[100,'Hard']].map(([n,d])=>`<a class="btn${db.saves[id+'-'+n+'-v2']?' on':''}" href="${href('play-'+id+'-'+n)}" title="${d}">${n}</a>`).join('')}<button class="fav" data-fav="${id}" aria-label="Save puzzle">${db.fav.includes(id)?'Saved':'Save'}</button></div></div>`;
const shelf=(t,ids,empty)=>`<h2>${t}</h2>`+(ids.length?`<div class="grid">${ids.map(i=>card(get(i))).join('')}</div>`:`<p>${empty} <a class="btn" href="${href('explore')}">Find a puzzle</a></p>`);
let cat='All',term='';
function list(){const l=P.filter(p=>(cat==='All'||p[2]===cat)&&p[1].toLowerCase().includes(term));$('#list').innerHTML=l.map(card).join('')||'<p>Nothing by that name. Try another word or category.</p>'}
function render(){
 const [v,id,n]=(location.hash.slice(1)||MULTI||'home').split('-'),app=$('#app');
 $('nav').innerHTML='<b><svg viewBox="10 5 96 90" width="26" height="26" aria-hidden="true"><path fill="#849878" d="M15 30h22c6 0 2-8 2-12a11 11 0 0 1 22 0c0 4-4 12 2 12h22v22c0 6 8 2 12 2a11 11 0 0 1 0 22c-4 0-12-4-12 2v14H15V70c0-6 8-2 12-2a11 11 0 0 0 0-22c-4 0-12 4-12-2z"/></svg>The Puzzle Nook</b>'+[['home','Home'],['explore','Explore'],['together','Puzzle Together'],['collection','My Collection']].map(([k,t])=>`<a class="${k===v?'on':''}" href="${href(k)}">${t}</a>`).join('');
 app.className='';stop();
 if(v==='room'&&ROOMS_LIVE)return join(id);
 if(v==='play'&&get(id)&&GRID[n])return play(id,+n);
 if(v==='explore'){app.innerHTML=`<h1>Explore</h1><div class="row" id="cats">${['All','Nature','Animals','Architecture','Flowers','Travel','Illustrations'].map(c=>`<button class="${c===cat?'on':''}" data-cat="${c}">${c}</button>`).join('')}<input id="q" placeholder="Search puzzles" value="${term.replace(/"/g,'')}"></div><br><div class="grid" id="list"></div>`;list();$('#q').oninput=e=>{term=e.target.value.toLowerCase();list()}}
 else if(v==='collection')app.innerHTML='<h1>My Collection</h1>'+shelf('Completed',db.done,'Finished puzzles hang here.')+shelf('Saved',db.fav,'Tap a heart to keep a puzzle.')+shelf('Recently played',db.recent,'Nothing yet.');
 else if(v==='together'||v==='room'){if(ROOMS_LIVE)lobby(app);else app.innerHTML=`<section class="hero"><div><h1>Puzzle Together is coming soon</h1><p>Private rooms where you and your friends solve the same puzzle. We’re still setting the table.</p><a class="btn go" href="${href('explore')}">Solve one now</a></div><img src="${ART.bunnies}" alt="Rabbits sharing a picnic under blossom"></section>`}
 else{const d=P[Math.floor(Date.now()/864e5)%P.length];
  app.innerHTML=`<section class="hero"><div><h1>Pull up a chair. Stay a while.</h1><p>Beautiful jigsaws, no timers, your own pace.</p><p><a class="btn go" href="${href('play-cottage-24')}">Play Cottage gate</a></p></div><img src="${ART.cottage}" alt="Cottage garden"></section>`+shelf('Today’s puzzle',[d[0]])+shelf('Browse the collections',P.map(p=>p[0]).filter(i=>i!==d[0]).slice(-6))+`<p><a class="btn go" href="${href('explore')}">See all ${P.length} puzzles</a></p>`+(db.recent.length?shelf('Recently played',db.recent.slice(0,3)):'')}
}
document.addEventListener('click',e=>{const t=e.target.dataset;
 if(t.fav){db.fav=db.fav.includes(t.fav)?db.fav.filter(x=>x!==t.fav):[t.fav,...db.fav];store();e.target.textContent=db.fav.includes(t.fav)?'Saved':'Save'}
 if(t.cat){cat=t.cat;document.querySelectorAll('[data-cat]').forEach(b=>b.classList.toggle('on',b===e.target));list()}});

let G=null,ro;
let room=null;
function stop(){ro&&ro.disconnect();G=null;if(room){room.ws.onclose=null;room.ws.close();room=null}}
async function lobby(app){
 app.innerHTML='<h1>Puzzle Together</h1><div id="lobby">Checking for the room server…</div>';
 const box=$('#lobby');
 try{if(!(await(await fetch('health')).json()).ok)throw 0}catch(e){box.textContent='Rooms aren’t available here. Start the server with “uvicorn server:app” and open the address it shows.';return}
 box.innerHTML=`<p>Pick a puzzle, then send your friend the link.</p><div class="row"><select class="btn" id="pz">${P.map(p=>`<option value="${p[0]}">${p[1]}</option>`).join('')}</select><select class="btn" id="size"><option>24</option><option>48</option><option>100</option></select><button class="on" id="make">Create room</button></div><p id="err"></p>`;
 $('#make').onclick=async()=>{try{const im=new Image();im.src=ART[$('#pz').value];await im.decode();const r=await fetch('rooms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({puzzle:$('#pz').value,n:+$('#size').value,aspect:im.width/im.height})});if(!r.ok)throw 0;const {code}=await r.json();location.hash='room-'+code}catch(e){$('#err').textContent='The room couldn’t be created. Try again.'}};
}
function join(code){
 const app=$('#app'),me=room={count:1,ws:new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws/'+encodeURIComponent(code))};
 app.innerHTML='<p>Joining the room…</p>';
 me.ws.onmessage=e=>{const m=JSON.parse(e.data);
  if(m.t==='players'){me.count=m.count;const w=$('#who');if(w)w.textContent=m.count+' here'}
  else if(m.t==='move')me.moved&&me.moved(m);
  else{me.ps=m.ps;if(me.started)me.apply&&me.apply(m.deny);else if(get(m.puzzle)&&GRID[m.n]){me.started=1;play(m.puzzle,m.n,me)}}};
 me.ws.onclose=()=>{app.className='';app.innerHTML=`<p>The room is closed or full, or the connection dropped.</p><button class="on" onclick="location.reload()">Try again</button> <a class="btn" href="${href('together')}">New room</a>`};
}
function rng(s){let h=7;for(const c of s)h=h*31+c.charCodeAt(0)|0;return()=>(h=Math.imul(h^h>>>15,2246822519)+1|0,(h>>>0)/2**32)}
function shape(sides){const p=new Path2D();p.moveTo(0,0);
 [[0,0,1,0],[S,0,0,1],[S,S,-1,0],[0,S,0,-1]].forEach(([x,y,dx,dy],i)=>{const s=sides[i],T=(u,v)=>[x+dx*u*S+dy*v*s*S,y+dy*u*S-dx*v*s*S],C=(a,b,c)=>p.bezierCurveTo(...T(...a),...T(...b),...T(...c));
  if(!s)return p.lineTo(...T(1,0));C([.35,0],[.42,.04],[.4,.1]);C([.3,.28],[.7,.28],[.6,.1]);C([.58,.04],[.65,0],[1,0])});
 p.closePath();return p}
function play(id,n,room){
 const key=id+'-'+n+'-v2',app=$('#app');let cols,rows,W,H,Sx,Sy;
 app.className='play';
 app.innerHTML=`<div class="row"><a class="btn" href="${href(room?'together':'explore')}">Leave</a>${room?`<span id="who">${room.count} here</span><button id="invite">Copy invite link</button>`:''}<h3 style="margin:0">${get(id)[1]}</h3><progress max="100" value="0"></progress><span id="pct"></span><button id="pan">Move view</button><button id="peek">Reference</button><button id="out" aria-label="Zoom out">−</button><button id="in" aria-label="Zoom in">+</button><button id="fit">Fit</button><button id="reset">Reset</button></div><div class="stage"><canvas></canvas><img id="ref" src="${ART[id]}" alt="Reference" hidden><div id="win" hidden><h3>All together</h3><a href="${href('collection')}">See it in My Collection</a></div></div>`;
 const cv=$('canvas'),cx=cv.getContext('2d'),img=new Image(),me={};G=me;
 db.recent=[id,...db.recent.filter(x=>x!==id)].slice(0,6);store();
 img.onerror=()=>{app.innerHTML='<p>That picture didn’t load. Reload the page to try again.</p>'};
 img.onload=()=>{if(G!==me)return;const ar=img.width/img.height;[cols,rows]=grid(n,ar);W=Math.sqrt(n*S*S*ar);H=W/ar;Sx=W/cols;Sy=H/rows;
  const R=rng(key),side=()=>R()<.5?-1:1,hz=[...Array(rows)].map(()=>[...Array(cols)].map(side)),vt=[...Array(rows)].map(()=>[...Array(cols)].map(side));
  const art=document.createElement('canvas');art.width=W*2;art.height=H*2;
  art.getContext('2d').drawImage(img,0,0,art.width,art.height);
  $('#ref').src=art.toDataURL('image/jpeg');
  const ps=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
   const path=new Path2D(),flat=shape([r?-hz[r-1][c]:0,c<cols-1?vt[r][c]:0,r<rows-1?hz[r][c]:0,c?-vt[r][c-1]:0]);path.addPath(flat,new DOMMatrix([Sx/S,0,0,Sy/S,0,0]));const b=document.createElement('canvas'),g=b.getContext('2d');
   b.width=(Sx+80)*2;b.height=(Sy+80)*2;g.scale(2,2);g.translate(40,40);g.save();g.clip(path);g.drawImage(art,-c*Sx,-r*Sy,W,H);g.restore();
   g.strokeStyle='rgba(60,40,30,.45)';g.lineWidth=1.5;g.stroke(path);
   ps.push({i:r*cols+c,r,c,path,b,g:r*cols+c,l:0})}
  let order=[...ps],z=1,ox=0,oy=0,drag=null,pts=new Map(),panning=false;
  const size=()=>{cv.width=cv.clientWidth*devicePixelRatio;cv.height=cv.clientHeight*devicePixelRatio};
  function scatter(){const tall=cv.clientHeight/cv.clientWidth,a=Math.min(1.8,Math.max(.6,tall)),slots=[];
   for(let y=-2500;y<H+2500;y+=Sy+50)for(let x=-2500;x<W+2500;x+=Sx+50)if(x<-Sx-30||x>W+30||y<-Sy-30||y>H+30)slots.push([x,y,Math.max(-x-Sx,x-W,0,Math.max(-y-Sy,y-H)/a)]);
   slots.sort((p,q)=>p[2]-q[2]);const s=slots.slice(0,n).sort(()=>Math.random()-.5);
   ps.forEach((p,i)=>Object.assign(p,{x:s[i][0],y:s[i][1],g:i,l:0}));order=[...ps].sort(()=>Math.random()-.5)}
  function fit(){const xs=ps.map(p=>p.x).concat(0,W-Sx),ys=ps.map(p=>p.y).concat(0,H-Sy),x0=Math.min(...xs)-35,y0=Math.min(...ys)-35,w=Math.max(...xs)+Sx+35-x0,h=Math.max(...ys)+Sy+35-y0;
   z=Math.min(cv.clientWidth/w,cv.clientHeight/h);ox=(cv.clientWidth-w*z)/2-x0*z;oy=(cv.clientHeight-h*z)/2-y0*z;draw()}
  function draw(){const d=devicePixelRatio;cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);cx.setTransform(z*d,0,0,z*d,ox*d,oy*d);
   cx.fillStyle='#fffaf2';cx.fillRect(0,0,W,H);cx.strokeStyle='#D99A9A';cx.lineWidth=3;cx.strokeRect(0,0,W,H);
   for(const p of [...order].sort((a,b)=>b.l-a.l))cx.drawImage(p.b,p.x-40,p.y-40,Sx+80,Sy+80)}
  function status(){const loose=new Set(ps.filter(p=>!p.l).map(p=>p.g)).size,v=Math.floor((n-loose)/n*100);$('progress').value=v;$('#pct').textContent=v+'%';
   $('#win').hidden=v<100;if(v===100&&!db.done.includes(id))db.done.unshift(id)}
  function save(){if(!room)db.saves[key]=ps.map(p=>[Math.round(p.x*10)/10,Math.round(p.y*10)/10,p.g,p.l]);status();store()}
  const send=m=>room.ws.readyState===1&&room.ws.send(JSON.stringify(m));let sent=0;
  const drop=()=>{if(room){const p=ps[drag.i];send({t:'drop',g:drag.g,i:drag.i,x:p.x,y:p.y,tol:14/z})}else{snap(drag.g);save()}};
  const move=(g,dx,dy)=>ps.forEach(p=>{if(p.g===g){p.x+=dx;p.y+=dy}});
  const lock=g=>ps.forEach(p=>{if(p.g===g){p.l=1;p.x=p.c*Sx;p.y=p.r*Sy}});
  function snap(g){const tol=Math.max(20,14/z);let again=true;
   while(again){again=false;
    for(const p of ps.filter(p=>p.g===g)){for(const q of ps){if(q.g===g||Math.abs(p.r-q.r)+Math.abs(p.c-q.c)!==1)continue;
      const dx=q.x-(q.c-p.c)*Sx-p.x,dy=q.y-(q.r-p.r)*Sy-p.y;
      if(Math.hypot(dx,dy)<tol){move(g,dx,dy);const locked=q.l,old=q.g;ps.forEach(t=>{if(t.g===old)t.g=g});if(locked)lock(g);again=true;break}}
     if(again)break}}
   const p=ps.find(p=>p.g===g);
   if(p.l||Math.hypot(p.x-p.c*Sx,p.y-p.r*Sy)<tol||ps.every(t=>t.g===g))lock(g)}
  const pos=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
  const zoom=(f,x=cv.clientWidth/2,y=cv.clientHeight/2)=>{const nz=Math.min(4,Math.max(.08,z*f));ox=x-(x-ox)*nz/z;oy=y-(y-oy)*nz/z;z=nz;draw()};
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);const [x,y]=pos(e);pts.set(e.pointerId,[x,y]);
   if(pts.size>1){if(drag&&drag.g!=null)drop();drag=null;return}
   const wx=(x-ox)/z,wy=(y-oy)/z;cx.setTransform(1,0,0,1,0,0);
   const top=[...order].reverse().filter(p=>!p.l),away=p=>Math.hypot(wx-p.x-Sx/2,wy-p.y-Sy/2),hit=top.find(p=>cx.isPointInPath(p.path,wx-p.x,wy-p.y))||top.filter(p=>away(p)<50+22/z).sort((a,b)=>away(a)-away(b))[0];
   if(hit&&!panning&&!e.button){drag={g:hit.g,i:hit.i};if(room)send({t:'grab',g:hit.g});order=order.filter(p=>p.g!==hit.g).concat(order.filter(p=>p.g===hit.g))}else drag=panning||e.button?{pan:1}:null;draw()};
  cv.onpointermove=e=>{if(!pts.has(e.pointerId))return;const old=pts.get(e.pointerId),now=pos(e);
   if(pts.size===2){const o=[...pts].find(a=>a[0]!==e.pointerId)[1],d0=Math.hypot(old[0]-o[0],old[1]-o[1]),d1=Math.hypot(now[0]-o[0],now[1]-o[1]);ox+=(now[0]-old[0])/2;oy+=(now[1]-old[1])/2;zoom(d1/(d0||1),(now[0]+o[0])/2,(now[1]+o[1])/2)}
   else if(drag){const dx=now[0]-old[0],dy=now[1]-old[1];if(drag.pan){ox+=dx;oy+=dy}else{move(drag.g,dx/z,dy/z);if(room&&Date.now()-sent>50){sent=Date.now();const p=ps[drag.i];send({t:'move',g:drag.g,i:drag.i,x:p.x,y:p.y})}}draw()}
   pts.set(e.pointerId,now)};
  cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);if(drag&&drag.g!=null){drop();draw()}drag=null};
  cv.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),...pos(e))};
  $('#in').onclick=()=>zoom(1.25);$('#out').onclick=()=>zoom(.8);$('#fit').onclick=fit;$('#pan').onclick=e=>{panning=!panning;e.target.classList.toggle('on',panning)};cv.oncontextmenu=e=>e.preventDefault();
  $('#peek').onclick=()=>{$('#ref').hidden=!$('#ref').hidden};
  let armed;$('#reset').onclick=e=>{const b=e.target;if(!armed){armed=1;b.textContent='Tap again to reset';setTimeout(()=>{armed=0;b.textContent='Reset'},2500);return}armed=0;b.textContent='Reset';scatter();save();fit()};
  if(room){$('#reset').hidden=true;
   $('#invite').onclick=e=>navigator.clipboard.writeText(location.href).then(()=>e.target.textContent='Copied',()=>e.target.textContent='Copy the address bar');
   room.apply=deny=>{if(deny!=null&&drag&&drag.g===deny)drag=null;const mine=drag&&drag.g;ps.forEach((p,i)=>{if(mine==null||p.g!==mine)[p.x,p.y,p.g,p.l]=room.ps[i]});status();store();draw()};
   room.moved=m=>{move(m.g,m.dx,m.dy);draw()}}
  size();const s=room?room.ps:db.saves[key];
  if(s&&s.length===n)ps.forEach((p,i)=>[p.x,p.y,p.g,p.l]=s[i]);else scatter();
  status();fit();let lw=cv.clientWidth;ro=new ResizeObserver(()=>{const w=cv.clientWidth;size();Math.abs(w-lw)>80?fit():draw();lw=w});ro.observe(cv);
  window.nook={ps,cell:[Sx,Sy],view:()=>[z,ox,oy]}};
 img.src=ART[id];
}
addEventListener('hashchange',render);render();
