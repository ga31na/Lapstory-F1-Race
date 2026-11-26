const drivers = [
  { code:'VER', name:'Max Verstappen', team:'ORACLE RED BULL', color:'#3671c6', tyre:'soft', gap:'LEADER', speed:286 },
  { code:'LEC', name:'Charles Leclerc', team:'SCUDERIA FERRARI', color:'#e8002d', tyre:'medium', gap:'+ 1.248', speed:291 },
  { code:'NOR', name:'Lando Norris', team:'MCLAREN', color:'#ff8000', tyre:'medium', gap:'+ 3.826', speed:278 },
  { code:'SAI', name:'Carlos Sainz', team:'SCUDERIA FERRARI', color:'#e8002d', tyre:'hard', gap:'+ 8.110', speed:283 },
  { code:'PIA', name:'Oscar Piastri', team:'MCLAREN', color:'#ff8000', tyre:'hard', gap:'+ 12.465', speed:274 },
  { code:'HAM', name:'Lewis Hamilton', team:'MERCEDES', color:'#27f4d2', tyre:'medium', gap:'+ 18.028', speed:279 },
  { code:'RUS', name:'George Russell', team:'MERCEDES', color:'#27f4d2', tyre:'hard', gap:'+ 23.170', speed:276 },
  { code:'PER', name:'Sergio Perez', team:'ORACLE RED BULL', color:'#3671c6', tyre:'soft', gap:'+ 28.455', speed:281 },
  { code:'ALO', name:'Fernando Alonso', team:'ASTON MARTIN', color:'#229971', tyre:'medium', gap:'+ 32.041', speed:269 },
  { code:'STR', name:'Lance Stroll', team:'ASTON MARTIN', color:'#229971', tyre:'hard', gap:'+ 40.182', speed:266 },
  { code:'GAS', name:'Pierre Gasly', team:'ALPINE', color:'#ff87bc', tyre:'soft', gap:'+ 48.050', speed:271 },
  { code:'OCO', name:'Esteban Ocon', team:'ALPINE', color:'#ff87bc', tyre:'medium', gap:'+ 54.300', speed:268 }
];
const list = document.querySelector('#driverList');
const carGroup = document.querySelector('#cars');
let selected = 0, progress = .54, playing = true, speed = 1, last = performance.now(), telemetryMode = 'SPEED';
let sortMode = 'position';
let lastFeedSignature = '';
const timeline = document.querySelector('#timeline');
const track = document.querySelector('#trackLine');
const pathLength = track.getTotalLength();
const REPLAY_DURATION_SECONDS = 2 * 60 * 60 + 23 * 60 + 15.554;
let currentMode='race',raceWasPlaying=false,qualProgress=0,qualPlaying=false,qualChannel='speed';
const qualTrack=document.querySelector('#qualTrackProgress'),qualTrackLength=qualTrack.getTotalLength();
const qualDrivers={
  VER:{lap:70.864,sectors:[18.204,27.118,25.542],top:289},
  LEC:{lap:70.270,sectors:[18.052,26.733,25.485],top:287},
  NOR:{lap:70.638,sectors:[18.190,26.948,25.500],top:284},
  HAM:{lap:70.374,sectors:[18.116,26.901,25.357],top:281}
};
const raceEvents = [
  { time:1928, icon:'⚠', tone:'red', title:'INCIDENT', message:'Car 18 stopped at Turn 5', place:'TURN 5' },
  { time:3373, icon:'●', tone:'green', title:'GREEN FLAG', message:'Track clear, green flag', place:'SECTOR 3' },
  { time:4722, icon:'⚑', tone:'yellow', title:'YELLOW FLAG', message:'Yellow flag in Sector 1', place:'TURN 1' },
  { time:5480, icon:'SC', tone:'yellow', title:'SAFETY CAR', message:'Safety car deployed', place:'TRACK' },
  { time:5645, icon:'●', tone:'green', title:'SAFETY CAR IN', message:'Safety car returning to pits', place:'PIT ENTRY' }
];

