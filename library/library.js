(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const apps=[
{id:'studio',name:'BroCode Studio',accent:'#d8b46c',mark:'B✳',nav:['Overview','Services','Projects','Insights']},
{id:'one',name:'ONE',accent:'#a78bfa',mark:'O',nav:['Workspace','Partitions','Documents','Guests']},
{id:'gaia',name:'GAIA',accent:'#55d6a5',mark:'G',nav:['Command','Signals','Policies','Audit']},
{id:'lead',name:'LeadForge',accent:'#72a6ff',mark:'L',nav:['Pipeline','Leads','Campaigns','Analytics']},
{id:'apply',name:'ApplyOS',accent:'#56c9e9',mark:'A',nav:['Matches','Vacancies','Candidates','Reports']},
{id:'fx',name:'FX Engine',accent:'#e8b45b',mark:'FX',nav:['Terminal','Research','Risk','Telemetry']}
];
const symbols=[
['spark','Spark','Core','✦','M12 2L14.8 9.2 22 12 14.8 14.8 12 22 9.2 14.8 2 12 9.2 9.2Z'],
['home','Home','Core','⌂','M3 11L12 3 21 11V21H14V14H10V21H3Z'],
['grid','Grid','Core','▦','M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z'],
['search','Search','Core','⌕','M10 3A7 7 0 1 0 10 17A7 7 0 1 0 10 3M15 15L21 21'],
['layers','Layers','Core','◈','M12 2L22 8 12 14 2 8ZM2 13L12 19 22 13M2 18L12 24 22 18'],
['settings','Settings','Core','⚙','M12 3V6M12 18V21M3 12H6M18 12H21M5.6 5.6L7.7 7.7M16.3 16.3L18.4 18.4M18.4 5.6L16.3 7.7M7.7 16.3L5.6 18.4M12 8A4 4 0 1 0 12 16A4 4 0 1 0 12 8'],
['one','ONE mark','Product','O','M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3M12 7V17M7 12H17'],
['gaia','GAIA orb','Product','◎','M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3M3 12H21M12 3C16 7 16 17 12 21M12 3C8 7 8 17 12 21'],
['lead','LeadForge','Product','↗','M4 18L10 12 14 15 21 6M15 6H21V12'],
['apply','ApplyOS','Product','⌖','M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3M12 8V16M8 12H16'],
['fx','FX Engine','Product','⌁','M3 18L8 12 12 15 19 6M15 6H19V10'],
['check','Success','Actions','✓','M4 12L9 17 20 6'],
['alert','Alert','Actions','!','M12 3L22 21H2ZM12 9V14M12 18V18.1'],
['close','Close','Actions','×','M5 5L19 19M19 5L5 19'],
['plus','Add','Actions','+','M12 4V20M4 12H20'],
['arrow','Arrow','Actions','→','M4 12H20M13 5L20 12 13 19'],
['mail','Mail','Communication','✉','M3 5H21V19H3ZM3 6L12 13 21 6'],
['inbox','Inbox','Communication','📥','M3 5H21V20H3ZM3 11H8L10 14H14L16 11H21'],
['bell','Notification','Communication','♧','M18 10A6 6 0 0 0 6 10C6 17 3 17 3 19H21C21 17 18 17 18 10M10 22H14'],
['chat','Chat','Communication','▤','M3 4H21V17H10L5 21V17H3Z'],
['user','User','Communication','◉','M12 12A4 4 0 1 0 12 4A4 4 0 1 0 12 12M4 21C4 17 7 15 12 15S20 17 20 21'],
['file','File','Files','▧','M6 2H15L20 7V22H6ZM15 2V8H20M9 13H17M9 17H17'],
['folder','Folder','Files','▱','M2 6H10L12 9H22V20H2Z'],
['upload','Upload','Files','⇧','M12 16V3M7 8L12 3 17 8M4 16V21H20V16'],
['download','Download','Files','⇩','M12 3V16M7 11L12 16 17 11M4 20H20'],
['lock','Lock','Actions','▣','M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10'],
['shield','Shield','Actions','⬡','M12 2L21 6V12C21 17 17 20 12 22 7 20 3 17 3 12V6Z'],
['chart','Analytics','Core','⌁','M3 20V12H7V20ZM10 20V5H14V20ZM17 20V9H21V20Z'],
['calendar','Calendar','Core','▦','M4 5H20V21H4ZM8 2V8M16 2V8M4 10H20'],
['clock','History','Core','◷','M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3M12 7V12L16 14'],
['cloud','Cloud','Core','☁','M6 18A5 5 0 1 1 7 8A6 6 0 0 1 19 10A4 4 0 0 1 18 18Z'],
['code','Code','Core','‹/›','M8 6L3 12 8 18M16 6L21 12 16 18M14 4L10 20'],
['database','Database','Core','▤','M4 6C4 2 20 2 20 6V18C20 22 4 22 4 18ZM4 6C4 10 20 10 20 6M4 12C4 16 20 16 20 12'],
['rocket','Launch','Actions','🚀','M12 2C17 4 20 8 20 14L14 20C8 20 4 17 2 12ZM12 12L20 4M6 18L3 21'],
['heart','Favourite','Core','♡','M12 21S3 15 3 9A5 5 0 0 1 12 6A5 5 0 0 1 21 9C21 15 12 21 12 21Z'],
['star','Star','Core','☆','M12 2L15 9H22L16.5 14L18.5 21L12 17L5.5 21L7.5 14L2 9H9Z'],
['filter','Filter','Core','▽','M3 4H21L14 12V20L10 18V12Z'],
['menu','Menu','Core','☰','M3 6H21M3 12H21M3 18H21'],
['refresh','Refresh','Actions','↻','M20 7V3L17 6A9 9 0 1 0 21 13M20 7H16'],
['globe','Global','Core','◎','M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3M3 12H21M12 3C16 7 16 17 12 21M12 3C8 7 8 17 12 21'],
['wallet','Wallet','Core','▣','M3 6H20V21H3ZM3 6L17 3V6M15 13H21V17H15Z']
];
const packs=[
['coreline','Coreline','A precise, quiet product language'],
['monogram','Monogram','Geometric and editorial'],
['orbit','Orbit','Circular, connected and fluid'],
['blueprint','Blueprint','Technical, measured and structured'],
['organic','Organic','Warm, human and expressive'],
['pixelcraft','Pixelcraft','Digital, modular and nostalgic'],
['emoji','Living Emoji','Original character art with semantic reactions'],
['glasshouse','Glasshouse','Translucent glass, soft refraction and depth'],
['chrome','Chrome','Polished metallic surfaces and precision highlights'],
['inkprint','Inkprint','Bold editorial ink, print grain and stamp edges'],
['botanical','Botanical','Organic contours, leaf forms and natural colour'],
['memphis','Memphis','Playful geometry, expressive shapes and pop colour'],
['wireframe','Wireframe','Technical construction lines and schematic detail'],
['holographic','Holographic','Iridescent gradients and spectral edges']
];
const treatments=[['outline','Outline'],['solid','Solid'],['duotone','Duotone'],['rounded','Rounded 3D'],['neon','Neon'],['clay','Soft clay'],['pixel','Pixel']];
const emojiMap={spark:'✨',home:'🏠',grid:'▦',search:'🔎',layers:'🗂️',settings:'⚙️',one:'⭕',gaia:'🌍',lead:'📈',apply:'🎯',fx:'💱',check:'✅',alert:'⚠️',close:'❌',plus:'➕',arrow:'➡️',mail:'📨',bell:'🔔',chat:'💬',user:'🧑',file:'📄',folder:'📁',inbox:'📥',upload:'📤',download:'📥',lock:'🔒',shield:'🛡️',chart:'📊',calendar:'📅',clock:'🕒',cloud:'☁️',code:'💻',database:'🗄️',rocket:'🚀',heart:'💜',star:'⭐',filter:'🔽',menu:'☰',refresh:'🔄',globe:'🌐',wallet:'👛'};
const styleNames={outline:'Outline',solid:'Solid',duotone:'Duotone',rounded:'Rounded 3D',neon:'Neon',clay:'Soft clay',pixel:'Pixel'};
const themes=[
['Obsidian','Quiet luxury','#0c101a','#1b2332','#d8b46c'],['Frost','Soft glass','#e9edf4','#ffffff','#536caa'],['Midnight','Deep technology','#080d1c','#141d33','#7b9cff'],['Paper','Editorial light','#f1eee7','#fffdf8','#a66d43'],['Cartoon','Playful pop','#21183b','#38285b','#ffbd5a'],['Clay','Soft dimensional','#171b2b','#2a3450','#a7b8f5'],['Neon','Electric energy','#080c15','#142431','#5ce5eb'],['Swiss','Precision minimal','#101318','#202630','#c6d2df'],['Forest','Natural calm','#0d1916','#172a23','#76c69b'],['Retro','Arcade nostalgia','#120d24','#241744','#ff75c8']];
const layouts=[
['01','Command grid','Persistent left rail, top context and balanced content cards.','l1'],
['02','Bento workspace','Modular bento blocks with quick actions and summary panels.','l2'],
['03','Data console','Dense operational view with horizontal navigation and clear tables.','l3'],
['04','Focus workspace','Primary work area with a supporting inspector column.','l4'],
['05','Launchpad','Compact app launcher with consistent four-column tiles.','l5']
];
let state={view:'overview',pack:'coreline',treatment:'outline',category:'All symbols',search:'',symbol:'spark',logoApp:'brocode',mark:'monogram',layout:0,theme:0,motion:'spring'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function emojiArt(id){
 const x=symbols.find(v=>v[0]===id)||symbols[0];
 const palettes={Core:['#ffe08a','#f39b50'],Product:['#a5f1d9','#4cae9a'],Actions:['#ffaaaa','#e45e78'],Communication:['#b8c5ff','#7182dc'],Files:['#dfc0ff','#9674d9']};
 const colors=palettes[x[2]]||palettes.Core;
 const badge='<g transform="translate(25 25) scale(.58)"><circle cx="12" cy="12" r="12" fill="#fff" fill-opacity=".32"/><path d="'+x[4]+'" fill="none" stroke="#382b43" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></g>';
 return '<svg class="emoji-art emoji-'+id+'" viewBox="0 0 64 64" role="img" aria-label="'+esc(x[1])+' character" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="eg-'+id+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+colors[0]+'"/><stop offset="1" stop-color="'+colors[1]+'"/></linearGradient></defs><g class="emoji-body"><path class="emoji-shell" d="M32 4C47 4 58 15 58 31C58 46 47 59 32 59C17 59 6 47 6 32C6 16 17 4 32 4Z" fill="url(#eg-'+id+')" stroke="#382b43" stroke-width="2.5"/><path d="M17 20Q21 13 29 14" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3.2" stroke-linecap="round"/><path d="M21 35Q23 32 26 35M38 35Q41 32 43 35" fill="none" stroke="#382b43" stroke-width="2.4" stroke-linecap="round" class="emoji-brows"/><ellipse cx="24" cy="41" rx="2.4" ry="3.2" fill="#382b43" class="emoji-eye"/><ellipse cx="40" cy="41" rx="2.4" ry="3.2" fill="#382b43" class="emoji-eye"/><path d="M26 49Q32 55 38 49" fill="none" stroke="#382b43" stroke-width="2.5" stroke-linecap="round" class="emoji-mouth"/><path d="M9 35Q1 31 4 24M55 35Q63 31 60 24" fill="none" stroke="#382b43" stroke-width="3" stroke-linecap="round" class="emoji-arm"/>'+badge+'</g></svg>';
}
function svgIcon(id,pack='coreline',color='currentColor'){
const x=symbols.find(v=>v[0]===id)||symbols[0],path=x[4],style=state.treatment||'outline';
const fill=['solid','duotone','clay'].includes(style)?color:'none',stroke=style==='solid'?'none':color;
const width=style==='rounded'?2.7:style==='pixel'?2.2:1.7;
const extra=style==='duotone'?'<path d="'+path+'" fill="'+color+'" opacity=".18"/>':'';
return '<svg viewBox="0 0 24 24" aria-hidden="true" class="symbol-'+pack+'" style="color:'+color+'"><path d="'+path+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"/>'+extra+'</svg>'
}
function showToast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function navigate(view){state.view=view;$$('.view').forEach(x=>x.classList.toggle('active',x.id==='view-'+view));$$('.nav-item').forEach(x=>x.classList.toggle('active',x.dataset.view===view));const titles={overview:['One language. Six products.','A shared visual library for every surface, symbol and interaction in the ecosystem.'],icons:['A symbol system with range.','Explore fourteen visual identities and customize every icon finish.'],logos:['Identity, built to travel.','Create a flexible signature across products and contexts.'],layouts:['Consistency is a feature.','Five approved layout systems, previewed across every app.'],motion:['Motion with a purpose.','Feedback, personality and restraint in every interaction.'],themes:['Set the atmosphere.','A theme is a complete visual direction, not just a colour swap.'],export:['Ready for implementation.','Portable assets and tokens for HTML, CSS and JavaScript.']};$('#pageTitle').textContent=titles[view][0];$('#pageDesc').textContent=titles[view][1];if(view==='icons')renderIcons();if(view==='logos')renderLogos();if(view==='layouts')renderLayouts();if(view==='themes')renderThemes();if(view==='export')renderConfig(); }
function renderIcons(){
 $('#iconPacks').innerHTML=packs.map(([id,n,desc])=>'<button class="pill '+(state.pack===id?'active':'')+'" data-pack="'+id+'" title="'+desc+'">'+n+'</button>').join('');
 const styleSelect=$('#iconTreatment');if(styleSelect){styleSelect.value=state.treatment||'outline'}
 const list=symbols.filter(x=>(state.category==='All symbols'||x[2]===state.category)&&(x[1]+' '+x[0]).toLowerCase().includes(state.search));
 $('#iconGrid').innerHTML=list.map(x=>{
 const icon=state.pack==='emoji'?'<span class="emoji-character">'+emojiArt(x[0])+'</span>':svgIcon(x[0],state.pack);
 return '<button class="asset-card pack-'+state.pack+' treatment-'+(state.treatment||'outline')+'" data-symbol="'+x[0]+'" title="'+x[1]+'"><span class="asset-symbol">'+icon+'</span><b>'+x[1]+'</b><small>'+x[2].toUpperCase()+' · '+packs.find(p=>p[0]===state.pack)[1].toUpperCase()+'</small></button>'
 }).join('');
 $('#featureName').textContent=(symbols.find(x=>x[0]===state.symbol)||symbols[0])[1];
 $('#featureSymbol').innerHTML=state.pack==='emoji'?'<span class="emoji-character">'+emojiArt(state.symbol)+'</span>':svgIcon(state.symbol,state.pack);
 $('#featureSymbol').className='feature-symbol pack-'+state.pack+' treatment-'+(state.treatment||'outline');
 const pack=packs.find(x=>x[0]===state.pack);
 $('#featureDesc').textContent=pack[2]+'. Same semantic icon and geometry across every pack; this pack changes the visual identity, while the treatment customizes its finish.';
 $('#iconPackDescription').textContent=pack[2]+' · '+(state.pack==='emoji'?'Hover or focus an emoji to trigger its character-specific action.':'Choose a treatment to customize this pack without changing icon meaning.');
}

function logoMark(type,color){const paths={monogram:'<path d="M15 3L5 8V18L15 23L25 18V8Z"/><path d="M15 7V19M10 12H20"/>',orbit:'<circle cx="15" cy="13" r="9"/><ellipse cx="15" cy="13" rx="14" ry="5" transform="rotate(-28 15 13)"/><circle cx="23" cy="5" r="2" fill="'+color+'"/>',cube:'<path d="M15 2L27 9V22L15 29L3 22V9Z"/><path d="M15 16L27 9M15 16L3 9M15 16V29"/>',spark:'<path d="M15 1L18 11L29 14L18 17L15 28L12 17L1 14L12 11Z"/><circle cx="25" cy="5" r="2" fill="'+color+'"/>',wordmark:''};return '<svg viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="'+color+'" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+(paths[type]||paths.monogram)+'</svg>'}
function currentBrand(){return apps.find(x=>x.id===state.logoApp)||apps[0]}
function makeLockup(name,desc,type,color){return '<svg viewBox="0 0 520 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(name)+' logo">'+(type==='wordmark'?'':'<g transform="translate(8 33) scale(1.25)">'+logoMark(type,color)+'</g>')+'<text x="'+(type==='wordmark'?8:65)+'" y="58" fill="#f5f4f0" font-family="Manrope,Arial" font-size="29" font-weight="700" letter-spacing="-1">'+esc(name)+'</text><text x="'+(type==='wordmark'?10:67)+'" y="77" fill="'+color+'" font-family="monospace" font-size="8" letter-spacing="2.5">'+esc(desc.toUpperCase())+'</text></svg>'}
function renderLogos(){const a=currentBrand(),name=a.id==='studio'?'BroCode Intellect':a.name;const styles=[['monogram','Monogram'],['orbit','Orbital'],['cube','Geometric cube'],['spark','Spark mark'],['wordmark','Wordmark']];$('#logoGrid').innerHTML=styles.map(([id,label])=>'<article class="logo-card"><div class="logo-stage">'+makeLockup(name,''+a.name+' / DIGITAL SYSTEMS',id,a.accent)+'</div><div class="logo-caption"><b>'+label+'</b><small>SVG · scalable</small></div></article>').join('');updateLogoPreview()}
function updateLogoPreview(){const a=currentBrand();$('#logoPreview').innerHTML=makeLockup($('#brandName').value||a.name,$('#brandDescriptor').value||'DIGITAL SYSTEMS',$('#markStyle').value,a.accent)}
function renderLayouts(){$('#layoutOptions').innerHTML=layouts.map((l,i)=>'<button class="layout-option '+(state.layout===i?'active':'')+'" data-layout="'+i+'"><div class="layout-thumb '+l[3]+'"><span></span><span></span><span></span></div><b>'+l[0]+' / '+l[1]+'</b><small>'+l[2]+'</small></button>').join('');$('#layoutName').textContent=layouts[state.layout][0]+' / '+layouts[state.layout][1];$('#layoutDescription').textContent=layouts[state.layout][2];$('#appMatrix').innerHTML=apps.map(a=>'<article class="app-preview" style="--app:'+a.accent+'"><div class="app-preview-head"><span class="app-dot" style="background:'+a.accent+'"></span><b>'+a.name+'</b><small>LAYOUT '+layouts[state.layout][0]+'</small></div><div class="mini-layout layout-'+(state.layout+1)+'"><div class="mini-nav"><b style="color:'+a.accent+'">'+a.mark+'</b>'+a.nav.slice(0,3).map(()=>'<i></i>').join('')+'</div><div class="mini-main"><div class="mini-card mini-wide"></div><div class="mini-card"></div><div class="mini-card"></div><div class="mini-card"></div></div></div></article>').join('')}
function renderThemes(){$('#themeGrid').innerHTML=themes.map((t,i)=>'<button class="theme-card '+(state.theme===i?'active':'')+'" data-theme="'+i+'"><div class="theme-swatch" style="background:'+t[2]+'"><i style="background:'+t[3]+'"></i><i style="background:'+t[4]+'"></i><i style="background:'+t[4]+';opacity:.5"></i></div><b>'+t[0]+'</b><small>'+t[1]+'</small></button>').join('');applyTheme()}
function applyTheme(){const t=themes[state.theme];const p=$('#themePreview');p.style.background=t[2];p.style.color=state.theme===1||state.theme===3?'#20232b':'#f3f4f7';p.querySelector('.preview-side').style.background=t[3];p.querySelectorAll('.preview-cards>div,.preview-chart').forEach(x=>x.style.background=t[3]);p.querySelector('.preview-cta').style.background=t[4];p.querySelector('.preview-cta').style.color=t[2];p.querySelector('.preview-mark').style.color=t[4];p.querySelectorAll('.bars i').forEach(x=>x.style.background=t[4]);$('#themeName').textContent=t[0]+' / '+t[1]}
function renderConfig(){const t=themes[state.theme];const obj={theme:{name:t[0],description:t[1],canvas:t[2],surface:t[3],accent:t[4]},layout:{id:layouts[state.layout][0],name:layouts[state.layout][1]},icons:{pack:state.pack,count:symbols.length},apps:apps.map(a=>({id:a.id,name:a.name,accent:a.accent}))};$('#configOutput').textContent=JSON.stringify(obj,null,2)}
function download(name,type,content){const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);showToast('Downloaded '+name)}
function cssExport(){const t=themes[state.theme];return ':root {\n  --bc-canvas: '+t[2]+';\n  --bc-surface: '+t[3]+';\n  --bc-accent: '+t[4]+';\n  --bc-radius: 12px;\n  --bc-gap: 16px;\n  --bc-motion: cubic-bezier(.2,.8,.2,1);\n}\n@media (prefers-reduced-motion: reduce) { *,*::before,*::after { animation-duration: .01ms !important; transition-duration: .01ms !important; } }\n'}
function spriteExport(){return '<svg xmlns="http://www.w3.org/2000/svg"><defs>'+symbols.map(x=>'<symbol id="bc-'+x[0]+'" viewBox="0 0 24 24"><path d="'+x[4]+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></symbol>').join('')+'</defs></svg>'}
function jsExport(){return '(function(){const themes='+JSON.stringify(themes.map(t=>({name:t[0],canvas:t[2],surface:t[3],accent:t[4]})))+';window.BroCodeDesign={apply:function(id){const t=themes[id]||themes[0],r=document.documentElement;r.style.setProperty("--bc-canvas",t.canvas);r.style.setProperty("--bc-surface",t.surface);},themes:themes};})();\n'}
function exportType(type){if(type==='json'){renderConfig();download('brocode-design-tokens.json','application/json',$('#configOutput').textContent)}if(type==='css')download('brocode-theme.css','text/css',cssExport());if(type==='sprite')download('brocode-icons.svg','image/svg+xml',spriteExport());if(type==='js')download('brocode-theme.js','text/javascript',jsExport())}
function burstConfetti(target){
 const layer=document.createElement('span');layer.className='confetti-burst';layer.setAttribute('aria-hidden','true');
 for(let i=0;i<28;i++){const bit=document.createElement('i');bit.style.setProperty('--angle',(i*360/28)+'deg');bit.style.setProperty('--distance',(34+(i%5)*9)+'px');bit.style.setProperty('--delay',(i%7)*.018+'s');bit.className='confetti-bit';layer.appendChild(bit)}
 target.appendChild(layer);setTimeout(()=>layer.remove(),1450);
}
function feedback(type){const s=$('#feedbackStage'),map={success:['✓','Changes saved','Your workspace is up to date.'],error:['×','Something went wrong','We could not complete that action. Try again.'],warning:['!','Review required','Check the highlighted details before continuing.'],loading:['◌','Working on it','Please wait while we finish this task.']};const v=map[type];s.className='feedback-stage '+type;$('#feedbackStage .feedback-icon').textContent=v[0];$('#feedbackTitle').textContent=v[1];$('#feedbackCopy').textContent=v[2];if(type==='success'){burstConfetti(s);const check=s.querySelector('.feedback-icon');check.classList.remove('success-pop');void check.offsetWidth;check.classList.add('success-pop')}}
function celebrateHoveredSuccess(node){if(node.dataset.celebrated==='1')return;node.dataset.celebrated='1';burstConfetti(node)}
document.addEventListener('pointerover',e=>{const hit=e.target.closest('.emoji-check');if(hit&&!hit.contains(e.relatedTarget))celebrateHoveredSuccess(hit.closest('.asset-card')||hit.closest('.feature-symbol')||hit)});
document.addEventListener('pointerout',e=>{const hit=e.target.closest('.emoji-check');if(hit&&!hit.contains(e.relatedTarget))delete (hit.closest('.asset-card')||hit.closest('.feature-symbol')||hit).dataset.celebrated});
document.addEventListener('focusin',e=>{const card=e.target.closest('.asset-card');if(card&&card.dataset.symbol==='check')celebrateHoveredSuccess(card);const feature=e.target.closest('#featureSymbol');if(feature&&feature.querySelector('.emoji-check'))celebrateHoveredSuccess(feature)});
$$('.nav-item').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.view)));
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.jump)navigate(b.dataset.jump);if(b.dataset.view)navigate(b.dataset.view);if(b.dataset.pack){state.pack=b.dataset.pack;renderIcons()}if(b.dataset.symbol){state.symbol=b.dataset.symbol;renderIcons()}if(b.dataset.layout!==undefined){state.layout=Number(b.dataset.layout);renderLayouts()}if(b.dataset.theme!==undefined){state.theme=Number(b.dataset.theme);renderThemes()}if(b.dataset.feedback)feedback(b.dataset.feedback);if(b.dataset.export)exportType(b.dataset.export)});
$('#iconCategory').addEventListener('change',e=>{state.category=e.target.value;renderIcons()});
$('#iconTreatment').addEventListener('change',e=>{state.treatment=e.target.value;renderIcons()});$('#iconSearch').addEventListener('input',e=>{state.search=e.target.value.toLowerCase();renderIcons()});
$('#copyIcon').addEventListener('click',async()=>{const s=symbols.find(x=>x[0]===state.symbol);const v=state.pack==='emoji'?emojiArt(s[0]):'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="'+s[4]+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';try{await navigator.clipboard.writeText(v);showToast(state.pack==='emoji'?'Emoji copied':'SVG copied')}catch{showToast('Clipboard unavailable')}});
$('#downloadIcon').addEventListener('click',()=>{const s=symbols.find(x=>x[0]===state.symbol);download('bc-'+s[0]+'.svg','image/svg+xml',state.pack==='emoji'?emojiArt(s[0]):'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="'+s[4]+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>')});
$('#logoApp').addEventListener('change',e=>{state.logoApp=e.target.value;renderLogos()});['brandName','brandDescriptor','markStyle'].forEach(id=>$('#'+id).addEventListener('input',updateLogoPreview));$('#downloadLogo').addEventListener('click',()=>download('brocode-logo.svg','image/svg+xml',makeLockup($('#brandName').value,$('#brandDescriptor').value,$('#markStyle').value,currentBrand().accent)));
$$('.hover-emoji').forEach((el,i)=>{el.innerHTML='<span class="emoji-character">'+emojiArt(['rocket','spark','code'][i]||'spark')+'</span>';el.classList.add('custom-emoji-demo')});
$('#motionPresets').innerHTML=[['spring','Spring','Responsive, natural easing'],['float','Float','Slow and weightless'],['snap','Snap','Fast and precise'],['bounce','Bounce','Playful character motion'],['calm','Calm','Quiet transitions']].map(x=>'<button data-motion="'+x[0]+'"><b>'+x[1]+'</b><span>'+x[2]+'</span></button>').join('');
$('#motionPresets').addEventListener('click',e=>{const b=e.target.closest('[data-motion]');if(b){$$('#motionPresets button').forEach(x=>x.style.borderColor='');b.style.borderColor='#d8b46c';document.documentElement.style.setProperty('--ease',b.dataset.motion==='bounce'?'cubic-bezier(.34,1.56,.64,1)':b.dataset.motion==='snap'?'steps(4,end)':'cubic-bezier(.2,.8,.2,1)');showToast(b.dataset.motion+' motion selected')}});
$('#resetBtn').addEventListener('click',()=>{state={view:'overview',pack:'coreline',treatment:'outline',category:'All symbols',search:'',symbol:'spark',logoApp:'brocode',mark:'monogram',layout:0,theme:0,motion:'spring'};navigate('overview');showToast('Preview reset')});
$('#exportTop').addEventListener('click',()=>navigate('export'));$('#copyConfig').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#configOutput').textContent);showToast('Configuration copied')}catch{showToast('Clipboard unavailable')}});
$('#assetCount').textContent=symbols.length+' symbols · 14 packs · 5 layouts';
renderIcons();renderLogos();renderLayouts();renderThemes();renderConfig();
})();