drivers.forEach((d,i)=>{
  const g=document.createElementNS('http://www.w3.org/2000/svg','g'); g.setAttribute('class','car'); g.innerHTML=`<circle r="7" fill="${d.color}"/><text>${d.code.slice(0,1)}</text>`; g.addEventListener('click',()=>selectDriver(i)); carGroup.append(g); d.node=g;
});
function numericGap(driver){return driver.gap==='LEADER'?0:Number.parseFloat(driver.gap.replace(/[^0-9.]/g,''))||0}
function renderDriverList(){
  const ordered=[...drivers];
  if(sortMode==='speed')ordered.sort((a,b)=>b.speed-a.speed);
  if(sortMode==='gap')ordered.sort((a,b)=>numericGap(a)-numericGap(b));
  list.replaceChildren();
  ordered.forEach((d,position)=>{
    const driverIndex=drivers.indexOf(d);const row=document.createElement('div');row.className='driver-row'+(driverIndex===selected?' selected':'');row.dataset.index=driverIndex;
    row.innerHTML=`<span class="position">${String(position+1).padStart(2,'0')}</span><i class="team-color" style="background:${d.color}"></i><span class="driver-name">${d.code}<small>${d.name.toUpperCase()}</small></span><span class="driver-data"><span class="tyre ${d.tyre}"></span>${d.gap}<small>${d.speed} KM/H</small></span>`;
    row.addEventListener('click',()=>selectDriver(driverIndex));list.append(row);
  });
  document.querySelector('#sortLabel').innerHTML=sortMode==='position'?'POS <b>DRIVER</b>':sortMode==='speed'?'SPEED <b>DRIVER</b>':'GAP <b>DRIVER</b>';
}
function selectDriver(i){selected=i;document.querySelectorAll('.driver-row').forEach(r=>r.classList.toggle('selected',Number(r.dataset.index)===i));document.querySelector('#selectedName').textContent=drivers[i].code;updateTelemetry()}
function formatRaceTime(seconds){const h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60),s=Math.floor(seconds%60);return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`}
function updateRaceEvents(elapsed){
  const feed=document.querySelector('#eventFeed');const visible=raceEvents.filter(event=>event.time<=elapsed).sort((a,b)=>b.time-a.time);const expanded=feed.classList.contains('expanded');const signature=`${expanded}:${visible.map(event=>event.time).join(',')}`;
  if(signature!==lastFeedSignature){lastFeedSignature=signature;const shown=expanded?visible:visible.slice(0,3);feed.innerHTML=shown.length?shown.map(event=>`<div class="feed-item"><time>${formatRaceTime(event.time)}</time><span class="flag ${event.tone}">${event.icon}</span><strong>${event.title}</strong><span>${event.message}</span><small>${event.place}</small></div>`).join(''):'<div class="empty-feed">No race-control messages yet</div>'}
  const deployed=elapsed>=raceEvents[3].time&&elapsed<raceEvents[4].time;const safetyCar=document.querySelector('#safetyCar');
  if(deployed){const offset=(progress*78+0.012)%1;const pt=track.getPointAtLength(offset*pathLength);safetyCar.setAttribute('transform',`translate(${pt.x} ${pt.y})`);safetyCar.style.display='block'}else safetyCar.style.display='none';
}
function telemetryValue(x){
  const lapFraction=((x%1)+1)%1;
  const braking=[.22,.48,.72].map((point,index)=>Math.max(0,1-Math.abs(lapFraction-point-(selected%3-1)*.008)/.045)*(0.75+(index%2)*.18));
  const brake=Math.max(0,...braking);
  if(telemetryMode==='THROTTLE'){
    const baseline=0.08+0.84*Math.max(0,Math.sin(lapFraction*12.5+selected*.47));
    return Math.max(.03,Math.min(.98,baseline*(1-brake*.88)));
  }
  if(telemetryMode==='BRAKE')return Math.max(.025,brake);
  const v=0.30+0.54*Math.abs(Math.sin(lapFraction*9.6+selected*.32))+.12*Math.sin(lapFraction*31+selected);
  const smoothedSpeed=v*(1-brake*.52);
  return Math.max(.12,Math.min(.94,smoothedSpeed));
}
function telemetryChartY(x){
  const samplePosition=Math.max(0,Math.min(1,x))*70;
  const leftIndex=Math.floor(samplePosition),rightIndex=Math.min(70,leftIndex+1),blend=samplePosition-leftIndex;
  const leftY=150-telemetryValue(leftIndex/70)*130,rightY=150-telemetryValue(rightIndex/70)*130;
  return leftY+(rightY-leftY)*blend;
}
function updateTelemetry(){
  const values=[];for(let i=0;i<=70;i++){const x=i/70;values.push([x*700,150-telemetryValue(x)*130]);}
  const line='M'+values.map(p=>p.map(n=>n.toFixed(1)).join(',')).join(' L');document.querySelector('#chartLine').setAttribute('d',line);document.querySelector('#chartArea').setAttribute('d',`${line} L700,150 L0,150 Z`);
  const driver=drivers[selected],gapSeconds=numericGap(driver);
  const lapProgress=((progress*78-gapSeconds/90+selected*.0007)%1+1)%1;
  const x=lapProgress*700;const y=telemetryChartY(lapProgress);
  document.querySelector('#chartCursor').setAttribute('x1',x);document.querySelector('#chartCursor').setAttribute('x2',x);document.querySelector('#chartDot').setAttribute('cx',x);document.querySelector('#chartDot').setAttribute('cy',y);
}
function qualSample(x,driver,lap,channel){
  const shift=drivers.findIndex(item=>item.code===driver)*.24+(lap===2?.12:0);
  const braking=[.075,.19,.34,.49,.66,.82,.94].map((p,i)=>Math.max(0,1-Math.abs(x-p-shift*.008)/(.022+(i%2)*.006))*(.68+(i%3)*.09));
  const brake=Math.max(.015,...braking);
  const throttle=Math.max(.04,Math.min(.99,.94-brake*.92+.06*Math.sin(x*42+shift)));
  const speed=Math.max(.22,Math.min(.99,.34+.57*Math.abs(Math.sin(x*7.8+shift))-.18*brake));
  if(channel==='brake')return brake;
  if(channel==='throttle')return throttle;
  if(channel==='gear')return Math.max(0,Math.min(1,(Math.round(1+speed*7)-1)/7));
  return speed;
}
function qualPath(channel,driver,lap){
  const points=[];for(let i=0;i<=90;i++){const x=i/90;points.push([x*700,195-qualSample(x,driver,lap,channel)*170]);}
  return 'M'+points.map(point=>point.map(n=>n.toFixed(1)).join(',')).join(' L');
}
function renderQualifying(){
  const driver=document.querySelector('#qualDriver').value,lap=Number(document.querySelector('#qualLap').value),data=qualDrivers[driver],lapTime=data.lap+(lap===2?.186:0);
  document.querySelector('#qualLapTime').textContent=`1:${lapTime.toFixed(3).padStart(6,'0')}`;
  document.querySelector('#qualS1').textContent=(data.sectors[0]+(lap===2?.042:0)).toFixed(3);document.querySelector('#qualS2').textContent=(data.sectors[1]+(lap===2?.081:0)).toFixed(3);document.querySelector('#qualS3').textContent=(data.sectors[2]+(lap===2?.063:0)).toFixed(3);document.querySelector('#qualTopSpeed').innerHTML=`${data.top-(lap===2?2:0)} <i>KM/H</i>`;
  document.querySelector('#qualLine').setAttribute('d',qualPath(qualChannel,driver,lap));const area=document.querySelector('#qualArea');area.setAttribute('d',`${qualPath(qualChannel,driver,lap)} L700,195 L0,195 Z`);
  const compare=document.querySelector('#qualCompareLine');compare.hidden=!document.querySelector('#compareLap').checked;if(!compare.hidden)compare.setAttribute('d',qualPath(qualChannel,driver,lap===1?2:1));
  const x=qualProgress*700,y=195-qualSample(qualProgress,driver,lap,qualChannel)*170;document.querySelector('#qualCursor').setAttribute('x1',x);document.querySelector('#qualCursor').setAttribute('x2',x);document.querySelector('#qualDot').setAttribute('cx',x);document.querySelector('#qualDot').setAttribute('cy',y);
  const distance=qualProgress*3.337;document.querySelector('#qualDistance').textContent=`${distance.toFixed(2)} KM`;
  const point=qualTrack.getPointAtLength(qualProgress*qualTrackLength);document.querySelector('#qualCar').setAttribute('cx',point.x);document.querySelector('#qualCar').setAttribute('cy',point.y);qualTrack.style.strokeDashoffset=String(100-qualProgress*100);
  document.querySelector('#qualSeek').value=String(Math.round(qualProgress*100));document.querySelector('#qualSeek').style.background=`linear-gradient(90deg,var(--red) ${qualProgress*100}%,#394149 ${qualProgress*100}%)`;
  const corners=[[.06,'SAINTE DÉVOTE'],[.21,'CASINO'],[.40,'FAIRMONT'],[.57,'TUNNEL'],[.70,'NOUVELLE CHICANE'],[.82,'TABAC'],[.94,'RASCASSE']];const corner=corners.find(([at])=>qualProgress<=at);document.querySelector('#qualCorner').textContent=corner?corner[1]:'START / FINISH';
  document.querySelector('#qualDelta').innerHTML=document.querySelector('#compareLap').checked?(lap===1?'PREVIOUS LAP DELTA&nbsp; +0.186s':'BEST LAP DELTA&nbsp; −0.186s'):'LAP DELTA&nbsp; —';
}
function render(){
  drivers.forEach((d,i)=>{const gapSeconds=Number.parseFloat(d.gap.replace(/[^0-9.]/g,''))||0;let offset=(progress*78-gapSeconds/90+i*.0007)%1;if(offset<0)offset+=1;let pt=track.getPointAtLength(offset*pathLength);d.node.setAttribute('transform',`translate(${pt.x} ${pt.y})`);});
  const lap= Math.min(78,Math.floor(1+progress*78));document.querySelector('#lapLabel').textContent=`LAP ${lap} / 78`;
  const elapsed=progress*REPLAY_DURATION_SECONDS;const hours=Math.floor(elapsed/3600);const mins=Math.floor((elapsed%3600)/60);const sec=Math.floor(elapsed%60);const tenth=Math.floor((elapsed%1)*10);document.querySelector('#clock').textContent=`${String(hours).padStart(2,'0')}:${String(mins).padStart(2,'0')}:${String(sec).padStart(2,'0')}.${tenth}`;
  timeline.value=progress*100;timeline.style.background=`linear-gradient(90deg,var(--red) ${progress*100}%,#394149 ${progress*100}%)`;updateTelemetry();updateRaceEvents(elapsed);
}
function tick(now){const dt=Math.min((now-last)/1000,.1);last=now;if(currentMode==='race'&&playing){progress+=dt*speed/REPLAY_DURATION_SECONDS;if(progress>=1)progress=0;render()}if(currentMode==='qualifying'&&qualPlaying){qualProgress+=dt*speed/90;if(qualProgress>=1){qualProgress=0;qualPlaying=false;document.querySelector('#qualPlayBtn').textContent='▶'}renderQualifying()}requestAnimationFrame(tick)}
document.querySelector('#playBtn').addEventListener('click',e=>{playing=!playing;e.currentTarget.textContent=playing?'Ⅱ':'▶';e.currentTarget.setAttribute('aria-label',playing?'Pause replay':'Resume replay')});
timeline.addEventListener('input',()=>{progress=timeline.value/100;render()});
document.querySelector('#backBtn').addEventListener('click',()=>{progress=Math.max(0,progress-5/REPLAY_DURATION_SECONDS);render()});
document.querySelector('#forwardBtn').addEventListener('click',()=>{progress=Math.min(1,progress+5/REPLAY_DURATION_SECONDS);render()});
document.querySelector('#speedSelect').addEventListener('change',e=>{speed=Number(e.currentTarget.value)});
document.querySelectorAll('.mode-tab').forEach(button=>button.addEventListener('click',()=>{
  const next=button.dataset.mode;if(next===currentMode)return;
  document.querySelectorAll('.mode-tab').forEach(tab=>tab.classList.toggle('active',tab===button));
  const raceView=document.querySelector('#raceView'),raceExtras=document.querySelector('#raceExtras'),qualView=document.querySelector('#qualifyingView');
  if(next==='qualifying'){raceWasPlaying=playing;playing=false;currentMode='qualifying';raceView.hidden=true;raceExtras.hidden=true;qualView.hidden=false;document.querySelector('#sessionBadge').innerHTML='<span>●</span> QUALIFYING <b>·</b> SIMULATED Q3';renderQualifying()}
  else{qualPlaying=false;document.querySelector('#qualPlayBtn').textContent='▶';currentMode='race';qualView.hidden=true;raceView.hidden=false;raceExtras.hidden=false;playing=raceWasPlaying;document.querySelector('#sessionBadge').innerHTML='<span>●</span> DEMO MODEL <b>·</b> 78 LAPS';render()}
}));
document.querySelector('#qualDriver').addEventListener('change',renderQualifying);
document.querySelector('#qualLap').addEventListener('change',renderQualifying);
document.querySelectorAll('.qual-tabs button').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('.qual-tabs button').forEach(tab=>tab.classList.toggle('active',tab===button));qualChannel=button.dataset.channel;
  document.querySelector('#qualUnit').textContent=qualChannel==='speed'?'KM/H':qualChannel==='gear'?'GEAR · 1–8':'%';renderQualifying();
}));
document.querySelector('#compareLap').addEventListener('change',renderQualifying);
document.querySelector('#qualSeek').addEventListener('input',e=>{qualProgress=Number(e.currentTarget.value)/100;renderQualifying()});
document.querySelector('#qualPlayBtn').addEventListener('click',e=>{qualPlaying=!qualPlaying;if(qualProgress>=1)qualProgress=0;e.currentTarget.textContent=qualPlaying?'Ⅱ':'▶';e.currentTarget.setAttribute('aria-label',qualPlaying?'Pause qualifying lap':'Play qualifying lap')});
document.querySelector('#fullscreenBtn').addEventListener('click',()=>{const el=document.querySelector('.track-card');if(!document.fullscreenElement)el.requestFullscreen?.();else document.exitFullscreen?.()});
document.querySelector('#cameraBtn').addEventListener('click',e=>{document.querySelector('.track-wrap').classList.toggle('wide-view');e.currentTarget.textContent=e.currentTarget.textContent.includes('TRACK')?'⊕  FOCUS VIEW':'⌖  TRACK VIEW'});
document.querySelectorAll('.tabs button').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.tabs button').forEach(b=>b.classList.remove('active'));btn.classList.add('active');telemetryMode=btn.textContent;document.querySelector('.chart-head span').textContent=telemetryMode==='SPEED'?'KM/H':telemetryMode==='THROTTLE'?'% THROTTLE':'% BRAKE';updateTelemetry()}));
const leaderMenu=document.querySelector('#leaderMenu');const leaderMenuBtn=document.querySelector('#leaderMenuBtn');
leaderMenuBtn.addEventListener('click',()=>{leaderMenu.hidden=!leaderMenu.hidden;leaderMenuBtn.setAttribute('aria-expanded',String(!leaderMenu.hidden))});
leaderMenu.querySelectorAll('[data-sort]').forEach(button=>button.addEventListener('click',()=>{sortMode=button.dataset.sort;renderDriverList();leaderMenu.hidden=true;leaderMenuBtn.setAttribute('aria-expanded','false')}));
document.addEventListener('click',e=>{if(!e.target.closest('.menu-anchor')){leaderMenu.hidden=true;leaderMenuBtn.setAttribute('aria-expanded','false')}});
const settingsDialog=document.querySelector('#settingsDialog');
document.querySelector('#settingsBtn').addEventListener('click',()=>settingsDialog.showModal());
document.querySelector('#driverTagsToggle').addEventListener('change',e=>carGroup.classList.toggle('hide-driver-tags',!e.currentTarget.checked));
document.querySelector('#drsToggle').addEventListener('change',e=>document.querySelector('.drs').classList.toggle('hidden',!e.currentTarget.checked));
document.querySelector('#allMessagesBtn').addEventListener('click',e=>{const feed=document.querySelector('#eventFeed');const expanded=feed.classList.toggle('expanded');e.currentTarget.setAttribute('aria-expanded',String(expanded));e.currentTarget.textContent=expanded?'LATEST MESSAGES ↗':'ALL MESSAGES ↗';render()});
document.addEventListener('keydown',e=>{if(['INPUT','BUTTON','SELECT'].includes(document.activeElement.tagName))return;if(e.code==='Space'){e.preventDefault();if(currentMode==='race')document.querySelector('#playBtn').click();else document.querySelector('#qualPlayBtn').click()}if(e.key==='ArrowLeft'){if(currentMode==='race'){progress=Math.max(0,progress-.02);render()}else{qualProgress=Math.max(0,qualProgress-.02);renderQualifying()}}if(e.key==='ArrowRight'){if(currentMode==='race'){progress=Math.min(1,progress+.02);render()}else{qualProgress=Math.min(1,qualProgress+.02);renderQualifying()}}});
renderDriverList();render();renderQualifying();requestAnimationFrame(tick);

