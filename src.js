import './styles.css';
const $=s=>document.querySelector(s);let verses=[],studyData={R:[],U:[]},nameData=[],tab='search',mode='righteous',filter='all',query='',selected=null;const cats={what_god_does:'What God Does',results_of_righteous:'Results in Life',identity_in_him:'Identity in Him',character_of_righteous:'Character of the Righteous'};const load=(key,def)=>{try{return JSON.parse(localStorage.getItem(key))??def}catch{return def}};let favorites=load('rl-favorites',[]),studies=load('rl-studies',[]);const persist=(key,value)=>localStorage.setItem(key,JSON.stringify(value));const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Bible Hub passage URLs use lowercase book names and chapter-verse paths.
// Examples: Psalm 1:3 -> https://biblehub.com/psalms/1-3.htm
//           1 Peter 2:24 -> https://biblehub.com/1_peter/2-24.htm
function bibleHubUrl(reference){
  const match=String(reference).trim().match(/^((?:[1-3]\s*)?[A-Za-z]+(?:\s+[A-Za-z]+)*)\s+(\d+):(\d+)/);
  if(!match)return 'https://biblehub.com/';
  const aliases={psalm:'psalms',song_of_songs:'songs',song_of_solomon:'songs'};
  const book=match[1].trim().toLowerCase().replace(/\s+/g,'_');
  return `https://biblehub.com/${aliases[book]||book}/${match[2]}-${match[3]}.htm`;
}
const passageLink=reference=>`<a class="subtle" href="${esc(bibleHubUrl(reference))}" target="_blank" rel="noopener noreferrer" aria-label="Read ${esc(reference)} on Bible Hub">📖 Open Passage ↗</a>`;
const find=ref=>verses.find(v=>v.reference.toLowerCase()===ref.toLowerCase());const card=v=>`<article class="verse-card"><div class="card-top"><span class="reference">${esc(v.reference)}</span><span class="category">${esc(cats[v.category])}</span></div><p>${esc(v.summary)}</p><div class="card-foot"><span>${esc(v.theme)}</span><div><button class="subtle" data-save="${esc(v.reference)}" aria-label="Save ${esc(v.reference)}">${favorites.includes(v.reference)?'★ Saved':'☆ Save'}</button>${passageLink(v.reference)}<button class="subtle" data-open="${esc(v.reference)}">Study →</button></div></div></article>`;
function shell(){ $('#app').innerHTML=`<header class="topbar"><div class="brand"><img src="/icon-192.png" alt=""><div><strong>RightLens</strong><small>See life through Scripture</small></div></div><span class="offline">● Eyes Open </span></header><main><div id="install"></div><section class="hero"><div class="hero-content"><span class="eyebrow">SCRIPTURE · STUDY · UNDERSTANDING</span><h1>See life through<br>the lens of <em>righteousness.</em></h1><p>Explore God's Word, follow connected passages, and build your own study of two paths.</p><div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:stretch;max-width:460px"><button id="hero-wordup" class="gold-btn" style="padding:12px 8px;min-width:0;white-space:normal;line-height:1.25;text-align:center"><strong style="display:block;font-size:1.2em">WordUp</strong><small style="display:block;font-size:.75em;font-weight:600;margin-top:5px">Receive a Word · Scripture · &amp; Prayer Instantly</small></button><button id="hero-start" class="gold-btn" style="padding:12px 8px;min-width:0;white-space:normal;line-height:1.25;text-align:center">Explore Scripture ↗</button></div></div></section><nav class="tabs" aria-label="Main navigation"><button data-tab="search">⌕ Explore Scripture</button><button data-tab="prayer" class="wordup-tab"><span>♡ WordUp</span><small>(Receive a Word, Scripture, &amp; Prayer)</small></button><button data-tab="bible">📖 Full Bible</button><button data-tab="breakdown">◫ Breakdown</button><button data-tab="rvu">⚖ R vs U</button><button data-tab="names">✧ Names</button><button data-tab="saved">☆ Saved</button><button data-tab="about">ⓘ About</button><button data-tab="privacy">🔒 Privacy</button></nav><div id="content"></div></main><footer>RightLens · A Scripture-first study companion · Study summaries are not Bible quotations.</footer><div id="detail"></div>`;$('#hero-wordup').onclick=()=>{tab='prayer';selected=null;render();$('#prayer-request')?.scrollIntoView({behavior:'smooth',block:'center'})};$('#hero-start').onclick=()=>{tab='search';render();$('.tabs').scrollIntoView({behavior:'smooth'})};document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;selected=null;render()});render();installBanner()}
function render(){document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));if(tab==='search')renderSearch();else if(tab==='bible')renderBible();else if(tab==='breakdown')renderBreakdown();else if(tab==='rvu')renderRVU();else if(tab==='names')renderNames();else if(tab==='prayer')renderPrayer();else if(tab==='saved')renderSaved();else if(tab==='privacy')renderPrivacy();else renderAbout();bindActions()}
function renderSearch(){let filtered=verses.filter(v=>(filter==='all'||v.category===filter)&&(!query||[v.reference,v.theme,v.summary,v.category].join(' ').toLowerCase().includes(query.toLowerCase())));$('#content').innerHTML=`<section class="section-heading"><span class="eyebrow dark">DISCOVER</span><h2>Explore the Word</h2><p>Search curated references and study notes. </p></section><div class="search-panel"><label for="q">Search Scripture references, themes or notes</label><div class="searchline"><span>⌕</span><input id="q" type="search" placeholder="Try: protection, peace, Psalm 34..." value="${esc(query)}"><button id="clear" class="subtle">Clear</button></div><div class="mode"><span>Righteous Lens · curated index</span></div><div class="chips">${[['all','All categories'],...Object.entries(cats)].map(([k,n])=>`<button data-filter="${k}" class="chip ${filter===k?'on':''}">${esc(n)}</button>`).join('')}</div></div><div class="results-head"><span>${filtered.length>30?'Showing first 30 · refine your search':''}</span></div><button id="full-reference" class="subtle" ${/^.+?\s+\d+(?::\d+(?:[–-]\d+)?)?$/.test(query.trim())?'':'hidden'}>Open reference in Full Bible ↗</button><div class="cards">${filtered.slice(0,30).map(card).join('')||'<p>No indexed matches. Try a different topic or reference.</p>'}</div>`;$('#q').oninput=e=>{query=e.target.value;renderSearch();$('#q').focus();try{$('#q').setSelectionRange(query.length,query.length)}catch{};bindActions()};$('#clear').onclick=()=>{query='';render()};$('#full-reference').onclick=()=>{bibleTerm=query.trim();bibleResults=[];tab='bible';render();};document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;render()})}
function renderBreakdown(){
 $('#content').innerHTML=`<section class="section-heading"><span class="eyebrow dark">SCRIPTURE STUDY</span><h2>Righteousness Breakdown</h2><p>Explore the contrast between righteousness and wickedness in Scripture.</p></section><div class="comparison"><div><span class="compare-tag positive">THE RIGHTEOUS</span><h3>Psalm 1:3</h3><p>Fruitful tree beside streams of water</p><small>Stability · fruitfulness · wisdom</small></div><div><span class="compare-tag negative">THE WICKED</span><h3>Psalm 1:4</h3><p>Chaff driven away by the wind</p><small>Instability · judgment · contrast</small></div></div><p class="disclaimer">Read each passage in its full context. Use the R vs U tab to explore the built-in research collection.</p>`;
}

let collection='R';
function renderRVU(){
 const items=studyData[collection]||[];
 const secretPassages=[
  ['Deuteronomy 29:29','The secret things belong to the Lord, while what He reveals is given to His people so they may follow His Word.'],
  ['Proverbs 3:32','The Lord shares His counsel and close friendship with the upright.'],
  ['Psalm 25:14','Those who fear the Lord are welcomed into His friendship, and He makes His covenant known to them.'],
  ['Job 29:4',"Job remembers a season when God's intimate friendship rested upon his household."]
 ];
 const secrets=collection==='R'?`<section class="secrets-panel"><span class="eyebrow dark">SECRETS STUDY</span><h3>The Righteous Are Entrusted With God’s Secrets</h3><div class="secrets-passages">${secretPassages.map(([ref,note])=>`<p><strong>${esc(ref)}</strong> — ${esc(note)} ${passageLink(ref)}</p>`).join('')}</div><p>God invites the upright into His counsel and friendship. He reveals what He chooses to reveal; these passages do not say that every divine secret is disclosed or that God never speaks to others. Enjoy finding the Right word for you today!</p></section>`:'';
 $('#content').innerHTML=`<section class="section-heading"><span class="eyebrow dark">TWO PATHS · ONE SCRIPTURE</span><h2>R vs U</h2><p>Compare what scripture says about the Righteous (R) and the Unrighteous (U). There is a Way described about each type.</p></section><div class="study-switch"><button class="chip ${collection==='R'?'on':''}" data-collection="R">R · Righteous (${studyData.R.length})</button><button class="chip ${collection==='U'?'on':''}" data-collection="U">U · SWord (${studyData.U.length})</button></div>${secrets}<p class="collection-count">${items.length} research entries</p><div class="cards">${items.map(x=>`<article class="verse-card"><div class="card-top"><span class="reference">${esc(x.reference)}</span><span class="category">${collection}</span></div><p>${esc(x.note||'Research reference')}</p><div class="card-foot">${x.section&&!/^(?:Clean|Names|SWord|Secrets)!\$?[A-Z]+\$?\d+$/i.test(x.section)?`<small>${esc(x.section)}</small>`:""}${passageLink(x.reference)}</div></article>`).join('')||'<div class="empty">No entries available.</div>'}</div><p class="disclaimer">Original research notes are shown as supplied, not verified ESV quotations. Check the passage and context before relying on an interpretation.</p>`;
 document.querySelectorAll('[data-collection]').forEach(b=>b.onclick=()=>{collection=b.dataset.collection;renderRVU()});
}

// Presentation-only cleanup: preserve the complete research source in /public/names.json.
// Use original worksheet cell IDs to distinguish repeated reference-only entries.
const nameReplacements={
 'B7':'Imitator of God\n(Ephesians 5:1)',
 'F7':'Loved One\n(Romans 9:25)',
 'B8':'Right-doer\n(1 John 3:10)',
 'A9':'Faith-filled Brother & Faith-filled Sister\n(Colossians 1:2)',
 'B10':'Righteousness of God\n(2 Corinthians 5:21)',
 'A11':'Healthy & Well\n(Mark 2:17)',
 'A12':'Wise & Enlightened\n(Ephesians 1:17)',
 'B12':'Wise Children\n(Luke 7:35)',
 'F12':'Sign & Symbol\n(Isaiah 8:18)',
 'F13':'Instrument of Special Purpose\n(2 Timothy 2:21)',
 'C14':'Holy & Clean\n(2 Timothy 2:21 & 1 Peter 2:9 & 1 Corinthians 3:17)',
 'F16':'Shine in the Land\n(Zechariah 9:16)',
 'E19':'Sign & Wonder\n(Psalm 71:7)',
 'C13':'Chosen\n(Revelation 17:14)',
 'E20':'Chosen Ones\n(Revelation 17:14)',
 'E21':'Faith-filled Ones\n(Revelation 17:14)'
};
const nameHiddenCells=new Set(['A1','B1','G1','B9','A10','B11','G12','G14','G16','F19','G19','F20','F21','E23','F23','E24','F24']);
function visibleNames(){
 const result=[];
 for(const item of nameData){
  if(nameHiddenCells.has(item.cell))continue;
  const text=nameReplacements[item.cell]||item.text;
  result.push({text});
  if(item.cell==='B8')result.push({text:'Love-filled (for others)\n(1 John 3:10)'});
  if(item.cell==='F13')result.push({text:'Ready for Good Work\n(2 Timothy 2:21)'});
  if(item.cell==='E21')result.push({text:'Called Ones\n(Revelation 17:14)'});
 }
 return result;
}
function renderNames(){
 $('#content').innerHTML=`<section class="section-heading"><span class="eyebrow dark">IDENTITY THROUGH CHRIST</span><h2>Your Name</h2><p>God names His people.</p></section><div class="names-grid">${visibleNames().map(x=>`<article class="name-tile"><span>${esc(x.text).replace(/\n/g,'<br>')}</span></article>`).join('')}</div><section class="ekklesia"><span class="eyebrow">CALLED OUT · CALLED INTO</span><h2>We Are His Ekklesia</h2><p><strong>Ek</strong> means “out of/from” and <strong>kaleō</strong> means “to call.” <em>Ekklēsia</em> means assembly or congregation; “called out and into” is a theological application, not a literal dictionary definition.</p><p>Darkness → His marvelous light (1 Peter 2:9)<br>Domain of darkness → Kingdom of His beloved Son (Colossians 1:13)<br>Slavery to sin → Service to righteousness (Romans 6:17–18)<br>Death → Life (John 5:24)<br>Far off → Brought near (Ephesians 2:13)</p><h3>Through one name: JESUS</h3><p>God does not merely call us out of what we were. Through Jesus Christ, He brings us into who He has called us to be. (Matthew 1:21; Acts 4:12)</p></section>`;
}


// Version 1 is an on-device journal and a curated, explainable Scripture matcher.
// Public publishing and full-Bible/AI search remain disabled until secure backend and review exist.
const prayerThemes=[
 {keys:['worr','anx','afraid','fear','stress','peace','uncertain','future'],title:'You Are Invited to Trust Him',words:['peace','trust','fear','comfort','anxiety'],references:['Philippians 4:6','Isaiah 26:3','1 Peter 5:7'],names:['Friend','Bold','Redeemed']},
 {keys:['lonely','alone','friend','isolat','rejection'],title:'You Are Not Forgotten',words:['friend','love','near','belong'],references:['Psalm 34:18','John 15:15','Hebrews 13:5'],names:['Friend','Bride of Christ','Saints']},
 {keys:['sick','health','heal','pain','hospital','diagnos'],title:'You Can Bring Your Needs to Him',words:['strength','comfort','hope','help'],references:['Psalm 34:18','James 5:14','2 Corinthians 12:9'],names:['Beloved','Friend','Redeemed']},
 {keys:['work','job','money','financ','provide','debt'],title:'You Can Seek His Wisdom',words:['wisdom','provide','work','help'],references:['James 1:5','Matthew 6:33','Philippians 4:6'],names:['Handiwork','Ambassador','Friend']},
 {keys:['guilt','shame','forgiv','sin','mistake'],title:'You Are Invited to Receive His Mercy',words:['forgive','mercy','grace','redeem'],references:['1 John 1:9','Romans 8:1','Ephesians 1:7'],names:['Redeemed','Saints','Friend']},
 {keys:['purpose','identity','worth','calling','direction'],title:'You Are Invited to Walk in His Calling',words:['identity','called','purpose','life'],references:['Ephesians 2:10','1 Peter 2:9','John 15:15'],names:['Handiwork','Ambassador','Friend']}
];
// Intent-aware gratitude matching: recognition and requests are scored separately.
// References are curated for their immediate context; avoid generic distress verses
// when a prayer primarily expresses thanks, faith, humility, or love.
const prayerGrowthThemes=[
 {id:'gratitude',title:'Give Thanks for His Goodness',pattern:/\b(thank(?:s|ful|sgiving)?|grateful|gratitude|bless(?:ed|ings)?|prais(?:e|ing)?|appreciat(?:e|ion)|goodness|provision|gift(?:s)?|rejoic(?:e|ing)|worship)\b/gi,refs:['1 Thessalonians 5:18','Psalm 100:4','James 1:17','Psalm 103:2'],prayer:'Thank You for Your goodness and the blessings received. Grow a grateful heart that remembers Your gifts and responds with praise.'},
 {id:'faith',title:'Grow in Faith and Trust',pattern:/\b(faith|faithful|believ(?:e|ing)|trust|grow closer to god|closer to you|know god|knowledge of god)\b/gi,refs:['Luke 17:5','Colossians 2:6','Hebrews 11:6','2 Peter 3:18'],prayer:'Deepen their faith and knowledge of You; help them trust and follow You day by day.'},
 {id:'humility',title:'Walk Humbly With God',pattern:/\b(humbl(?:e|eness|y)|humility|pride|proud|meek(?:ness)?|servant.heart)\b/gi,refs:['Micah 6:8','Philippians 2:3','James 4:10','1 Peter 5:5'],prayer:'Teach them humility, gentleness, and a willingness to put others before themselves.'},
 {id:'love',title:'Let Your Love Grow',pattern:/\b(love for others|loving others|love one another|grow in love|show love|loving people|compassion|kindness|care for others|serve others)\b/gi,refs:['1 John 4:7','Philippians 1:9','John 13:34','1 Corinthians 13:4'],prayer:'Let Your love shape how they treat others, with patience, kindness, and compassion.'}
];
function prayerGrowthMatches(request){
 const lower=request.toLowerCase();
 return prayerGrowthThemes.map((t,i)=>{
   const hits=(lower.match(t.pattern)||[]).length;
   const requestFocus=t.id==='gratitude'?/\b(thank you|thank god|thankful|grateful|gratitude|blessings|praise)\b/i.test(request):
      t.id==='faith'?/\b(grow|increase|deepen|strengthen|build|develop|more)\b.{0,35}\b(faith|trust|knowledge of god)\b/i.test(request):
      t.id==='humility'?/\b(grow|increase|deepen|learn|be|become|more)\b.{0,30}\b(humbl|humility|meek)/i.test(request):
      /\b(grow|increase|deepen|show|share|have|more)\b.{0,35}\b(love|compassion|kindness)\b/i.test(request);
   return {...t,score:hits*3+(requestFocus?5:0),order:i};
 }).filter(t=>t.score>0).sort((a,b)=>b.score-a.score||a.order-b.order);
}
const prayerStore='rl-private-prayer-journal-v1';
function prayerEntries(){return load(prayerStore,[]).filter(x=>x&&typeof x.request==='string'&&Array.isArray(x.refs)).slice(0,40)}
const prayerStopWords=new Set('about after again also always because being could family father have help just like looking more much need other please prayer really should someone something their there these things this those through today want what when where which while with would your'.split(' '));
const prayerPatterns=[
 {id:'family',pattern:/\b(wife|husband|marriage|married|spouse|divorce|relationship|son|daughter|children|child|kids|parent|mother|father|brother|sister|family)\b/i,title:'God Is Near to Your Family',refs:['Joshua 24:15','Colossians 3:13','Psalm 127:3','James 1:5'],names:['Beloved','Friend','Children of God'],prayer:'Bring peace, patience, and love into these relationships. Give each person wisdom to listen, forgive, and care for one another.'},
 {id:'future',pattern:/\b(future|direction|decision|decisions|unknown|uncertain|next step|guidance|choose|choice|tomorrow)\b/i,title:'You Can Trust Him With What Comes Next',refs:['Proverbs 3:5','Jeremiah 29:11','James 1:5','Psalm 32:8'],names:['Friend','Handiwork','Ambassador'],prayer:'Give clarity for the decisions ahead, courage for the next step, and peace when the path is not yet clear.'},
 {id:'work',pattern:/\b(job|work|career|employment|boss|business|interview|layoff|unemployed|income|paycheck|finances|financial|money|debt|rent|bills|provision)\b/i,title:'God Sees Your Work and Your Needs',refs:['Philippians 4:19','James 1:5','Matthew 6:33','Colossians 3:23'],names:['Handiwork','Ambassador','Beloved'],prayer:'Provide what is needed, open wise opportunities, and give diligence and peace in work and finances.'},
 {id:'health',pattern:/\b(health|sick|sickness|illness|healing|heal|hospital|doctor|diagnosis|diagnosed|pain|cancer|surgery|disease|injury|recover|recovery)\b/i,title:'You Can Find Strength in His Presence',refs:['Psalm 46:1','James 5:14','2 Corinthians 12:9','Psalm 34:18'],names:['Beloved','Friend','Redeemed'],prayer:'Bring comfort and strength through this health concern, wisdom to those providing care, and hope for each day.'},
 {id:'grief',pattern:/\b(grief|grieving|died|death|passed away|funeral|loss|lost someone|mourning|miss him|miss her|heartbroken|brokenhearted|bereavement|bereaved)\b/i,title:'God Is Near to the Brokenhearted',refs:['Psalm 34:18','Matthew 5:4','Revelation 21:4','Psalm 147:3'],names:['Beloved','Friend','Children of God'],prayer:'Comfort every grieving heart, sustain them through sorrow, and surround them with love and faithful support.'},
 {id:'fear',pattern:/\b(anxiety|anxious|afraid|fear|fearful|worry|worried|stress|stressed|panic|overwhelmed|nervous|panic attacks)\b/i,title:'You Are Invited Into His Peace',refs:['Philippians 4:6','Isaiah 41:10','1 Peter 5:7','John 14:27'],names:['Friend','Beloved','Children of God'],prayer:'Quiet anxious thoughts, renew courage, and remind this person that they do not have to face fear alone.'},
 {id:'lonely',pattern:/\b(lonely|alone|isolated|rejected|abandoned|friendless|belong|friendship|heartbroken and alone)\b/i,title:'You Are Not Forgotten',refs:['Hebrews 13:5','John 15:15','Psalm 34:18','Romans 8:38'],names:['Friend','Beloved','Saints'],prayer:'Bring companionship, healing from rejection, and a deep assurance of Your presence and love.'},
 {id:'forgiveness',pattern:/\b(guilt|guilty|shame|ashamed|sin|forgive|forgiveness|repent|mistake|regret|temptation)\b/i,title:'You Can Receive His Mercy',refs:['1 John 1:9','Romans 8:1','Ephesians 1:7','Psalm 103:12'],names:['Redeemed','Beloved','Saints'],prayer:'Lead this person toward repentance where needed, confidence in Your mercy, and freedom to walk in a renewed way.'},
 {id:'purpose',pattern:/\b(purpose|calling|identity|worth|meaning|directionless|useless|confidence|self-esteem)\b/i,title:'You Are His Handiwork',refs:['Ephesians 2:10','1 Peter 2:9','Psalm 139:14','2 Corinthians 5:17'],names:['Handiwork','Ambassador','Beloved'],prayer:'Show this person their value in Christ and guide them toward the good work You have prepared.'}
];
// Curated relevance associations. Never randomize or penalize previously shown names.
const prayerIdentityRules=[
 {name:'Beloved',topics:['family','grief','fear','lonely','health','forgiveness'],words:['love','loved','unwanted','abandoned','rejected','marriage','spouse','wife','husband']},
 {name:'Friend',topics:['lonely','family','fear','future','grief'],words:['friend','alone','lonely','companionship','abandoned','trust']},
 {name:'Redeemed',topics:['forgiveness','grief','health','purpose'],words:['sin','guilt','shame','mercy','forgive','past','regret','restore']},
 {name:'Handiwork',topics:['purpose','future','work'],words:['purpose','future','career','job','work','calling','direction','decisions']},
 {name:'Imitator of God',topics:['family','purpose','forgiveness'],words:['example','lead','leadership','parent','father','mother','children','family','marriage','character']},
 {name:'Child of God',topics:['family','fear','lonely','grief'],words:['child','children','son','daughter','family','belong','identity','safe']},
 {name:'Children of God',topics:['family','fear','lonely','grief'],words:['children','family','belong','identity','safe']},
 {name:'Chosen',topics:['purpose','lonely','future'],words:['chosen','rejected','worth','calling','direction','purpose']},
 {name:'Saints',topics:['forgiveness','purpose','lonely'],words:['holy','clean','temptation','faith','identity']},
 {name:'Ambassador',topics:['work','purpose','future'],words:['lead','serve','mission','work','job','career','calling']},
 {name:'Righteousness of God',topics:['forgiveness','purpose'],words:['righteous','forgive','guilt','shame','identity']},
 {name:'Holy & Clean',topics:['forgiveness','purpose'],words:['clean','sin','shame','guilt','temptation','purity']},
 {name:'Wise & Enlightened',topics:['future','work','family'],words:['wisdom','wise','decision','decisions','choose','choice','guidance','understanding']},
 {name:'Ready for Good Work',topics:['work','purpose','future'],words:['opportunity','work','career','serve','calling','future']},
 {name:'Loved One',topics:['lonely','grief','family','fear'],words:['loved','love','alone','rejected','abandoned','marriage']},
 {name:'Faith-filled Ones',topics:['fear','future','grief'],words:['faith','trust','uncertain','afraid','fear','courage']},
 {name:'Instrument of Special Purpose',topics:['purpose','work'],words:['purpose','calling','serve','mission','work']}
];
const scriptureIdentityIndex=[{"label": "Saints", "reference": "Romans 1:7", "topics": ["faith", "purpose", "forgiveness"], "evidence": "To all in Rome who are loved by God and called to be saints: Grace and peace to you from God our Father and the Lord Jesus Christ."}, {"label": "Handiwork", "reference": "Ephesians 2:10", "topics": ["purpose", "work", "future"], "evidence": "For we are God’s workmanship, created in Christ Jesus to do good works, which God prepared in advance as our way of life."}, {"label": "God’s Field", "reference": "1 Corinthians 3:9", "topics": ["purpose", "work", "faith"], "evidence": "For we are God’s fellow workers; you are God’s field, God’s building."}, {"label": "Redeemed", "reference": "Isaiah 62:12", "topics": ["forgiveness", "grief", "faith", "gratitude", "celebration"], "evidence": "And they will be called the Holy People, the Redeemed of The LORD; and you will be called Sought Out, A City Not Forsaken."}, {"label": "Elect", "reference": "1 Peter 1:1", "topics": ["purpose", "lonely", "fear"], "evidence": "Peter, an apostle of Jesus Christ, To the elect who are exiles of the Dispersion throughout Pontus, Galatia, Cappadocia, Asia, and Bithynia, chosen"}, {"label": "Royal Priesthood", "reference": "1 Peter 2:9", "topics": ["purpose", "faith", "gratitude", "celebration"], "evidence": "But you are a chosen people, a royal priesthood, a holy nation, a people for God’s own possession, to proclaim the virtues of Him who called you out of darkness into His marvelous light."}, {"label": "Friend", "reference": "John 15:15", "topics": ["lonely", "grief", "fear", "family", "health", "love"], "evidence": "No longer do I call you servants, for a servant does not understand what his master is doing. But I have called you friends, because everything I have learned from My Father I have made known to you."}, {"label": "Holy Nation", "reference": "1 Peter 2:9", "topics": ["purpose", "faith"], "evidence": "But you are a chosen people, a royal priesthood, a holy nation, a people for God’s own possession, to proclaim the virtues of Him who called you out of darkness into His marvelous light."}, {"label": "Ambassador", "reference": "2 Corinthians 5:20", "topics": ["purpose", "work", "forgiveness"], "evidence": "Therefore we are ambassadors for Christ, as though God were making His appeal through us. We implore you on behalf of Christ: Be reconciled to God."}, {"label": "Temple", "reference": "1 Corinthians 3:16", "topics": ["faith", "purpose"], "evidence": "Do you not know that you yourselves are God’s temple, and that God’s Spirit dwells in you?"}, {"label": "Instrument of Righteousness", "reference": "Romans 6:13", "topics": ["forgiveness", "purpose"], "evidence": "Do not present the parts of your body to sin as instruments of wickedness, but present yourselves to God as those who have been brought from death to life; and present the parts of your body to Him as instruments of righteousness."}, {"label": "Witness", "reference": "Acts 1:8", "topics": ["purpose", "faith", "work"], "evidence": "But you will receive power when the Holy Spirit comes upon you, and you will be My witnesses in Jerusalem, and in all Judea and Samaria, and to the ends of the earth.”"}, {"label": "Living Sacrifice", "reference": "Romans 12:1", "topics": ["faith", "humility", "purpose"], "evidence": "Therefore I urge you, brothers, on account of God’s mercy, to offer your bodies as living sacrifices, holy and pleasing to God, which is your spiritual service of worship."}, {"label": "Beloved", "reference": "Romans 1:7", "topics": ["lonely", "grief", "fear", "health", "family", "gratitude", "celebration", "love"], "evidence": "To all in Rome who are loved by God and called to be saints: Grace and peace to you from God our Father and the Lord Jesus Christ."}, {"label": "Sweet Aroma", "reference": "2 Corinthians 2:15", "topics": ["purpose", "love", "faith"], "evidence": "For we are to God the sweet aroma of Christ among those who are being saved and those who are perishing."}, {"label": "Citizen of Heaven", "reference": "Philippians 3:20", "topics": ["future", "grief", "purpose"], "evidence": "But our citizenship is in heaven, and we eagerly await a Savior from there, the Lord Jesus Christ,"}, {"label": "Children of God", "reference": "1 John 3:1", "topics": ["family", "lonely", "grief", "fear", "health", "gratitude", "celebration"], "evidence": "Behold what manner of love the Father has given to us, that we should be called children of God. And that is what we are! The reason the world does not know us is that it did not know Him."}, {"label": "Light", "reference": "Matthew 5:14", "topics": ["purpose", "work", "faith"], "evidence": "You are the light of the world. A city on a hill cannot be hidden."}, {"label": "Salt", "reference": "Matthew 5:13", "topics": ["purpose", "work", "faith"], "evidence": "You are the salt of the earth. But if the salt loses its savor, how can it be made salty again? It is no longer good for anything, except to be thrown out and trampled by men."}, {"label": "Vessel of Honor", "reference": "2 Timothy 2:21", "topics": ["purpose", "forgiveness", "work"], "evidence": "So if anyone cleanses himself of what is unfit, he will be a vessel for honor: sanctified, useful to the Master, and prepared for every good work."}, {"label": "Co-heir with Christ", "reference": "Romans 8:17", "topics": ["family", "grief", "future"], "evidence": "And if we are children, then we are heirs: heirs of God and co-heirs with Christ—if indeed we suffer with Him, so that we may also be glorified with Him."}, {"label": "God’s Fellow Worker", "reference": "1 Corinthians 3:9", "topics": ["work", "purpose"], "evidence": "For we are God’s fellow workers; you are God’s field, God’s building."}, {"label": "Oak of Righteousness", "reference": "Isaiah 61:3", "topics": ["grief", "purpose"], "evidence": "to console the mourners in Zion—to give them a crown of beauty for ashes, the oil of joy for mourning, and a garment of praise for a spirit of despair. So they will be called oaks of righteousness, the planting of the LORD, that He may be glorified."}, {"label": "New Creation", "reference": "2 Corinthians 5:17", "topics": ["forgiveness", "purpose", "future"], "evidence": "Therefore if anyone is in Christ, he is a new creation. The old has passed away. Behold, the new has come!"}, {"label": "Sheep of His Pasture", "reference": "Psalm 100:3", "topics": ["fear", "lonely", "gratitude", "grief", "health", "celebration"], "evidence": "Know that the LORD is God. It is He who made us, and we are His; we are His people, and the sheep of His pasture."}, {"label": "Living Stone", "reference": "1 Peter 2:5", "topics": ["purpose", "faith", "lonely"], "evidence": "you also, like living stones, are being built into a spiritual house to be a holy priesthood, offering spiritual sacrifices acceptable to God through Jesus Christ."}, {"label": "Member of Christ’s Body", "reference": "1 Corinthians 12:27", "topics": ["lonely", "family", "purpose"], "evidence": "Now you are the body of Christ, and each of you is a member of it."}, {"label": "Child of Light", "reference": "Ephesians 5:8", "topics": ["faith", "forgiveness", "purpose"], "evidence": "For you were once darkness, but now you are light in the Lord. Walk as children of light,"}, {"label": "Heir of God", "reference": "Romans 8:17", "topics": ["future", "grief", "family"], "evidence": "And if we are children, then we are heirs: heirs of God and co-heirs with Christ—if indeed we suffer with Him, so that we may also be glorified with Him."}, {"label": "God’s Household", "reference": "Ephesians 2:19", "topics": ["lonely", "family"], "evidence": "Therefore you are no longer strangers and foreigners, but fellow citizens with the saints and members of God’s household,"}, {"label": "Branch", "reference": "John 15:5", "topics": ["faith", "purpose"], "evidence": "I am the vine and you are the branches. The one who remains in Me, and I in him, will bear much fruit. For apart from Me you can do nothing."}, {"label": "Disciple", "reference": "John 13:35", "topics": ["love", "faith", "purpose"], "evidence": "By this everyone will know that you are My disciples, if you love one another.”"}, {"label": "Servant of God", "reference": "1 Peter 2:16", "topics": ["humility", "work", "faith"], "evidence": "Live in freedom, but do not use your freedom as a cover-up for evil; live as servants of God."}, {"label": "Overcomer", "reference": "Revelation 3:21", "topics": ["fear", "faith", "future"], "evidence": "To the one who overcomes, I will grant the right to sit with Me on My throne, just as I overcame and sat down with My Father on His throne."}, {"label": "Fellow Citizen", "reference": "Ephesians 2:19", "topics": ["lonely", "family"], "evidence": "Therefore you are no longer strangers and foreigners, but fellow citizens with the saints and members of God’s household,"}, {"label": "Chosen People", "reference": "1 Peter 2:9", "topics": ["lonely", "purpose", "fear"], "evidence": "But you are a chosen people, a royal priesthood, a holy nation, a people for God’s own possession, to proclaim the virtues of Him who called you out of darkness into His marvelous light."}, {"label": "God’s Possession", "reference": "1 Peter 2:9", "topics": ["lonely", "fear", "purpose"], "evidence": "But you are a chosen people, a royal priesthood, a holy nation, a people for God’s own possession, to proclaim the virtues of Him who called you out of darkness into His marvelous light."}, {"label": "Brother or Sister of Jesus", "reference": "Matthew 12:50", "topics": ["family", "lonely"], "evidence": "For whoever does the will of My Father in heaven is My brother and sister and mother.”"}, {"label": "Free in Christ", "reference": "Galatians 5:1", "topics": ["forgiveness", "fear"], "evidence": "It is for freedom that Christ has set us free. Stand firm, then, and do not be encumbered once more by a yoke of slavery."}, {"label": "Anointed", "reference": "2 Corinthians 1:21", "topics": ["faith", "purpose"], "evidence": "Now it is God who establishes both us and you in Christ. He anointed us,"}, {"label": "God’s Image", "reference": "Genesis 1:27", "topics": ["purpose", "identity"], "evidence": "So God created man in His own image; in the image of God He created him; male and female He created them."}, {"label": "Faithful Brother or Sister", "reference": "Colossians 1:2", "topics": ["faith", "family"], "evidence": "To the saints and faithful brothers in Christ at Colossae: Grace and peace to you from God our Father."}, {"label": "Imitator of God", "reference": "Ephesians 5:1", "topics": ["love", "family", "purpose"], "evidence": "Be imitators of God, therefore, as beloved children,"}, {"label": "Righteousness of God", "reference": "2 Corinthians 5:21", "topics": ["forgiveness", "faith"], "evidence": "God made Him who knew no sin to be sin on our behalf, so that in Him we might become the righteousness of God."}, {"label": "Called Ones", "reference": "Revelation 17:14", "topics": ["purpose", "faith"], "evidence": "They will make war against the Lamb, and the Lamb will triumph over them, because He is Lord of lords and King of kings; and He will be accompanied by His called and chosen and faithful ones.”"}, {"label": "One Spirit with the Lord", "reference": "1 Corinthians 6:17", "topics": ["faith", "lonely"], "evidence": "But he who unites himself with the Lord is one with Him in spirit."}, {"label": "Complete in Christ", "reference": "Colossians 2:10", "topics": ["faith", "purpose"], "evidence": "And you have been made complete in Christ, who is the head over every ruler and authority."}, {"label": "Loved One", "reference": "Romans 9:25", "topics": ["lonely", "grief", "family"], "evidence": "As He says in Hosea: “I will call them ‘My People’ who are not My people, and I will call her ‘My Beloved’ who is not My beloved,”"}, {"label": "Bold in Hope", "reference": "2 Corinthians 3:12", "topics": ["fear", "future"], "evidence": "Therefore, since we have such a hope, we are very bold."}, {"label": "Treasured Possession", "reference": "Malachi 3:17", "topics": ["lonely", "purpose"], "evidence": "“They will be Mine,” says the LORD of Hosts, “on the day when I prepare My treasured possession. And I will spare them as a man spares his own son who serves him."}, {"label": "Letter of Christ", "reference": "2 Corinthians 3:3", "topics": ["purpose", "faith"], "evidence": "It is clear that you are a letter from Christ, the result of our ministry, written not with ink but with the Spirit of the living God, not on tablets of stone but on tablets of human hearts."}, {"label": "Clean", "reference": "John 15:3", "topics": ["forgiveness", "faith"], "evidence": "You are already clean because of the word I have spoken to you."}, {"label": "Children of Wisdom", "reference": "Luke 7:35", "topics": ["future", "purpose"], "evidence": "But wisdom is vindicated by all her children.”"}, {"label": "Soldier of Christ", "reference": "2 Timothy 2:3", "topics": ["faith", "fear"], "evidence": "Join me in suffering, like a good soldier of Christ Jesus."}, {"label": "Godly", "reference": "Psalm 4:3", "topics": ["faith", "purpose"], "evidence": "Know that the LORD has set apart the godly for Himself; the LORD hears when I call to Him."}, {"label": "Blameless", "reference": "Philippians 2:15", "topics": ["forgiveness", "purpose"], "evidence": "so that you may be blameless and pure, children of God without fault in a crooked and perverse generation, in which you shine as lights in the world"}, {"label": "Tree Planted by Water", "reference": "Jeremiah 17:8", "topics": ["fear", "faith"], "evidence": "He is like a tree planted by the waters that sends out its roots toward the stream. It does not fear when the heat comes, and its leaves are always green. It does not worry in a year of drought, nor does it cease to produce fruit."}, {"label": "Faithful Ones", "reference": "Revelation 17:14", "topics": ["faith", "purpose"], "evidence": "They will make war against the Lamb, and the Lamb will triumph over them, because He is Lord of lords and King of kings; and He will be accompanied by His called and chosen and faithful ones.”"}, {"label": "Right-doer", "reference": "1 John 3:7", "topics": ["forgiveness", "purpose"], "evidence": "Little children, let no one deceive you: The one who practices righteousness is righteous, just as Christ is righteous."}, {"label": "Ready for Good Work", "reference": "2 Timothy 2:21", "topics": ["work", "purpose"], "evidence": "So if anyone cleanses himself of what is unfit, he will be a vessel for honor: sanctified, useful to the Master, and prepared for every good work."}, {"label": "Holy and Beloved", "reference": "Colossians 3:12", "topics": ["love", "lonely", "gratitude"], "evidence": "Therefore, as the elect of God, holy and beloved, clothe yourselves with hearts of compassion, kindness, humility, gentleness, and patience."}, {"label": "People of God", "reference": "1 Peter 2:10", "topics": ["lonely", "family"], "evidence": "Once you were not a people, but now you are the people of God; once you had not received mercy, but now you have received mercy."}, {"label": "More than Conquerors", "reference": "Romans 8:37", "topics": ["fear", "grief"], "evidence": "No, in all these things we are more than conquerors through Him who loved us."}, {"label": "Children of Promise", "reference": "Galatians 4:28", "topics": ["future", "family"], "evidence": "Now you, brothers, like Isaac, are children of promise."}, {"label": "Children of the Day", "reference": "1 Thessalonians 5:5", "topics": ["faith", "fear"], "evidence": "For you are all sons of the light and sons of the day; we do not belong to the night or to the darkness."}, {"label": "God’s Building", "reference": "1 Corinthians 3:9", "topics": ["work", "purpose"], "evidence": "For we are God’s fellow workers; you are God’s field, God’s building."}, {"label": "Holy Priesthood", "reference": "1 Peter 2:5", "topics": ["faith", "purpose"], "evidence": "you also, like living stones, are being built into a spiritual house to be a holy priesthood, offering spiritual sacrifices acceptable to God through Jesus Christ."}, {"label": "Fellow Heirs", "reference": "Ephesians 3:6", "topics": ["family", "lonely"], "evidence": "This mystery is that through the gospel the Gentiles are fellow heirs, fellow members of the body, and fellow partakers of the promise in Christ Jesus."}, {"label": "Disciples", "reference": "John 8:31", "topics": ["faith", "purpose"], "evidence": "So He said to the Jews who had believed Him, “If you continue in My word, you are truly My disciples."}, {"label": "Brothers and Sisters", "reference": "Hebrews 2:11", "topics": ["family", "lonely"], "evidence": "For both the One who sanctifies and those who are sanctified are of the same family. So Jesus is not ashamed to call them brothers."}, {"label": "Blessed Peacemakers", "reference": "Matthew 5:9", "topics": ["family", "love"], "evidence": "Blessed are the peacemakers, for they will be called sons of God."}, {"label": "Pure in Heart", "reference": "Matthew 5:8", "topics": ["forgiveness", "faith"], "evidence": "Blessed are the pure in heart, for they will see God."}, {"label": "Merciful", "reference": "Matthew 5:7", "topics": ["love", "forgiveness"], "evidence": "Blessed are the merciful, for they will be shown mercy."}, {"label": "Poor in Spirit", "reference": "Matthew 5:3", "topics": ["humility", "grief"], "evidence": "“Blessed are the poor in spirit, for theirs is the kingdom of heaven."}, {"label": "Firstfruits", "reference": "James 1:18", "topics": ["purpose", "faith"], "evidence": "He chose to give us birth through the word of truth, that we would be a kind of firstfruits of His creation."}, {"label": "God’s Flock", "reference": "1 Peter 5:2", "topics": ["faith", "lonely"], "evidence": "Be shepherds of God’s flock that is among you, watching over them not out of compulsion, but willingly, as God would have you; not out of greed, but out of eagerness;"}, {"label": "His People", "reference": "Psalm 95:7", "topics": ["faith", "lonely"], "evidence": "For He is our God, and we are the people of His pasture, the sheep under His care. Today, if you hear His voice,"}, {"label": "Beloved Children", "reference": "Ephesians 5:1", "topics": ["family", "love", "gratitude", "celebration"], "evidence": "Be imitators of God, therefore, as beloved children,"}, {"label": "Children of Abraham", "reference": "Galatians 3:7", "topics": ["faith", "family"], "evidence": "Understand, then, that those who have faith are sons of Abraham."}, {"label": "Heirs According to Promise", "reference": "Galatians 3:29", "topics": ["future", "faith"], "evidence": "And if you belong to Christ, then you are Abraham’s seed and heirs according to the promise."}, {"label": "Children of the Living God", "reference": "Romans 9:26", "topics": ["family", "lonely"], "evidence": "and, “It will happen that in the very place where it was said to them, ‘You are not My people,’ they will be called ‘sons of the living God.’”"}, {"label": "Those Who Give Thanks", "reference": "Psalm 50:23", "topics": ["gratitude", "celebration"], "evidence": "He who sacrifices a thank offering honors Me, and to him who rightly orders his way, I will show the salvation of God.”"}, {"label": "Worshipers", "reference": "John 4:23", "topics": ["gratitude", "celebration", "faith"], "evidence": "But a time is coming and has now come when the true worshipers will worship the Father in spirit and in truth, for the Father is seeking such as these to worship Him."}, {"label": "Recipients of Mercy", "reference": "1 Peter 2:10", "topics": ["gratitude", "celebration", "forgiveness", "health"], "evidence": "Once you were not a people, but now you are the people of God; once you had not received mercy, but now you have received mercy."}, {"label": "Those Comforted by God", "reference": "2 Corinthians 1:4", "topics": ["health", "grief", "fear"], "evidence": "who comforts us in all our troubles, so that we can comfort those in any trouble with the comfort we ourselves have received from God."}, {"label": "Those Who Hope in the Lord", "reference": "Isaiah 40:31", "topics": ["health", "fear", "future"], "evidence": "But those who wait upon the LORD will renew their strength; they will mount up with wings like eagles; they will run and not grow weary, they will walk and not faint."}, {"label": "Those Who Wait for the Lord", "reference": "Psalm 27:14", "topics": ["health", "fear", "future"], "evidence": "Wait patiently for the LORD; be strong and courageous. Wait patiently for the LORD!"}, {"label": "Those Who Love God", "reference": "Romans 8:28", "topics": ["love", "gratitude", "faith"], "evidence": "And we know that God works all things together for the good of those who love Him, who are called according to His purpose."}, {"label": "Those Who Bear Fruit", "reference": "John 15:8", "topics": ["love", "faith", "purpose"], "evidence": "This is to My Father’s glory, that you bear much fruit, proving yourselves to be My disciples."}, {"label": "Those Who Abide in Christ", "reference": "John 15:5", "topics": ["love", "faith", "health"], "evidence": "I am the vine and you are the branches. The one who remains in Me, and I in him, will bear much fruit. For apart from Me you can do nothing."}];
const discoveredIdentityIndex=[{"label": "Those Who Mourn", "reference": "Matthew 5:4", "topics": ["grief"], "evidence": "Blessed are those who mourn, for they will be comforted."}, {"label": "Those Who Hunger for Righteousness", "reference": "Matthew 5:6", "topics": ["faith", "purpose"], "evidence": "Blessed are those who hunger and thirst for righteousness, for they will be filled."}, {"label": "Those Persecuted for Righteousness", "reference": "Matthew 5:10", "topics": ["fear", "faith"], "evidence": "Blessed are those who are persecuted because of righteousness, for theirs is the kingdom of heaven."}, {"label": "Sheep Who Follow Jesus", "reference": "John 10:27", "topics": ["future", "fear", "faith"], "evidence": "My sheep listen to My voice; I know them, and they follow Me."}, {"label": "Servants of Righteousness", "reference": "Romans 6:18", "topics": ["forgiveness", "faith"], "evidence": "You have been set free from sin and have become slaves to righteousness."}, {"label": "Those Led by the Spirit", "reference": "Romans 8:14", "topics": ["future", "faith"], "evidence": "For all who are led by the Spirit of God are sons of God."}, {"label": "Temple of the Holy Spirit", "reference": "1 Corinthians 6:19", "topics": ["faith", "purpose"], "evidence": "Do you not know that your body is a temple of the Holy Spirit who is in you, whom you have received from God? You are not your own;"}, {"label": "Those Sharing the Heavenly Calling", "reference": "Hebrews 3:1", "topics": ["purpose", "faith"], "evidence": "Therefore, holy brothers, who share in the heavenly calling, set your focus on Jesus, the apostle and high priest whom we confess."}, {"label": "Born Again", "reference": "1 Peter 1:23", "topics": ["forgiveness", "faith"], "evidence": "For you have been born again, not of perishable seed, but of imperishable, through the living and enduring word of God."}, {"label": "Priests to God", "reference": "Revelation 1:6", "topics": ["purpose", "gratitude"], "evidence": "who has made us to be a kingdom, priests to His God and Father—to Him be the glory and power forever and ever! Amen."}, {"label": "Christ’s Church (Ecclesia)", "reference": "Matthew 16:18", "topics": ["faith", "purpose", "love"], "evidence": "And I tell you that you are Peter, and on this rock I will build My church, and the gates of Hades will not prevail against it."}];
const reviewedIdentityIndex=[{"label": "Washed", "reference": "1 Corinthians 6:11", "topics": ["forgiveness", "faith"], "evidence": "And that is what some of you were. But you were washed, you were sanctified, you were justified, in the name of the Lord Jesus Christ and by the Spirit of our God."}, {"label": "Sanctified", "reference": "Hebrews 10:10", "topics": ["faith", "forgiveness"], "evidence": "And by that will, we have been sanctified through the sacrifice of the body of Jesus Christ once for all."}, {"label": "Justified Through Faith", "reference": "Romans 5:1", "topics": ["forgiveness", "faith"], "evidence": "Therefore, since we have been justified through faith, we have peace with God through our Lord Jesus Christ,"}, {"label": "Shielded by God’s Power", "reference": "1 Peter 1:5", "topics": ["fear", "health"], "evidence": "who through faith are shielded by God’s power for the salvation that is ready to be revealed in the last time."}, {"label": "Alive with Christ", "reference": "Ephesians 2:5", "topics": ["faith", "gratitude"], "evidence": "made us alive with Christ even when we were dead in our trespasses. It is by grace you have been saved!"}, {"label": "Sealed with the Holy Spirit", "reference": "Ephesians 1:13", "topics": ["faith", "fear"], "evidence": "And in Him, having heard and believed the word of truth—the gospel of your salvation—you were sealed with the promised Holy Spirit,"}, {"label": "Rich in Faith", "reference": "James 2:5", "topics": ["faith", "work"], "evidence": "Listen, my beloved brothers: Has not God chosen the poor of this world to be rich in faith and to inherit the kingdom He promised those who love Him?"}, {"label": "Called to Be Holy", "reference": "1 Corinthians 1:2", "topics": ["faith", "purpose"], "evidence": "To the church of God in Corinth, to those sanctified in Christ Jesus and called to be holy, together with all those everywhere who call on the name of our Lord Jesus Christ, their Lord and ours:"}];
const expandedSymbolicIndex=[{"label": "Bride of Christ", "reference": "Revelation 19:7", "topics": ["love", "faith"], "kind": "collective", "evidence": "Let us rejoice and be glad and give Him the glory. For the marriage of the Lamb has come, and His bride has made herself ready."}, {"label": "Like Jesus", "reference": "1 John 4:17", "topics": ["love", "faith"], "kind": "direct", "evidence": "In this way, love has been perfected among us, so that we may have confidence on the day of judgment; for in this world we are just like Him."}, {"label": "Oil Poured Out", "reference": "Song of Solomon 1:3", "topics": ["gratitude", "celebration", "love", "faith"], "kind": "interpretive", "evidence": "The fragrance of your perfume is pleasing; your name is like perfume poured out. No wonder the maidens adore you.", "keywords": ["praise", "worship", "devotion", "surrender", "might", "glorify", "love"], "context": "Symbolic application: giving love, praise and might before and for the Lord."}, {"label": "New Wineskin", "reference": "Matthew 9:17", "topics": ["faith", "forgiveness"], "kind": "interpretive", "evidence": "Neither do men pour new wine into old wineskins. If they do, the skins will burst, the wine will spill, and the wineskins will be ruined. Instead, they pour new wine into new wineskins, and both are preserved.”"}, {"label": "Repairer of Broken Walls", "reference": "Isaiah 58:12", "topics": ["purpose", "family", "work"], "kind": "conditional", "evidence": "Your people will rebuild the ancient ruins; you will restore the age-old foundations; you will be called Repairer of the Breach, Restorer of the Streets of Dwelling."}, {"label": "Healed", "reference": "1 Peter 2:24", "topics": ["forgiveness", "faith"], "kind": "conditional", "evidence": "He Himself bore our sins in His body on the tree, so that we might die to sin and live to righteousness. “By His stripes you are healed.”"}, {"label": "Restorer of Streets with Dwellings", "reference": "Isaiah 58:12", "topics": ["purpose", "work", "family"], "kind": "conditional", "evidence": "Your people will rebuild the ancient ruins; you will restore the age-old foundations; you will be called Repairer of the Breach, Restorer of the Streets of Dwelling."}, {"label": "Healthy", "reference": "Mark 2:17", "topics": ["faith", "forgiveness"], "kind": "interpretive", "evidence": "On hearing this, Jesus told them, “It is not the healthy who need a doctor, but the sick. I have not come to call the righteous, but sinners.”"}, {"label": "Clean", "reference": "John 15:3", "topics": ["forgiveness", "faith"], "kind": "direct", "evidence": "You are already clean because of the word I have spoken to you."}, {"label": "Sign", "reference": "Isaiah 8:18", "topics": ["purpose", "faith"], "kind": "interpretive", "evidence": "Here am I, and the children the LORD has given me as signs and symbols in Israel from the LORD of Hosts, who dwells on Mount Zion."}, {"label": "City of Righteousness", "reference": "Isaiah 1:26", "topics": ["purpose", "faith"], "kind": "collective", "evidence": "I will restore your judges as at first, and your counselors as at the beginning. After that you will be called the City of Righteousness, the Faithful City.”"}, {"label": "Leader, the Head", "reference": "Deuteronomy 28:13", "topics": ["purpose", "work"], "kind": "conditional", "evidence": "The LORD will make you the head and not the tail; you will only move upward and never downward, if you hear and carefully follow the commandments of the LORD your God, which I am giving you today."}, {"label": "Wonder", "reference": "Isaiah 8:18 & Psalm 71:7 & Psalm 139:14 & Psalm 77:14", "topics": ["gratitude", "purpose"], "kind": "interpretive", "evidence": "Here am I, and the children the LORD has given me as signs and symbols in Israel from the LORD of Hosts, who dwells on Mount Zion.", "supportingContext": "Psalm 77:14 describes God, not His people."}, {"label": "Faithful City", "reference": "Isaiah 1:26", "topics": ["faith", "purpose"], "kind": "collective", "evidence": "I will restore your judges as at first, and your counselors as at the beginning. After that you will be called the City of Righteousness, the Faithful City.”"}, {"label": "Sparkle Like a Jewel", "reference": "Zechariah 9:16", "topics": ["gratitude", "lonely"], "kind": "symbolic", "evidence": "On that day the LORD their God will save them as the flock of His people; for like jewels in a crown they will sparkle over His land."}, {"label": "Miracle/Sign", "reference": "Psalm 71:7", "topics": ["fear", "gratitude"], "kind": "interpretive", "evidence": "I have become a portent to many, but You are my strong refuge."}, {"label": "Prisoners of Hope", "reference": "Zechariah 9:12", "topics": ["fear", "future", "grief"], "kind": "collective", "evidence": "Return to your stronghold, O prisoners of hope; even today I declare that I will restore to you double."}, {"label": "The Lord’s Portion", "reference": "Deuteronomy 32:9", "topics": ["lonely", "faith"], "kind": "collective", "evidence": "But the LORD’s portion is His people, Jacob His allotted inheritance."}, {"label": "A Crown of Beauty", "reference": "Isaiah 62:3", "topics": ["lonely", "purpose"], "kind": "collective", "evidence": "You will be a crown of glory in the hand of the LORD, a royal diadem in the palm of your God."}, {"label": "A Royal Diadem", "reference": "Isaiah 62:3", "topics": ["lonely", "purpose"], "kind": "collective", "evidence": "You will be a crown of glory in the hand of the LORD, a royal diadem in the palm of your God."}, {"label": "Apple of His Eye", "reference": "Zechariah 2:8", "topics": ["fear", "lonely"], "kind": "symbolic", "evidence": "For this is what the LORD of Hosts says: “After His Glory has sent Me against the nations that have plundered you—for whoever touches you touches the apple of His eye—"}, {"label": "A Watered Garden", "reference": "Isaiah 58:11", "topics": ["faith", "grief"], "kind": "conditional", "evidence": "The LORD will always guide you; He will satisfy you in a sun-scorched land and strengthen your frame. You will be like a well-watered garden, like a spring whose waters never fail."}, {"label": "A Spring Whose Waters Never Fail", "reference": "Isaiah 58:11", "topics": ["faith", "grief"], "kind": "conditional", "evidence": "The LORD will always guide you; He will satisfy you in a sun-scorched land and strengthen your frame. You will be like a well-watered garden, like a spring whose waters never fail."}, {"label": "A Garden Locked", "reference": "Song of Solomon 4:12", "topics": ["faith", "love"], "kind": "interpretive", "evidence": "My sister, my bride, you are a garden locked up, a spring enclosed, a fountain sealed."}, {"label": "The Excellent Ones", "reference": "Psalm 16:3", "topics": ["faith", "love"], "kind": "direct", "evidence": "As for the saints in the land, they are the excellence in whom all my delight resides."}, {"label": "Children of the Free Woman", "reference": "Galatians 4:31", "topics": ["forgiveness", "faith"], "kind": "collective", "evidence": "Therefore, brothers, we are not children of the slave woman, but of the free woman."}, {"label": "Fellow Citizens with the Saints", "reference": "Ephesians 2:19", "topics": ["lonely", "family"], "kind": "collective", "evidence": "Therefore you are no longer strangers and foreigners, but fellow citizens with the saints and members of God’s household,"}, {"label": "Firstfruits of His Creation", "reference": "James 1:18", "topics": ["purpose", "gratitude"], "kind": "symbolic", "evidence": "He chose to give us birth through the word of truth, that we would be a kind of firstfruits of His creation."}];
const deepIdentityIndex=[{"label": "Branch of My Planting", "reference": "Isaiah 60:21", "topics": ["purpose", "faith"], "kind": "collective", "keywords": ["glorify God", "planted by God", "spiritual growth"], "context": "Restored Zion; collective prophetic imagery.", "evidence": "Then all your people will be righteous; they will possess the land forever; they are the branch of My planting, the work of My hands, so that I may be glorified."}, {"label": "A People the Lord Has Blessed", "reference": "Isaiah 61:9", "topics": ["gratitude", "family"], "kind": "collective", "keywords": ["generations", "descendants", "blessed family"], "context": "Restoration of Zion and its descendants.", "evidence": "Their descendants will be known among the nations, and their offspring among the peoples. All who see them will acknowledge that they are a people the LORD has blessed."}, {"label": "Tree Planted by the Waters", "reference": "Jeremiah 17:8", "topics": ["fear", "faith"], "kind": "conditional", "keywords": ["drought", "roots", "trust in the Lord", "dry season"], "context": "Describes the person who trusts in the Lord (verse 7).", "evidence": "He is like a tree planted by the waters that sends out its roots toward the stream. It does not fear when the heat comes, and its leaves are always green. It does not worry in a year of drought, nor does it cease to produce fruit."}, {"label": "Letter from Christ", "reference": "2 Corinthians 3:3", "topics": ["purpose", "faith"], "kind": "symbolic", "keywords": ["testimony", "written on hearts", "living testimony"], "context": "Paul describes the Corinthian believers.", "evidence": "It is clear that you are a letter from Christ, the result of our ministry, written not with ink but with the Spirit of the living God, not on tablets of stone but on tablets of human hearts."}, {"label": "Flourishing Palm Tree", "reference": "Psalm 92:12", "topics": ["faith", "purpose"], "kind": "symbolic", "keywords": ["flourish", "old age", "fruit in old age"], "context": "Comparison explicitly applied to the righteous.", "evidence": "The righteous will flourish like a palm tree, and grow like a cedar in Lebanon."}, {"label": "Cedar of Lebanon", "reference": "Psalm 92:12", "topics": ["faith", "purpose"], "kind": "symbolic", "keywords": ["cedar", "endurance", "grow strong"], "context": "Comparison explicitly applied to the righteous.", "evidence": "The righteous will flourish like a palm tree, and grow like a cedar in Lebanon."}];
const intentIdentityIndex=[{"label": "Disciple", "reference": "John 13:35", "topics": ["love"], "kind": "description", "context": "Conditional sign of discipleship: love one another.", "evidence": "By this everyone will know that you are My disciples, if you love one another.”", "intent": "love"}, {"label": "Imitator of God", "reference": "Ephesians 5:1", "topics": ["love"], "kind": "description", "context": "Exhortation to imitate God; verse 2 calls believers to walk in love.", "evidence": "Be imitators of God, therefore, as beloved children,", "intent": "love"}, {"label": "Children of the Most High", "reference": "Luke 6:35", "topics": ["love"], "kind": "description", "context": "Conditional association with loving enemies and doing good.", "evidence": "But love your enemies, do good to them, and lend to them, expecting nothing in return. Then your reward will be great, and you will be sons of the Most High; for He is kind to the ungrateful and wicked.", "intent": "love"}, {"label": "Merciful", "reference": "Matthew 5:7", "topics": ["love"], "kind": "description", "context": "Beatitude describing those who show mercy.", "evidence": "Blessed are the merciful, for they will be shown mercy.", "intent": "love"}, {"label": "Good Stewards of God’s Grace", "reference": "1 Peter 4:10", "topics": ["love"], "kind": "description", "context": "Use gifts to serve one another.", "evidence": "As good stewards of the manifold grace of God, each of you should use whatever gift he has received to serve one another.", "intent": "love"}, {"label": "Those Born of God", "reference": "1 John 4:7", "topics": ["love"], "kind": "description", "context": "Love for one another as evidence of birth from God.", "evidence": "Beloved, let us love one another, because love comes from God. Everyone who loves has been born of God and knows God.", "intent": "love"}, {"label": "Servants of One Another", "reference": "Galatians 5:13", "topics": ["love"], "kind": "description", "context": "Exhortation to serve one another in love.", "evidence": "For you, brothers, were called to freedom; but do not use your freedom as an opportunity for the flesh. Rather, serve one another in love.", "intent": "love"}, {"label": "Those Who Seek His Face", "reference": "Psalm 24:6", "topics": ["prayer"], "kind": "description", "context": "Description of the generation seeking God.", "evidence": "Such is the generation of those who seek Him, who seek Your face, O God of Jacob. Selah", "intent": "prayer"}, {"label": "The Godly", "reference": "Psalm 4:3", "topics": ["prayer"], "kind": "description", "context": "Psalmist connects being set apart with God hearing prayer.", "evidence": "Know that the LORD has set apart the godly for Himself; the LORD hears when I call to Him.", "intent": "prayer"}, {"label": "Those Who Call Upon Him in Truth", "reference": "Psalm 145:18", "topics": ["prayer"], "kind": "description", "context": "God is near to those calling on Him in truth.", "evidence": "The LORD is near to all who call on Him, to all who call out to Him in truth.", "intent": "prayer"}, {"label": "His Elect Who Cry Out to Him", "reference": "Luke 18:7", "topics": ["prayer"], "kind": "description", "context": "Parable about persistent prayer and justice.", "evidence": "Will not God bring about justice for His elect who cry out to Him day and night? Will He delay in helping them?", "intent": "prayer"}, {"label": "Friend", "reference": "John 15:15", "topics": ["prayer"], "kind": "description", "context": "Jesus addresses disciples as friends; fellowship application.", "evidence": "No longer do I call you servants, for a servant does not understand what his master is doing. But I have called you friends, because everything I have learned from My Father I have made known to you.", "intent": "prayer"}, {"label": "True Worshipers", "reference": "John 4:23", "topics": ["prayer"], "kind": "description", "context": "Worship in spirit and truth.", "evidence": "But a time is coming and has now come when the true worshipers will worship the Father in spirit and in truth, for the Father is seeking such as these to worship Him.", "intent": "prayer"}, {"label": "Children of God", "reference": "Romans 8:16", "topics": ["prayer"], "kind": "description", "context": "Spirit testifies to adoption; verse 15 describes calling Abba Father.", "evidence": "The Spirit Himself testifies with our spirit that we are God’s children.", "intent": "prayer"}];
const spiritualIntentIndex=[{"label": "Overcomer", "reference": "Revelation 3:21", "topics": [], "kind": "description", "context": "Promise to the one who overcomes; not a guarantee of effortless victory.", "evidence": "To the one who overcomes, I will grant the right to sit with Me on My throne, just as I overcame and sat down with My Father on His throne.", "intent": "temptation"}, {"label": "Those Who Resist the Devil", "reference": "James 4:7", "topics": [], "kind": "description", "context": "Exhortation to submit to God and resist the devil.", "evidence": "Submit yourselves, then, to God. Resist the devil, and he will flee from you.", "intent": "temptation"}, {"label": "Those Who Belong to Christ", "reference": "Galatians 5:24", "topics": [], "kind": "description", "context": "Those belonging to Christ have crucified the flesh with its passions.", "evidence": "Those who belong to Christ Jesus have crucified the flesh with its passions and desires.", "intent": "temptation"}, {"label": "Children of Light", "reference": "Ephesians 5:8", "topics": [], "kind": "description", "context": "Believers are called to walk as children of light.", "evidence": "For you were once darkness, but now you are light in the Lord. Walk as children of light,", "intent": "temptation"}, {"label": "Vessel for Honor", "reference": "2 Timothy 2:21", "topics": [], "kind": "description", "context": "Conditional metaphor of cleansing and readiness for good work.", "evidence": "So if anyone cleanses himself of what is unfit, he will be a vessel for honor: sanctified, useful to the Master, and prepared for every good work.", "intent": "repentance"}, {"label": "Washed and Sanctified", "reference": "1 Corinthians 6:11", "topics": [], "kind": "description", "context": "Paul describes the changed status of believers.", "evidence": "And that is what some of you were. But you were washed, you were sanctified, you were justified, in the name of the Lord Jesus Christ and by the Spirit of our God.", "intent": "repentance"}, {"label": "New Creation", "reference": "2 Corinthians 5:17", "topics": [], "kind": "description", "context": "Identity of those in Christ.", "evidence": "Therefore if anyone is in Christ, he is a new creation. The old has passed away. Behold, the new has come!", "intent": "repentance"}, {"label": "Those Who Confess Their Sins", "reference": "1 John 1:9", "topics": [], "kind": "description", "context": "Conditional description connected to forgiveness and cleansing.", "evidence": "If we confess our sins, He is faithful and just to forgive us our sins and to cleanse us from all unrighteousness.", "intent": "repentance"}, {"label": "Those Who Fear the Lord", "reference": "Psalm 25:12", "topics": [], "kind": "description", "context": "God instructs those who fear Him in the way to choose.", "evidence": "Who is the man who fears the LORD? He will instruct him in the path chosen for him.", "intent": "wisdom"}, {"label": "The Wise", "reference": "Daniel 12:3", "topics": [], "kind": "description", "context": "Prophetic description of the wise shining; not a promise of worldly success.", "evidence": "Then the wise will shine like the brightness of the heavens, and those who lead many to righteousness will shine like the stars forever and ever.", "intent": "wisdom"}, {"label": "Those Who Are Spiritual", "reference": "1 Corinthians 2:15", "topics": [], "kind": "description", "context": "Paul contrasts spiritual discernment with merely natural understanding.", "evidence": "The spiritual man judges all things, but he himself is not subject to anyone’s judgment.", "intent": "wisdom"}, {"label": "Those Trained by Discipline", "reference": "Hebrews 12:11", "topics": [], "kind": "description", "context": "Discipline yields righteous fruit to those trained by it.", "evidence": "No discipline seems enjoyable at the time, but painful. Later on, however, it yields a harvest of righteousness and peace to those who have been trained by it.", "intent": "endurance"}, {"label": "Those Who Endure", "reference": "James 1:12", "topics": [], "kind": "description", "context": "Blessing for persevering under trial.", "evidence": "Blessed is the man who perseveres under trial, because when he has stood the test, he will receive the crown of life that God has promised to those who love Him.", "intent": "endurance"}, {"label": "Those Who Wait for the Lord", "reference": "Isaiah 40:31", "topics": [], "kind": "description", "context": "Poetic promise of renewed strength for those waiting on God.", "evidence": "But those who wait upon the LORD will renew their strength; they will mount up with wings like eagles; they will run and not grow weary, they will walk and not faint.", "intent": "endurance"}, {"label": "More Than Conquerors", "reference": "Romans 8:37", "topics": [], "kind": "description", "context": "Victory through divine love amid suffering, not absence of suffering.", "evidence": "No, in all these things we are more than conquerors through Him who loved us.", "intent": "endurance"}];
const devotionIntentIndex=[{"label": "Living Sacrifice", "reference": "Romans 12:1", "topics": [], "kind": "description", "context": "Metaphor of offering the body to God in worship.", "evidence": "Therefore I urge you, brothers, on account of God’s mercy, to offer your bodies as living sacrifices, holy and pleasing to God, which is your spiritual service of worship.", "intent": "worship"}, {"label": "Holy Priesthood", "reference": "1 Peter 2:5", "topics": [], "kind": "description", "context": "Collective identity offering spiritual sacrifices through Christ.", "evidence": "you also, like living stones, are being built into a spiritual house to be a holy priesthood, offering spiritual sacrifices acceptable to God through Jesus Christ.", "intent": "worship"}, {"label": "Those Who Minister to the Lord", "reference": "Acts 13:2", "topics": [], "kind": "description", "context": "Description of worship and fasting in the Antioch church.", "evidence": "While they were worshiping the Lord and fasting, the Holy Spirit said, “Set apart for Me Barnabas and Saul for the work to which I have called them.”", "intent": "worship"}, {"label": "Circumcision Who Worship by the Spirit", "reference": "Philippians 3:3", "topics": [], "kind": "description", "context": "Collective identity contrasted with confidence in the flesh.", "evidence": "For it is we who are the circumcision, we who worship by the Spirit of God, who glory in Christ Jesus, and who put no confidence in the flesh—", "intent": "worship"}, {"label": "Ambassadors for Christ", "reference": "2 Corinthians 5:20", "topics": [], "kind": "description", "context": "Paul describes the ministry of reconciliation.", "evidence": "Therefore we are ambassadors for Christ, as though God were making His appeal through us. We implore you on behalf of Christ: Be reconciled to God.", "intent": "purpose"}, {"label": "God’s Workmanship", "reference": "Ephesians 2:10", "topics": [], "kind": "description", "context": "Created in Christ for good works.", "evidence": "For we are God’s workmanship, created in Christ Jesus to do good works, which God prepared in advance as our way of life.", "intent": "purpose"}, {"label": "Fellow Workers of God", "reference": "1 Corinthians 3:9", "topics": [], "kind": "description", "context": "Paul describes ministry workers in God’s service.", "evidence": "For we are God’s fellow workers; you are God’s field, God’s building.", "intent": "purpose"}, {"label": "Royal Priesthood", "reference": "1 Peter 2:9", "topics": [], "kind": "description", "context": "Collective calling to proclaim God’s excellencies.", "evidence": "But you are a chosen people, a royal priesthood, a holy nation, a people for God’s own possession, to proclaim the virtues of Him who called you out of darkness into His marvelous light.", "intent": "purpose"}, {"label": "Children of Abraham", "reference": "Galatians 3:7", "topics": [], "kind": "description", "context": "Those of faith are described as Abraham’s children.", "evidence": "Understand, then, that those who have faith are sons of Abraham.", "intent": "obedience"}, {"label": "Obedient Children", "reference": "1 Peter 1:14", "topics": [], "kind": "description", "context": "Exhortation to holiness rather than former desires.", "evidence": "As obedient children, do not conform to the passions of your former ignorance.", "intent": "obedience"}, {"label": "Friends of Jesus", "reference": "John 15:14", "topics": [], "kind": "description", "context": "Conditional description tied to obedience to Jesus.", "evidence": "You are My friends if you do what I command you.", "intent": "obedience"}, {"label": "Those Who Hear and Keep the Word", "reference": "Luke 11:28", "topics": [], "kind": "description", "context": "Blessing tied to hearing and keeping God’s word.", "evidence": "But He replied, “Blessed rather are those who hear the word of God and obey it.”", "intent": "obedience"}, {"label": "Those Who Have Their Senses Trained", "reference": "Hebrews 5:14", "topics": [], "kind": "description", "context": "Maturity through practice discerning good and evil.", "evidence": "But solid food is for the mature, who by constant use have trained their senses to distinguish good from evil.", "intent": "maturity"}, {"label": "Those Being Transformed", "reference": "2 Corinthians 3:18", "topics": [], "kind": "description", "context": "Transformation into the Lord’s image by the Spirit.", "evidence": "And we, who with unveiled faces all reflect the glory of the Lord, are being transformed into His image with intensifying glory, which comes from the Lord, who is the Spirit.", "intent": "maturity"}, {"label": "Those Rooted and Built Up in Christ", "reference": "Colossians 2:7", "topics": [], "kind": "description", "context": "Exhortation to established faith and thanksgiving.", "evidence": "rooted and built up in Him, established in the faith as you were taught, and overflowing with thankfulness.", "intent": "maturity"}, {"label": "Those Who Grow in Grace", "reference": "2 Peter 3:18", "topics": [], "kind": "description", "context": "Exhortation to growth in grace and knowledge of Christ.", "evidence": "But grow in the grace and knowledge of our Lord and Savior Jesus Christ. To Him be the glory both now and to the day of eternity. Amen.", "intent": "maturity"}];
const discernmentIntentIndex=[{"label": "Those Who Have the Mind of Christ", "reference": "1 Corinthians 2:16", "topics": [], "kind": "description", "context": "Paul contrasts spiritual understanding with merely human judgment.", "evidence": "“For who has known the mind of the Lord, so as to instruct Him?” But we have the mind of Christ.", "intent": "wisdom"}, {"label": "Those Who Seek the Lord and Understand Justice", "reference": "Proverbs 28:5", "topics": [], "kind": "description", "context": "Proverb associates seeking the Lord with understanding justice.", "evidence": "Evil men do not understand justice, but those who seek the LORD comprehend fully.", "intent": "wisdom"}, {"label": "Those Who Discern What Is Best", "reference": "Philippians 1:10", "topics": [], "kind": "description", "context": "Paul prays for discernment flowing from love and knowledge.", "evidence": "so that you may be able to test and prove what is best and may be pure and blameless for the day of Christ,", "intent": "wisdom"}, {"label": "Those Who Meditate on His Testimonies", "reference": "Psalm 119:99", "topics": [], "kind": "description", "context": "Psalmist attributes insight to meditation on God’s testimonies.", "evidence": "I have more insight than all my teachers, for Your testimonies are my meditation.", "intent": "wisdom"}, {"label": "Those Whose Hearts Are Steadfast", "reference": "Psalm 112:7", "topics": [], "kind": "description", "context": "The righteous person trusts God even in the face of bad news.", "evidence": "He does not fear bad news; his heart is steadfast, trusting in the LORD.", "intent": "endurance"}, {"label": "Those Whose Strength Is in God", "reference": "Psalm 84:5", "topics": [], "kind": "description", "context": "Blessing of pilgrims who find strength in God.", "evidence": "Blessed are those whose strength is in You, whose hearts are set on pilgrimage.", "intent": "endurance"}, {"label": "Those Who Have Faith and Preserve Their Souls", "reference": "Hebrews 10:39", "topics": [], "kind": "description", "context": "Collective contrast with shrinking back; context urges endurance.", "evidence": "But we are not of those who shrink back and are destroyed, but of those who have faith and preserve their souls.", "intent": "endurance"}, {"label": "Saints Who Persevere", "reference": "Revelation 14:12", "topics": [], "kind": "description", "context": "Perseverance expressed in faith and keeping God’s commandments.", "evidence": "Here is a call for the perseverance of the saints, who keep the commandments of God and the faith of Jesus.", "intent": "endurance"}];
const maturityReviewIndex=[{"label": "Doers of the Word", "reference": "James 1:22", "topics": [], "kind": "description", "context": "James urges action rather than hearing alone.", "evidence": "Be doers of the word, and not hearers only. Otherwise, you are deceiving yourselves.", "intent": "obedience"}, {"label": "Slaves of Righteousness", "reference": "Romans 6:18", "topics": [], "kind": "description", "context": "Paul describes freedom from sin and service to righteousness.", "evidence": "You have been set free from sin and have become slaves to righteousness.", "intent": "obedience"}, {"label": "Those Who Walk According to the Spirit", "reference": "Romans 8:4", "topics": [], "kind": "description", "context": "Paul contrasts walking according to the Spirit with the flesh.", "evidence": "so that the righteous standard of the law might be fulfilled in us, who do not walk according to the flesh but according to the Spirit.", "intent": "obedience"}, {"label": "Those Who Bear Much Fruit", "reference": "John 15:8", "topics": [], "kind": "description", "context": "Jesus connects fruitfulness with discipleship and abiding in him.", "evidence": "This is to My Father’s glory, that you bear much fruit, proving yourselves to be My disciples.", "intent": "maturity"}, {"label": "Those Who Put On the New Self", "reference": "Colossians 3:10", "topics": [], "kind": "description", "context": "Renewal in knowledge according to the Creator’s image.", "evidence": "and have put on the new self, which is being renewed in knowledge in the image of its Creator.", "intent": "maturity"}, {"label": "Those Who Are Built Together", "reference": "Ephesians 2:22", "topics": [], "kind": "description", "context": "Collective growth into a dwelling for God by the Spirit.", "evidence": "And in Him you too are being built together into a dwelling place for God in His Spirit.", "intent": "maturity"}, {"label": "Fragrance of Christ", "reference": "2 Corinthians 2:15", "topics": [], "kind": "description", "context": "Paul describes the ministry as Christ’s fragrance to God; devotional application.", "evidence": "For we are to God the sweet aroma of Christ among those who are being saved and those who are perishing.", "intent": "worship"}, {"label": "Those Who Offer a Sacrifice of Praise", "reference": "Hebrews 13:15", "topics": [], "kind": "description", "context": "Exhortation to continually praise God through Jesus.", "evidence": "Through Jesus, therefore, let us continually offer to God a sacrifice of praise, the fruit of lips that confess His name.", "intent": "worship"}];
const covenantReviewIndex=[{"label": "Those Who Keep His Covenant", "reference": "Psalm 103:18", "topics": [], "kind": "description", "context": "Read with verses 17–18: covenant faithfulness and remembering his precepts.", "evidence": "to those who keep His covenant and remember to obey His precepts.", "intent": "obedience"}, {"label": "Those Who Seek Him with All Their Heart", "reference": "Psalm 119:2", "topics": [], "kind": "description", "context": "Seeking God wholeheartedly is linked with keeping his testimonies.", "evidence": "Blessed are those who keep His testimonies and seek Him with all their heart.", "intent": "prayer"}, {"label": "Those Who Love Christ and Keep His Commands", "reference": "John 14:21", "topics": [], "kind": "description", "context": "Jesus links obedience with love and fellowship, not a guarantee of worldly success.", "evidence": "Whoever has My commandments and keeps them is the one who loves Me. The one who loves Me will be loved by My Father, and I will love him and reveal Myself to him.”", "intent": "obedience"}];
const foundingDiscoveryIndex=[{"label": "Blessed", "reference": "Psalm 1:1", "topics": [], "keywords": ["blessing", "delight in your word"], "kind": "description", "evidence": "Blessed is the man who does not walk in the counsel of the wicked, or set foot on the path of sinners, or sit in the seat of mockers."}, {"label": "Tree Planted by Streams of Water", "reference": "Psalm 1:3", "topics": [], "keywords": ["dry season", "rooted", "fruitfulness"], "kind": "symbolic", "evidence": "He is like a tree planted by streams of water, yielding its fruit in season, whose leaf does not wither, and who prospers in all he does."}, {"label": "Those Who Yield Fruit in Season", "reference": "Psalm 1:3", "topics": [], "keywords": ["fruitfulness", "bear fruit", "waiting season"], "kind": "description", "evidence": "He is like a tree planted by streams of water, yielding its fruit in season, whose leaf does not wither, and who prospers in all he does."}, {"label": "Those Whose Leaf Does Not Wither", "reference": "Psalm 1:3", "topics": [], "keywords": ["dry season", "discouragement", "persevere"], "kind": "symbolic", "evidence": "He is like a tree planted by streams of water, yielding its fruit in season, whose leaf does not wither, and who prospers in all he does."}, {"label": "Those Who Prosper", "reference": "Psalm 1:3", "topics": [], "keywords": ["righteous living", "fruitfulness"], "kind": "conditional", "evidence": "He is like a tree planted by streams of water, yielding its fruit in season, whose leaf does not wither, and who prospers in all he does."}, {"label": "Those Whose Youth Is Renewed Like the Eagle’s", "reference": "Psalm 103:5", "topics": [], "keywords": ["renew my strength", "weary", "aging"], "kind": "symbolic", "evidence": "who satisfies you with good things, so that your youth is renewed like the eagle’s."}, {"label": "The Righteous Who Rise Again", "reference": "Proverbs 24:16", "topics": [], "keywords": ["fall again", "setback", "resilience", "overcome"], "kind": "description", "evidence": "For though a righteous man may fall seven times, he still gets up; but the wicked stumble in bad times."}, {"label": "Recipients of Renewed Mercies", "reference": "Lamentations 3:23", "topics": [], "keywords": ["new morning", "mercy", "new beginning"], "kind": "description", "evidence": "They are new every morning; great is Your faithfulness!"}, {"label": "Those Favored by God", "reference": "Psalm 30:5", "topics": [], "keywords": ["favor", "sorrow", "discouragement"], "kind": "description", "evidence": "For His anger is fleeting, but His favor lasts a lifetime. Weeping may stay the night, but joy comes in the morning."}, {"label": "Those Whose Joy Comes in the Morning", "reference": "Psalm 30:5", "topics": [], "keywords": ["weeping", "sorrow", "joy again"], "kind": "description", "evidence": "For His anger is fleeting, but His favor lasts a lifetime. Weeping may stay the night, but joy comes in the morning."}, {"label": "Those Who Walk the Highway of Holiness", "reference": "Isaiah 35:8", "topics": [], "keywords": ["wilderness", "holiness", "desert"], "kind": "symbolic", "evidence": "And there will be a highway called the Way of Holiness. The unclean will not travel it—only those who walk in the Way—and fools will not stray onto it."}, {"label": "Those Illuminated by the Light of Life", "reference": "Job 33:30", "topics": [], "keywords": ["darkness", "light of life", "restoration"], "kind": "symbolic", "evidence": "to bring back his soul from the Pit, that he may be enlightened with the light of life."}, {"label": "Those Redeemed from the Pit", "reference": "Job 33:30", "topics": [], "keywords": ["pit", "despair", "restoration"], "kind": "description", "evidence": "to bring back his soul from the Pit, that he may be enlightened with the light of life."}, {"label": "Those Who Treasure God's Word in Their Hearts", "reference": "Psalm 119:11", "topics": [], "keywords": ["store your word", "treasure your word", "resist sin"], "kind": "description", "evidence": "I have hidden Your word in my heart that I might not sin against You."}, {"label": "The Righteous Who Heed God's Warning", "reference": "Ezekiel 3:21", "topics": [], "keywords": ["heed warning", "turn from sin", "repentance"], "kind": "conditional", "evidence": "But if you warn the righteous man not to sin, and he does not sin, he will indeed live because he heeded your warning, and you will have saved yourself.”"}, {"label": "Those Born of Him", "reference": "1 John 2:29", "topics": [], "keywords": ["born of god", "practice righteousness"], "kind": "description", "evidence": "If you know that He is righteous, you also know that everyone who practices righteousness has been born of Him."}, {"label": "Those Who Rule Their Own Spirit", "reference": "Proverbs 16:32", "topics": [], "keywords": ["self control", "anger", "patience"], "kind": "description", "evidence": "He who is slow to anger is better than a warrior, and he who controls his temper is greater than one who captures a city."}, {"label": "Those Who Speak Gracious Words", "reference": "Proverbs 16:24", "topics": [], "keywords": ["gracious words", "kind speech", "encourage others"], "kind": "description", "evidence": "Pleasant words are a honeycomb, sweet to the soul and healing to the bones."}, {"label": "Those Who Bring Sweetness to the Soul", "reference": "Proverbs 16:24", "topics": [], "keywords": ["sweetness to the soul", "encouraging words"], "kind": "interpretive", "evidence": "Pleasant words are a honeycomb, sweet to the soul and healing to the bones."}, {"label": "Polished Arrow", "reference": "Isaiah 49:2", "topics": [], "keywords": ["polished arrow", "hidden preparation", "set apart"], "kind": "interpretive", "evidence": "He made My mouth like a sharp sword; He hid Me in the shadow of His hand. He made Me like a polished arrow; He hid Me in His quiver."}, {"label": "Those Hidden in His Quiver", "reference": "Isaiah 49:2", "topics": [], "keywords": ["hidden season", "hidden preparation", "quiver"], "kind": "interpretive", "evidence": "He made My mouth like a sharp sword; He hid Me in the shadow of His hand. He made Me like a polished arrow; He hid Me in His quiver."}, {"label": "Those Equipped for Every Good Work", "reference": "2 Timothy 3:17", "topics": [], "keywords": ["equipped", "good work", "calling"], "kind": "description", "evidence": "so that the man of God may be complete, fully equipped for every good work."}, {"label": "Those Sanctified in Truth", "reference": "John 17:17", "topics": [], "keywords": ["sanctify", "truth", "set apart"], "kind": "description", "evidence": "Sanctify them by the truth; Your word is truth."}, {"label": "Those Not of This World", "reference": "John 17:16", "topics": [], "keywords": ["not of this world", "worldly pressure"], "kind": "description", "evidence": "They are not of the world, just as I am not of the world."}];
function prayerIdentityCatalog(){
 // Curated identities verified against the bundled BSB corpus at build time.
 // The original Names worksheet remains unchanged; reviewed additions are merged here.
 return [...scriptureIdentityIndex.filter(x=>!expandedSymbolicIndex.some(y=>y.label.toLowerCase()===x.label.toLowerCase())), ...discoveredIdentityIndex, ...reviewedIdentityIndex.filter(x=>!expandedSymbolicIndex.some(y=>y.label.toLowerCase()===x.label.toLowerCase())), ...expandedSymbolicIndex.filter(x=>!deepIdentityIndex.some(y=>identityFamily(y.label)===identityFamily(x.label))), ...deepIdentityIndex,...foundingDiscoveryIndex];
}
// Interpret the speaker's stance across the whole request, not its first sentence.
// Positive mentions of family, work or health are not automatically requests for repair.
function prayerStance(request){
 const text=request.toLowerCase();
 const count=rx=>(text.match(rx)||[]).length;
 const joy=count(/\b(thank(?:s|ful|sgiving)?|gratitude|grateful|rejoic(?:e|ing)|joy(?:ful)?|celebrat(?:e|ion|ing)|prais(?:e|ing)|worship|bless(?:ed|ings)?|answered prayers?|faithfulness|goodness|glory|delight)\b/gi);
 const trouble=count(/\b(struggl(?:e|ing)|pain|sick|illness|griev(?:e|ing)|loss|died|anxi(?:ety|ous)|afraid|fear|worried|worry|debt|unemployed|broken|conflict|hurt|forgiv(?:e|eness)|restore|restoration|need help|please heal|please provide)\b/gi);
 return {joy,trouble,celebration:joy>=3&&joy>=trouble*2};
}
const celebrationPrayerTopic={id:'celebration',title:'Rejoice in His Faithfulness',refs:['Psalm 126:3','Philippians 4:4','1 Thessalonians 5:16','Psalm 100:4'],prayer:'Thank You for prayers answered and blessings received. Deepen their joy and gratitude; let their praise overflow into worship, generosity, and encouragement for others.',score:0};
// Distinguish a primary concern from incidental words and secondary concerns.
// Deterministic: identical text and identical catalog yield identical selections.
function prayerTopicMatches(request){
 const lower=request.toLowerCase();
 const stance=prayerStance(request);
 const scored=prayerPatterns.map((t,i)=>{
  let hits=(lower.match(new RegExp(t.pattern.source,'gi'))||[]).length;
  // A generic "love" or "father" is not enough to imply a relationship problem.
  if(t.id==='family' && !/\b(wife|husband|marriage|married|spouse|divorce|relationship|relationships|son|daughter|children|child|kids|parent|mother|brother|sister|family)\b/i.test(lower))hits=0;
  const emphases={
   grief:/\b(grieving|grief|bereavement|mourning|heartbroken|brokenhearted|death|died|passed away|loss of someone|lost someone)\b/gi,
   lonely:/\b(lonely|isolated|abandoned|rejected|friendless)\b/gi,
   family:/\b(marriage|husband|wife|children|kids|parenting|family)\b/gi,
   future:/\b(decisions|decision|guidance|uncertainty|future|choices)\b/gi,
   health:/\b(cancer|diagnosis|illness|surgery|hospital)\b/gi,
   forgiveness:/\b(forgiveness|repent|guilt|shame)\b/gi
  };
  const emphasis=emphases[t.id]?(lower.match(emphases[t.id])||[]).length:0;
  // In a predominantly joyful request, do not turn mentions of loved ones
  // into implied family conflict, or mentions of provision into financial need.
  if(stance.celebration && ['family','future','work','fear','forgiveness'].includes(t.id))hits=0;
  return {...t,score:hits*2+(hits?emphasis*4:0),order:i};
 }).filter(t=>t.score>0).sort((a,b)=>b.score-a.score||a.order-b.order);
 const growth=prayerGrowthMatches(request);
 // A relative's death is grief, not an unrelated family-relations request.
 const griefIsPresent=scored.some(t=>t.id==='grief');
 const joyfulMention=growth.some(t=>t.id==='gratitude') && !stance.trouble;
 const contextual=scored.filter(t=>!(griefIsPresent&&t.id==='family') && !(joyfulMention&&['family','work'].includes(t.id)&&! /\b(conflict|argument|fight|struggl|problem|need|shortage|unemployed|debt)\b/i.test(request)));
 const combined=[...growth,...contextual];
 if(stance.celebration && !growth.some(t=>t.id==='gratitude'))combined.push({...celebrationPrayerTopic,score:Math.max(20,stance.joy*5),order:-1});
 return combined.sort((a,b)=>b.score-a.score||a.order-b.order);
}
function identityFamily(label){
 const key=label.toLowerCase().normalize('NFKC').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const families=[["those born of him","those born of god"],["polished arrow","those hidden in his quiver"],["those who speak gracious words","those who bring sweetness to the soul"],["those favored by god","those whose joy comes in the morning"],["tree planted by water","tree planted by the waters","tree planted by streams of water","those who yield fruit in season","those whose leaf does not wither","those who prosper"],["those equipped for every good work","ready for good work","vessel of honor"],["those redeemed from the pit","those illuminated by the light of life"],["doers of the word","those who hear and keep the word"],["those who endure","saints who persevere"],["those who bear fruit","those who bear much fruit"],["ambassador","ambassadors for christ","ambassador for christ"],["handiwork","gods workmanship","workmanship"],["friend","friends of jesus","friend of jesus"],["vessel for honor","vessel of honor","ready for good work"],["light","child of light","children of light","children of the day"],["letter from christ","letter of christ"],["tree planted by the waters","tree planted by streams of water"],["flourishing palm tree","cedar of lebanon"],['sign','wonder','miracle sign'],['repairer of broken walls','restorer of streets with dwellings'],['city of righteousness','faithful city'],['a crown of beauty','a royal diadem'],['a watered garden','a spring whose waters never fail'],['fellow citizen','fellow citizens with the saints'],['firstfruits','firstfruits of his creation'],['children of god','child of god','children of the living god'],['elect','chosen','chosen people','chosen ones'],['beloved','loved one','beloved children','holy and beloved'],['disciple','disciples'],['heir of god','fellow heirs','co heir with christ','heirs according to promise'],['gods possession','treasured possession'],['temple','temple of the holy spirit'],['light','child of light','children of the day'],['sheep of his pasture','sheep who follow jesus','gods flock'],['people of god','his people'],['holy priesthood','royal priesthood','priests to god'],['vessel of honor','ready for good work'],['those who hope in the lord','those who wait for the lord'],['saints','called to be holy']];
 return families.find(f=>f.includes(key))?.[0]||key;
}
function wordUpIntents(request){
 const lower=request.toLowerCase();
 const intents=new Set();
 const normalized=lower.replace(/[’']/g,"'");
 if(/\b(love|loving|care for|show kindness to|serve)\s+(others|other people|one another|my neighbou?r|my enemies|our enemies|people)\b|\b(compassion|kindness|mercy|patience)\s+(for|toward|towards|with)\s+(others|people|my neighbou?r|those|everyone)\b|\b(love|forgive|bless|be kind to)\s+(those who|the people who)\b|\b(be more loving|love people better|love as you love|love like jesus)\b/.test(normalized))intents.add('love');
 if(/\b(hear|listen to|answer)\s+(my|our)\s+prayers?\b|\b(seek your face|draw near to you|come into your presence|hear my cry|hear us|listen to me|closer to you|call upon you|cry out to you|seek you|hear me when i pray)\b/.test(normalized))intents.add('prayer');
 if(/\b(resist temptation|overcome temptation|fight temptation|resist the devil|spiritual warfare|tempted to sin)\b/.test(normalized))intents.add("temptation");
 if(/\b(cleanse me|wash away my sins|turn away from sin|repent of my sins|clean heart|forgive my sins)\b/.test(normalized))intents.add("repentance");
 if(/\b(grow in wisdom|give me wisdom|grant me wisdom|spiritual discernment|discern your will|help me discern|wise decisions|distinguish right from wrong|know what is right|understand your will)\b/.test(normalized))intents.add("wisdom");
 if(/\b(endure this trial|persevere through|strength to endure|keep going through|endure suffering|patient in suffering|not give up|remain steadfast|keep trusting through)\b/.test(normalized))intents.add("endurance");
 if(/\b(surrender to you|offer my life|worship you|praise your name|give you glory|living sacrifice)\b/.test(normalized))intents.add("worship");
 if(/\b(my calling|your purpose for me|serve your kingdom|spiritual authority|ministry of reconciliation|use me for your glory)\b/.test(normalized))intents.add("purpose");
 if(/\b((?<!walk in )obedience to your word|obey your word|walk by faith|trust and obey|follow your commands|faithful obedience|keep your commandments)\b/.test(normalized))intents.add("obedience");
 if(/\b(grow in wisdom|grow in faith|grow spiritually|spiritual maturity|mature in christ|become more like christ|transform my heart|grow in grace)\b/.test(normalized))intents.add("maturity");
 return intents;
}
function prayerExpandedNames(request,matched){
 const lower=request.toLowerCase();
 const intents=wordUpIntents(request);
 const catalog=[...(wordUpPersonalContext(request).intercession?[{label:"Those Renewed Day by Day",reference:"2 Corinthians 4:16",kind:"description",topics:["health"],keywords:["chronic pain","exhausted","illness","suffering"]}]:[]),...prayerIdentityCatalog(),...[...intentIdentityIndex,...spiritualIntentIndex,...devotionIntentIndex,...discernmentIntentIndex,...maturityReviewIndex,...covenantReviewIndex].filter(x=>intents.has(x.intent))];
 const tokens=new Set(lower.match(/[a-z]+/g)||[]);
 const primary=matched[0],secondary=matched[1];
 const scored=catalog.filter(item=>{const n={name:item.label,ref:item.reference};return Boolean(wordUpPersonalApplication(n,wordUpPersonalContext(request),request)||wordUpApplication(n,new Set([...intents,...(n.name==='Oil Poured Out'&&/praise|worship|devotion/i.test(request)?['worship']:[]),...(n.name==='Tree Planted by the Waters'&&/drought|dry season/i.test(request)?['endurance']:[]),...(n.name==='Flourishing Palm Tree'&&/old age|later years|flourish/i.test(request)?['maturity']:[])]))||releaseApplications[n.name]);}).map((item,i)=>{
  const rule=prayerIdentityRules.find(r=>r.name.toLowerCase()===item.label.toLowerCase());
  const topics=[...new Set([...(rule?.topics||[]),...(item.topics||[])])];
  const primaryWeight=primary&&topics.includes(primary.id)?32:0;
  const secondaryWeight=matched.slice(1).reduce((sum,t)=>sum+(topics.includes(t.id)?Math.min(t.score,5)*2:0),0);
  const wordScore=rule?rule.words.reduce((n,w)=>n+(tokens.has(w)?5:0),0):0;
  const labelScore=item.label.toLowerCase().split(/\W+/).reduce((n,w)=>n+(w.length>3&&tokens.has(w)?2:0),0);
  // Specific contextual associations outrank broad identities, without random rotation.
  const contextual={
   grief:{'Loved One':22,'Beloved':20,'Friend':19,'Redeemed':13,'Faith-filled Ones':6,'Wise & Enlightened':-24,'Imitator of God':-22},
   lonely:{'Friend':25,'Beloved':22,'Loved One':20,'Children of God':13,'Wise & Enlightened':-20},
   family:{'Imitator of God':17,'Children of God':14,'Wise & Enlightened':10},
   future:{'Wise & Enlightened':20,'Handiwork':15,'Faith-filled Ones':11},
   forgiveness:{'Redeemed':25,'Holy & Clean':20,'Righteousness of God':17,'Beloved':12},
   health:{'Beloved':16,'Friend':12,'Those Comforted by God':25,'Those Who Hope in the Lord':22,'Sheep of His Pasture':18},
   gratitude:{'Those Who Give Thanks':25,'Worshipers':22,'Recipients of Mercy':20,'Redeemed':15},
   love:{'Disciple':25,'Merciful':22,'Blessed Peacemakers':20,'Those Who Love God':18,'Beloved Children':16},
   fear:{'Faith-filled Ones':18,'Beloved':14,'Friend':12},
   purpose:{'Handiwork':20,'Chosen':15,'Ambassador':14},
   work:{'Handiwork':18,'Ready for Good Work':16,'Wise & Enlightened':12},
   celebration:{'Loved One':24,'Love-filled (for others)':23,'Beloved':22,'Imitator of God':12,'Wise & Enlightened':-20,'Ready for Good Work':-12}
  };
  const adjustment=(item.keywords||[]).reduce((n,w)=>n+((w.includes(" ")?lower.includes(w):tokens.has(w))?24:0),0);
  // Broad topic membership is weaker evidence than a specific prayer association.
  const specific=adjustment+wordScore+labelScore+(intents.has(item.intent)?100:0);
  const broadWeight=wordUpBroadIdentityWeight(request,item.label);
  const relevance=primaryWeight+secondaryWeight+specific+broadWeight;
  return {...item,score:relevance,specific:specific+broadWeight,i};
 });
 scored.sort((a,b)=>b.score-a.score||a.label.localeCompare(b.label));
 const strong=scored.some(x=>x.specific>=24);
 const best=scored[0]?.score||0;
 const chosen=[],used=new Set();
 const active=wordUpBroadMatches(request).filter(i=>i!==6 && broadIdentityLinks[i]);
 // Cover distinct explicit needs before filling remaining slots by relevance.
 for(const i of active){
  if(chosen.length>=7)break;
  const links=i===3?["Those Who Mourn",...broadIdentityLinks[i]]:i===4?["Free in Christ",...broadIdentityLinks[i]]:i===2?["Those Comforted by God",...broadIdentityLinks[i]]:i===30?["Prisoners of Hope",...broadIdentityLinks[i]]:broadIdentityLinks[i];
  if(chosen.some(n=>links.includes(n.name)) && ![2,30].includes(i))continue;
  const item=([2,3,4,30].includes(i)?links.map(label=>scored.find(x=>x.label===label&&!used.has(identityFamily(x.label)))).find(Boolean):scored.find(x=>links.includes(x.label)&&!used.has(identityFamily(x.label))));
  if(item&&!(item.label==='Children of Wisdom'&&wordUpPersonalContext(request).careWisdom)){chosen.push({name:item.label,ref:item.reference,kind:item.kind,context:item.context});used.add(identityFamily(item.label));}
 }
 for(const item of scored){
  if(chosen.length>=7)break;
  const normalized=identityFamily(item.label);
  if(used.has(normalized)||item.score<=0)continue;
  if(item.label==='Children of Wisdom'&&wordUpPersonalContext(request).careWisdom)continue;
  // Contextual coverage must not determine eligibility; rank by scriptural relevance.
  if(strong && item.specific===0 && item.score<best*0.5)continue;
  chosen.push({name:item.label,ref:item.reference,kind:item.kind,context:item.context});used.add(normalized);
  if(chosen.length===7)break;
 }
 return chosen;
}
function prayerMatches(request){
 const lower=request.toLowerCase();
 const matched=prayerTopicMatches(request);
 const primary=matched[0]||{id:'general',title:'Bring Your Heart to God',refs:['Psalm 46:1','James 1:5','Philippians 4:6','Psalm 34:18'],prayer:'Give strength for the concerns expressed here, wisdom for each next step, and hope in Your faithfulness.'};
 // Keep every explicitly supported concern, including separate and supporting threads.
 // A topic requires an actual keyword match; primary priority affects ordering, not inclusion.
 const concerns=matched.length?matched:[primary];
 const terms=[...new Set((lower.match(/[a-z]{4,}/g)||[]).filter(w=>!prayerStopWords.has(w)))];
 const indexed=[...verses.map(v=>({reference:v.reference,summary:v.summary||'',theme:v.theme||''})),...studyData.R.map(v=>({reference:v.reference,summary:v.note||'',theme:v.section||''}))];
 const scored=indexed.map(v=>({...v,score:terms.reduce((n,w)=>n+((v.summary+' '+v.theme).toLowerCase().includes(w)?1:0),0)})).filter(v=>v.score>=2).sort((a,b)=>b.score-a.score);
 const refs=[...new Set([...concerns.slice(0,4).map(t=>t.refs[0]),...primary.refs.slice(1),...concerns.slice(1).flatMap(t=>t.refs.slice(1)),...scored.slice(0,2).map(v=>v.reference)])].slice(0,4);
 const names=prayerExpandedNames(request,concerns);
 // Interpret supporting themes according to what the person actually said.
 // Preserve broad topic detection and Scripture/name selection unchanged.
 const relationalConflict=/\b(conflict|argument|arguing|fight|fighting|division|estranged|broken trust|betrayal|resentment|reconcile|reconciliation|relationship problems|marriage problems|misunderstanding|hurt by|forgive (?:my|our|a|someone|them|him|her))\b/i.test(request);
 const familyDecision=/\b(decision|decisions|choice|choices|direction|future|responsibilit|depend|impact|affect|consider|wisdom|discernment)\b/i.test(request);
 const familyContext=relationalConflict?'Bring peace, patience, reconciliation, and wisdom to listen and care for one another in strained relationships.':familyDecision?'Give wisdom to consider how these choices affect family and those who depend on this person; help them act with integrity, compassion, and foresight.':'Bless the family and relationships mentioned, strengthen their bonds of love, and help them support and encourage one another.';
 const discernmentContext=/\b(discern|wise counsel|scripture|understanding|guidance|god.s will|your will|opportunit|right path)\b/i.test(request)?'Grant discernment through Scripture, sound counsel, and patient reflection; help them distinguish appealing opportunities from wise choices without rushing ahead. ':'';
 const fragments=concerns.map(t=>t.id==='family'?familyContext:t.id==='future'?t.prayer+' '+discernmentContext:t.prayer);
 return {title:primary.title,refs,names,prayer:fragments.join(' '),topic:primary.id,secondary:concerns[1]?.id||'',topics:concerns.map(t=>t.id),request};
}
// Reviewed applications are activated only by an explicitly recognized prayer intention.
const wordUpApplications={
  "Disciple": [
    [
      "love",
      "know the love of Jesus dwelling in them and receive strength to love others as He has loved them (John 13:34–35)"
    ]
  ],
  "Imitator of God": [
    [
      "love",
      "know themselves as Your beloved children and receive grace to reflect the self-giving love of Christ toward others (Ephesians 5:1–2)"
    ]
  ],
  "Children of the Most High": [
    [
      "love",
      "reflect Your very nature in how they love others; pour Your love into their heart through the Holy Spirit, teaching them to love as You love, for You are kind even to the ungrateful and wicked (Luke 6:35; Romans 5:5)"
    ]
  ],
  "Merciful": [
    [
      "love",
      "know the richness of Your mercy toward them and receive a merciful heart toward others (Matthew 5:7; Ephesians 2:4–5)"
    ]
  ],
  "Good Stewards of God’s Grace": [
    [
      "love",
      "receive strength from You to share the gifts of Your grace in love, so that others may encounter Your goodness (1 Peter 4:10–11)"
    ]
  ],
  "Those Born of God": [
    [
      "love",
      "know Your love as those born of You, and let the love You first showed them overflow toward others (1 John 4:7–11,19)"
    ]
  ],
  "Servants of One Another": [
    [
      "love",
      "know the freedom Christ gives and receive His love as the strength to serve others freely (Galatians 5:1,13)"
    ]
  ],
  "Those Who Seek His Face": [
    [
      "prayer",
      "find their hearts drawn toward Your presence, trusting Your invitation to seek Your face as they pray (Psalm 24:6; Psalm 27:8)"
    ]
  ],
  "The Godly": [
    [
      "prayer",
      "find peace in Your faithful attention to their prayer, remembering that You set apart the godly for Yourself (Psalm 4:3,8)"
    ]
  ],
  "Those Who Call Upon Him in Truth": [
    [
      "prayer",
      "know Your nearness as they call upon You, and receive grace to bring their hearts before You in truth (Psalm 145:18)"
    ]
  ],
  "His Elect Who Cry Out to Him": [
    [
      "prayer",
      "find hope in Your justice and faithful care, receiving strength not to lose heart as they cry out to You (Luke 18:1–7)"
    ]
  ],
  "Friend": [
    [
      "prayer",
      "know the friendship of Jesus, who makes known what He has heard from the Father, and draw near in trusting prayer (John 15:15)"
    ]
  ],
  "True Worshipers": [
    [
      "prayer",
      "know Your desire for worshipers and receive grace to draw near in spirit and truth (John 4:23–24)"
    ]
  ],
  "Children of God": [
    [
      "prayer",
      "know You as Father through the Spirit of adoption, who bears witness to their belonging as they pray (Romans 8:15–16)"
    ]
  ],
  "Overcomer": [
    [
      "temptation",
      "find strength in the victory of Jesus and receive grace to remain faithful when temptation comes (Revelation 3:21; Hebrews 4:15–16)"
    ]
  ],
  "Those Who Resist the Devil": [
    [
      "temptation",
      "find refuge in Your nearness and receive grace to submit to You and resist the devil (James 4:6–8)"
    ]
  ],
  "Those Who Belong to Christ": [
    [
      "temptation",
      "know their belonging to Christ and receive strength through Your Spirit to turn from the desires of the flesh (Galatians 5:16,24–25)"
    ]
  ],
  "Children of Light": [
    [
      "temptation",
      "know the light they have in the Lord and receive grace to resist darkness and walk in His goodness (Ephesians 5:8–9)"
    ]
  ],
  "Vessel for Honor": [
    [
      "repentance",
      "know Your desire to make them useful to You, and receive cleansing and strength to turn from sin toward good work (2 Timothy 2:21)"
    ]
  ],
  "Washed and Sanctified": [
    [
      "repentance",
      "find hope in the cleansing You provide through Jesus and the Spirit, receiving grace to turn away from sin (1 Corinthians 6:11)"
    ]
  ],
  "New Creation": [
    [
      "repentance",
      "know the new life You give in Christ and receive grace to leave behind the old ways as they turn toward You (2 Corinthians 5:17–18)"
    ]
  ],
  "Those Who Confess Their Sins": [
    [
      "repentance",
      "know Your faithfulness and justice in forgiving and cleansing, and receive courage to confess their sins before You (1 John 1:9)"
    ]
  ],
  "Those Who Endure": [
    [
      "endurance",
      "find hope in Your promise to those who love You and receive strength to remain steadfast through trial (James 1:12)"
    ]
  ],
  "Those Who Wait for the Lord": [
    [
      "endurance",
      "know You as the everlasting God who does not grow weary and receive renewed strength as they wait upon You (Isaiah 40:28–31)"
    ]
  ],
  "More Than Conquerors": [
    [
      "endurance",
      "know that hardship cannot separate them from Your love in Christ, and receive courage to persevere through Him who loves them (Romans 8:35–39)"
    ]
  ],
  "Those Trained by Discipline": [
    [
      "endurance",
      "know Your fatherly care and receive grace to endure Your training, bearing its fruit of righteousness and peace (Hebrews 12:5–11)"
    ]
  ],
  "Doers of the Word": [
    [
      "obedience",
      "know Your Word as the truth that gives freedom and receive grace to put it into practice (James 1:22–25)"
    ]
  ],
  "Saints Who Persevere": [
    [
      "endurance",
      "find strength in the faithfulness of Jesus and receive grace to keep Your commandments and persevere through hardship (Revelation 14:12)"
    ]
  ],
  "Those Who Discern What Is Best": [
    [
      "wisdom",
      "receive love from You that abounds in knowledge and discernment, so they may recognize what is best and bear fruit through Jesus Christ (Philippians 1:9–11)"
    ]
  ],
  "Those Who Fear the Lord": [
    [
      "wisdom",
      "know Your goodness as the One who instructs those who fear You, and receive wisdom to discern the way they should choose (Psalm 25:8–12)"
    ]
  ],
  "Those Who Grow in Grace": [
    [
      "maturity",
      "grow in the grace and knowledge of Jesus Christ, trusting His grace to sustain their spiritual growth (2 Peter 3:18)"
    ]
  ],
  "Those Who Minister to the Lord": [
    [
      "worship",
      "know the privilege of ministering to You and receive grace to offer worship and attend to the Holy Spirit (Acts 13:2)"
    ]
  ],
  "Those Who Seek the Lord and Understand Justice": [
    [
      "wisdom",
      "discern Your will through the understanding You give those who seek You, remembering that righteousness and justice are the foundation of Your throne (Proverbs 28:5; Psalm 89:14)"
    ]
  ],
  "Living Sacrifice": [
    [
      "worship",
      "know the depth of Your mercy and receive grace to surrender their life to You as an offering of worship (Romans 12:1–2)"
    ]
  ],
  "Those Who Have the Mind of Christ": [
    [
      "wisdom",
      "receive understanding through Your Spirit, who reveals the things of God, and discern Your will with the mind of Christ (1 Corinthians 2:10–16)"
    ]
  ],
  "Those Who Meditate on His Testimonies": [
    [
      "wisdom",
      "know You as their teacher and receive understanding as they meditate on Your testimonies (Psalm 119:99,102)"
    ]
  ],
  "Those Whose Hearts Are Steadfast": [
    [
      "endurance",
      "find security in Your faithfulness and receive a steadfast heart that trusts You through hardship (Psalm 112:7–8)"
    ]
  ],
  "Those Whose Strength Is in God": [
    [
      "endurance",
      "know You as their source of strength and receive courage to continue their journey with You (Psalm 84:5–7)"
    ]
  ],
  "Beloved": [
    [
      "lonely",
      "know that Your love in Christ cannot be separated from them by any circumstance, and receive assurance of belonging even in loneliness (Romans 1:7; Romans 8:38–39)"
    ],
    [
      "grief",
      "receive comfort in Your steadfast love, knowing that sorrow cannot separate them from the love of Christ (Romans 1:7; Romans 8:38–39)"
    ]
  ],
  "Sheep of His Pasture": [
    [
      "fear",
      "know You as their Shepherd and receive courage through Your presence even in the darkest valley (Psalm 100:3; Psalm 23:4)"
    ],
    [
      "lonely",
      "know the care of Jesus who knows His sheep, and find companionship in Your presence (Psalm 100:3; John 10:14)"
    ]
  ],
  "God’s Household": [
    [
      "lonely",
      "know that through Christ they are no longer strangers but members of Your household, and receive grace to find fellowship among Your people (Ephesians 2:18–19)"
    ]
  ],
  "Oak of Righteousness": [
    [
      "grief",
      "receive Your comfort in mourning and hope in Your restoring work, as Isaiah portrays Your planting for the display of Your glory (Isaiah 61:1–3)"
    ]
  ],
  "Living Stone": [
    [
      "lonely",
      "know Christ as the living Stone and receive encouragement through belonging to the spiritual house You are building (1 Peter 2:4–5)"
    ],
    [
      "purpose",
      "receive grace to serve You as part of the spiritual house You are building through Jesus Christ (1 Peter 2:4–5)"
    ]
  ],
  "Letter from Christ": [
    [
      "purpose",
      "receive the work of Your Spirit upon their heart so that their life may bear witness to Christ rather than relying on their own sufficiency (2 Corinthians 3:3–5)"
    ]
  ],
  "Letter of Christ": [
    [
      "purpose",
      "receive the work of Your Spirit upon their heart so that their life may bear witness to Christ rather than relying on their own sufficiency (2 Corinthians 3:3–5)"
    ]
  ],
  "Handiwork": [
    [
      "purpose",
      "know themselves as Your workmanship in Christ and receive grace to walk in the good works You prepared (Ephesians 2:8–10)"
    ]
  ],
  "Ambassador": [
    [
      "purpose",
      "receive grace to represent Christ through the message of reconciliation entrusted to His servants (2 Corinthians 5:18–20)"
    ]
  ],
  "Ambassadors for Christ": [
    [
      "purpose",
      "receive grace to represent Christ through the message of reconciliation entrusted to His servants (2 Corinthians 5:18–20)"
    ]
  ],
  "Witness": [
    [
      "purpose",
      "receive power through the Holy Spirit to bear witness to Jesus with faithfulness (Acts 1:8)"
    ]
  ],
  "God’s Fellow Worker": [
    [
      "purpose",
      "receive humility and strength to serve alongside Your people, trusting You as the One who gives growth (1 Corinthians 3:6–9)"
    ]
  ],
  "Fellow Workers of God": [
    [
      "purpose",
      "receive humility and strength to serve alongside Your people, trusting You as the One who gives growth (1 Corinthians 3:6–9)"
    ]
  ]
};
wordUpApplications['Oil Poured Out']=[['worship','receive grace to pour out their love, praise and strength before You, as a fragrant offering through Christ; let the poetic image of perfume poured out inspire devotion (Song of Solomon 1:3; Ephesians 5:2)']];
wordUpApplications['Tree Planted by the Waters']=[['endurance','receive strength from You as they trust in You through dry seasons, like a tree rooted beside water (Jeremiah 17:7–8)']];
wordUpApplications['Flourishing Palm Tree']=[['maturity','receive enduring fruitfulness through Your sustaining presence, even in later years (Psalm 92:12–15)']];
wordUpApplications['A Watered Garden']=[['love','receive Your guidance and strength as they extend compassionate care to those in need (Isaiah 58:7–11)']];
const wordUpIntentPhrases={worship:'surrender and worship',wisdom:'discern Your will',maturity:'grow spiritually',obedience:'obey Your Word',endurance:'persevere through hardship',love:'love others',prayer:'draw near to You in prayer',temptation:'resist temptation',repentance:'turn away from sin',purpose:'serve Your purpose'};
function wordUpApplication(n,intents){
 const row=(wordUpApplications[n.name]||[]).find(([intent])=>intents.has(intent));
 if(!row)return '';
 let phrase=row[1];
 if(n.name==='Those Who Grow in Grace'){
  const actions=[['worship','surrender'],['obedience','obey Your Word'],['endurance','persevere']].filter(([k])=>intents.has(k)).map(([,v])=>v);
  if(actions.length)phrase='receive grace to '+actions.join(', ')+' and '+phrase;
 }
 if(n.name==='Those Who Minister to the Lord'&&intents.has('maturity'))phrase='grow spiritually in the privilege of ministering to You, receiving grace to worship and attend to the Holy Spirit (Acts 13:2)';
 return phrase;
}
const broadPrayerTopics=[["healing|illness|chronic pain|surgery|physical healing|recovery from illness", "bring healing and relief, and sustain those who suffer through Your compassion", "Psalm 103:2–4"], ["emotional healing|trauma|heartbreak|past hurts", "bind up wounded hearts and restore hope through Your nearness", "Psalm 147:3"], ["mental health|depression|intrusive thoughts|anxiety|panic attacks", "grant peace and compassionate support in distress, without shame", "Psalm 34:18"], ["bereavement|grief|grieving|passed away|mourning", "comfort those who mourn with Your presence", "2 Corinthians 1:3–4"], ["addiction|sobriety|substance abuse|unhealthy habits", "grant strength to seek support and freedom from destructive habits", "Galatians 5:1"], ["sleep|insomnia|exhaustion|physical renewal", "grant rest and peace in Your care", "Psalm 4:8"], ["medical professionals|doctors|surgeons|caregivers", "grant wisdom and compassion to those providing care", "James 1:5"], ["fertility|pregnancy|conception|safe delivery|healthy babies", "grant comfort in uncertainty and care for parents and children", "Psalm 139:13–14"], ["aging|end-of-life|later years|old age", "sustain those in later years with Your faithful care", "Isaiah 46:4"], ["body image|self-acceptance|body insecurity", "help them receive their dignity as Your creation", "Psalm 139:14"], ["family relationships|family harmony|unity at home", "grant patience and love in the household", "Colossians 3:12–14"], ["marriage|spouse|marital|partnership", "strengthen mutual love, faithfulness and care", "Ephesians 5:21"], ["parenting|raising children|parental", "grant parents wisdom and gentleness", "Ephesians 6:4"], ["children's safety|children’s safety|protect my children|children's future", "watch over children and guide those who care for them", "Psalm 121:7–8"], ["prodigal|estranged|estrangement", "grant hope, wisdom and room for reconciliation without coercion", "Luke 15:20"], ["friendship|friendships|loyal friends", "provide faithful companionship and mutual encouragement", "Proverbs 17:17"], ["conflict resolution|argument|common ground", "grant humility and wisdom to listen and pursue peace", "James 1:19"], ["loneliness|isolation|feel alone", "grant companionship and assurance of Your presence", "Psalm 68:5–6"], ["singleness|dating|future spouse", "grant contentment and discernment in relationships", "Philippians 4:11–13"], ["enemies|difficult people|resentment", "pour out Your love and grant wisdom to pursue peace safely", "Matthew 5:44"], ["forgiveness|forgive|forgiving", "help them receive Your mercy and extend forgiveness without excusing harm", "Ephesians 4:32"], ["gratitude|thanksgiving|thank you", "awaken gratitude for Your goodness", "Psalm 107:1"], ["praise|adoration|worship", "receive their praise and draw their hearts toward Your glory", "Psalm 96:8"], ["confession|repentance|repent", "grant honest confession and renewal through Your mercy", "1 John 1:9"], ["wisdom|discernment|discern your will", "grant wisdom generously as they seek You", "James 1:5"], ["patience|self-control|waiting season", "produce patience and self-control through Your Spirit", "Galatians 5:22–23"], ["humility|pride|teachable spirit", "grant grace to walk humbly before You", "James 4:6"], ["courage|boldness|standing up", "grant courage through Your presence", "2 Timothy 1:7"], ["doubt|unbelief|dry season", "meet weakness with mercy and strengthen faith", "Mark 9:24"], ["purpose|calling|discovering gifts", "guide their gifts toward service in Your grace", "1 Peter 4:10"], ["financial hardship|debt|scarcity|financial crisis", "provide daily needs and wise support in hardship", "Matthew 6:11"], ["stewardship|generosity|giving cheerfully", "grant wisdom and a generous heart through Your grace", "2 Corinthians 9:7–8"], ["career|job hunting|interview|unemployment", "guide their work and provide wise opportunities", "Psalm 90:17"], ["workplace stress|leadership|burnout|coworkers", "grant integrity, wisdom and rest in their responsibilities", "Colossians 3:23"], ["education|students|test anxiety|teachers", "grant understanding and patient encouragement in learning", "Proverbs 2:6"], ["housing|shelter|finding a home|homeless", "provide safe shelter and compassionate practical help", "Isaiah 58:7"], ["life transitions|moving|retirement|new chapter", "guide each step through change", "Proverbs 3:5–6"], ["time management|priorities|busyness", "teach them to number their days with wisdom", "Psalm 90:12"], ["creativity|inspiration|creative block", "grant skill and wisdom to use gifts for good", "Exodus 35:31–35"], ["travel|flight|journey|road trip", "watch over those traveling and grant wise decisions", "Psalm 121:8"], ["spiritual protection|temptation|spiritual warfare", "strengthen them in Your truth and help them resist evil", "Ephesians 6:10–11"], ["national leaders|local leaders|government|politicians", "grant leaders wisdom and justice for those they serve", "1 Timothy 2:1–2"], ["world peace|war|civilians|armed conflict", "bring peace and protect those suffering violence", "Psalm 46:9"], ["disaster relief|storms|earthquake|wildfire|flood", "grant refuge and mobilize compassionate aid", "Psalm 46:1"], ["poverty|impoverished|marginalized|food insecurity", "provide food, dignity and advocates for those in need", "Proverbs 31:8–9"], ["local church|pastors|spiritual leaders|church volunteers", "strengthen Your church in unity and love", "Ephesians 4:15–16"], ["neighbors|neighbours|local community|neighborhood", "grant mutual care and peace among neighbors", "Romans 12:18"], ["first responders|military|firefighters|paramedics", "grant courage, wisdom and care for those serving others", "Psalm 46:1"], ["justice|legal battles|court case|fair outcome", "bring truth to light and guide fair decisions", "Psalm 89:14"], ["creation|environment|harvest|stewardship of the earth", "grant wisdom to care for the earth You entrusted to humanity", "Genesis 2:15"]];
const broadIdentityLinks={"0": ["Those Comforted by God", "Sheep of His Pasture", "Those Who Hope in the Lord"], "1": ["Oak of Righteousness", "Those Comforted by God", "Beloved"], "2": ["Those Comforted by God", "Sheep of His Pasture", "Those Who Hope in the Lord"], "3": ["Those Who Mourn", "Those Comforted by God", "Oak of Righteousness"], "4": ["Free in Christ", "New Creation", "Those Led by the Spirit"], "5": ["Sheep of His Pasture", "Those Who Hope in the Lord"], "17": ["Beloved", "Friend", "God’s Household"], "30": ["Sheep of His Pasture", "Those Who Hope in the Lord", "Prisoners of Hope"], "32": ["Handiwork", "Ready for Good Work"], "35": ["Sheep of His Pasture", "Those Who Hope in the Lord"], "42": ["Blessed Peacemakers", "Merciful"], "44": ["Merciful", "A Watered Garden", "Ready for Good Work"], "10": ["Blessed Peacemakers", "Imitator of God", "Merciful"], "11": ["Blessed Peacemakers", "Beloved Children", "Merciful"], "12": ["Imitator of God", "Children of Wisdom", "Faithful Ones"], "13": ["Sheep of His Pasture", "Shielded by God’s Power"], "14": ["Prisoners of Hope", "Merciful", "Repairer of Broken Walls"], "15": ["Friend", "Faithful Brother or Sister", "Beloved"], "16": ["Blessed Peacemakers", "Merciful", "Pure in Heart"], "18": ["Beloved", "Complete in Christ", "Those Who Wait for the Lord"], "19": ["Merciful", "Blessed Peacemakers", "Imitator of God"], "20": ["Recipients of Mercy", "Redeemed", "Merciful"], "31": ["Ready for Good Work", "A Watered Garden", "Merciful"], "33": ["Faithful Ones", "Handiwork", "Servant of God"], "34": ["Children of Wisdom", "Disciple"], "41": ["Those Who Hunger for Righteousness", "Blessed Peacemakers"], "43": ["Repairer of Broken Walls", "Restorer of Streets with Dwellings", "Merciful"], "45": ["Living Stone", "Member of Christ’s Body", "God’s Fellow Worker"], "46": ["Blessed Peacemakers", "Salt", "Light"], "47": ["Servant of God", "Merciful"], "48": ["Those Who Hunger for Righteousness", "Right-doer"]};
const broadAliases={0:/\b(ill|sick|suffering from|chronic pain)\b/i,5:/\b(sleeping|exhausted|sleepless|cannot sleep)\b/i,30:/\b(financially|financial struggles|provide for my family|pay bills)\b/i,24:/\b(wisdom in my decisions|wise choices)\b/i};
function wordUpBroadMatches(request){return broadPrayerTopics.map(([terms],i)=>terms.split('|').some(term=>new RegExp('\\b'+term+'\\b','i').test(request))||broadAliases[i]?.test(request)?i:-1).filter(i=>i>=0);}
function wordUpBroadIdentityWeight(request,label){return wordUpBroadMatches(request).reduce((sum,i)=>sum+((broadIdentityLinks[i]||[]).includes(label)?36:0),0);}
function broadPrayerApplications(request){return wordUpBroadMatches(request).map(i=>{const [,phrase,ref]=broadPrayerTopics[i];return 'May You '+phrase+' ('+ref+').';});}
const releaseApplications={
"Blessed": "delight in Your instruction and turn away from ungodly counsel (Psalm 1:1–2)", "Tree Planted by Streams of Water": "be rooted in Your instruction like a tree planted beside streams, bearing fruit in season (Psalm 1:1–3)", "Those Who Yield Fruit in Season": "patiently bear fruit in the season You provide as they meditate on Your instruction (Psalm 1:1–3)", "Those Whose Leaf Does Not Wither": "remain nourished by Your instruction in difficult seasons, like a tree whose leaf does not wither (Psalm 1:1–3)", "Those Who Prosper": "seek the flourishing of a life shaped by Your instruction rather than measuring Your favor by wealth (Psalm 1:1–3)", "Those Whose Youth Is Renewed Like the Eagle’s": "remember Your goodness and receive inward renewal and strength through Your mercy (Psalm 103:5; 2 Corinthians 4:16)", "The Righteous Who Rise Again": "rise again after setbacks and trust Your mercies that are new every morning (Proverbs 24:16; Lamentations 3:22–23; Psalm 30:5)", "Recipients of Renewed Mercies": "remember that Your compassion does not fail and receive each morning with hope (Lamentations 3:22–23)", "Those Favored by God": "remember Your enduring favor amid sorrow and trust Your restoring care (Psalm 30:5)", "Those Whose Joy Comes in the Morning": "hold onto hope through nights of sorrow, drawing encouragement from the psalmist’s testimony of returning joy (Psalm 30:5)", "Those Who Walk the Highway of Holiness": "draw hope from Isaiah’s vision of restoration and walk in Your ways with holiness and joy (Isaiah 35:1–10)", "Those Illuminated by the Light of Life": "recognize Your redeeming care and follow Jesus in the light of life (Job 33:29–30; John 8:12)", "Those Redeemed from the Pit": "draw hope from Elihu’s description of Your rescuing work and seek Your mercy (Job 33:29–30)", "Those Who Treasure God's Word in Their Hearts": "treasure Your Word in their heart so they may resist sin and walk faithfully (Psalm 119:11)", "The Righteous Who Heed God's Warning": "take Your warnings seriously and turn away from sin, respecting the watchman’s message to Israel (Ezekiel 3:21)", "Those Born of Him": "practice righteousness as evidence of new birth in You (1 John 2:29)", "Those Who Rule Their Own Spirit": "receive patience and self-control through Your Spirit, valuing restraint above conquest (Proverbs 16:32; Galatians 5:22–23)", "Those Who Speak Gracious Words": "speak gracious words that bring sweetness and encouragement to others (Proverbs 16:24)", "Those Who Bring Sweetness to the Soul": "offer words of kindness that refresh others, without presuming a guarantee of physical healing (Proverbs 16:24)", "Polished Arrow": "draw encouragement from the Servant’s image of a polished arrow and be prepared through Your truth for good works (Isaiah 49:2; 2 Timothy 3:16–17; John 17:16–17)", "Those Hidden in His Quiver": "trust You in seasons of preparation, drawing encouragement from the image of Your Servant hidden in Your quiver (Isaiah 49:2)", "Those Equipped for Every Good Work": "receive instruction and correction through Scripture so they may be equipped for every good work (2 Timothy 3:16–17)", "Those Sanctified in Truth": "be sanctified through Your truth, remembering Jesus’ prayer for His disciples (John 17:16–17)", "Those Not of This World": "remain faithful to Christ amid worldly pressures, remembering His prayer for His disciples (John 17:16–17)",


 "Washed": "remember the cleansing You have given through Jesus Christ and Your Spirit, turning away from their former sins (1 Corinthians 6:11)",
 "Sanctified": "rest in the once-for-all offering of Jesus Christ and live in gratitude for being set apart (Hebrews 10:10)",
 "Shielded by God’s Power": "trust Your power to guard them through faith as they await the salvation to be revealed (1 Peter 1:5)",
 "Alive with Christ": "rejoice in Your mercy that makes those dead in sin alive together with Christ (Ephesians 2:5)",
 "Sealed with the Holy Spirit": "remember the promised Holy Spirit with whom believers are sealed upon hearing and believing the gospel (Ephesians 1:13)",
 "Called to Be Holy": "live in holiness together with all who call upon Jesus Christ (1 Corinthians 1:2)",
 "Bride of Christ": "prepare faithfully for Christ, drawing encouragement from the wedding imagery of the Lamb and His bride (Revelation 19:7)",
 "Like Jesus": "let Your love mature in them so that they may have confidence before You, reflecting Christ in this world (1 John 4:17)",
 "New Wineskin": "receive the teaching of Jesus with readiness for renewal, reflecting on His parable of new wine and wineskins (Matthew 9:17)",
 "Healed": "turn from sin and live for righteousness through Christ who bore our sins, seeking healing without presuming physical recovery (1 Peter 2:24)",
 "Restorer of Streets with Dwellings": "serve their community through justice and mercy, drawing inspiration from Isaiah’s vision of restored streets (Isaiah 58:12)",
 "Healthy": "recognize their need for Jesus, who came to call sinners as a physician attends the sick (Mark 2:17)",
 "Clean": "abide in Jesus and treasure the cleansing word He spoke to His disciples (John 15:3)",
 "Sign": "bear faithful witness to You, reflecting on Isaiah and his children as signs given to Israel (Isaiah 8:18)",
 "City of Righteousness": "pursue justice and faithfulness in their community, drawing encouragement from Your promised restoration of Zion (Isaiah 1:26)",
 "Leader, the Head": "practice obedience and responsible leadership, learning from Your covenant instruction to Israel without assuming worldly rank (Deuteronomy 28:13)",
 "Wonder": "marvel at Your works and their own creation, finding refuge in You as the psalmist did and remembering Isaiah’s signs to Israel (Isaiah 8:18; Psalm 71:7; Psalm 139:14; Psalm 77:14)",
 "Faithful City": "contribute to a faithful community, learning from Your promise to restore Jerusalem in righteousness (Isaiah 1:26)",
 "Sparkle Like a Jewel": "cherish Your shepherding care, drawing encouragement from the image of Your restored people shining like jewels (Zechariah 9:16)",
 "Miracle/Sign": "find refuge in You when others regard them with astonishment, as the psalmist trusted You (Psalm 71:7)",
 "A Crown of Beauty": "reflect Your glory together with Your people, drawing encouragement from Isaiah’s image of restored Zion as a crown in Your hand (Isaiah 62:3)",
 "A Royal Diadem": "honor You in their community, reflecting on the royal diadem imagery of Your restoration of Zion (Isaiah 62:3)",
 "Apple of His Eye": "trust Your care for Your people, remembering the protection expressed in Zechariah’s message to Zion (Zechariah 2:8)",
 "The Excellent Ones": "find delight in fellowship with the faithful people described by the psalmist (Psalm 16:3)",
 "Children of the Free Woman": "cherish the freedom of the promise in Christ rather than returning to bondage, as Paul explains through the free woman (Galatians 4:31)",
 "Fellow Citizens with the Saints": "welcome fellow believers as members of Your household rather than strangers (Ephesians 2:19)",
 "Firstfruits of His Creation": "receive Your word of truth with gratitude for the new birth You give and live as fruit of Your purposes (James 1:18)",
 "Branch of My Planting": "pursue righteousness for Your glory, drawing encouragement from Isaiah’s vision of Your restored people as Your planting (Isaiah 60:21)",
 "Cedar of Lebanon": "flourish in righteousness and remain steadfast in devotion, reflecting the psalmist’s image of a cedar (Psalm 92:12)",
 "God’s Workmanship": "walk in the good works You prepared for those created in Christ Jesus (Ephesians 2:10)",
 "Obedient Children": "resist former desires and live in holiness as obedient children (1 Peter 1:14)",
 "Friends of Jesus": "respond to the friendship Jesus describes by faithfully keeping His commands (John 15:14)",
 "Those Who Hear and Keep the Word": "listen attentively to Your word and put it into practice, remembering the blessing Jesus describes (Luke 11:28)",
 "Those Who Have Their Senses Trained": "practice discernment through maturity and repeated exercise in distinguishing good from evil (Hebrews 5:14)",
 "Those Who Have Faith and Preserve Their Souls": "persevere in faith rather than shrinking back, trusting You through trials (Hebrews 10:39)",
 "Slaves of Righteousness": "serve righteousness in the freedom You give from sin (Romans 6:18)",
 "Those Who Walk According to the Spirit": "walk according to Your Spirit rather than the flesh, relying on Christ’s work (Romans 8:4)",
 "Those Who Bear Much Fruit": "abide in Christ and bear fruit that glorifies You and demonstrates discipleship (John 15:8)",
 "Those Who Put On the New Self": "put on the new self, renewed in knowledge according to the image of its Creator (Colossians 3:10)",
 "Those Who Are Built Together": "pursue unity with fellow believers as You build them together into a dwelling by Your Spirit (Ephesians 2:22)",
 "Those Who Keep His Covenant": "remember Your precepts and keep them faithfully, reflecting on Your covenant mercy in the psalm (Psalm 103:18)",
 "Those Who Seek Him with All Their Heart": "seek You wholeheartedly and treasure Your testimonies (Psalm 119:2)",
 "Those Who Love Christ and Keep His Commands": "express love for Jesus through obedience to His commands and cherish the fellowship He promises (John 14:21)"
,
 "Right-doer":"practice righteousness in imitation of Christ, resisting deception (1 John 3:7)",
 "Ready for Good Work":"turn away from dishonorable conduct and become useful to You in good works (2 Timothy 2:21)",
 "Holy and Beloved":"clothe themselves with compassion, kindness, humility, gentleness and patience as people loved by You (Colossians 3:12)",
 "People of God":"rejoice in the mercy that gathers believers into Your people (1 Peter 2:10)",
 "More than Conquerors":"persevere through hardship in the love of Christ, which suffering cannot defeat (Romans 8:37)",
 "Children of Promise":"trust Your promise rather than relying on human effort, remembering Paul’s comparison with Isaac (Galatians 4:28)",
 "Children of the Day":"remain awake and sober in faith, love and hope as people belonging to the day (1 Thessalonians 5:5)",
 "God’s Building":"build up the community of believers on the foundation of Jesus Christ (1 Corinthians 3:9)",
 "Fellow Heirs":"welcome fellow believers across divisions as equal participants in the promise through the gospel (Ephesians 3:6)",
 "Disciples":"remain in Jesus’ teaching as faithful disciples (John 8:31)",
 "Brothers and Sisters":"find encouragement in Jesus’ willingness to call those He sanctifies His brothers and sisters (Hebrews 2:11)",
 "Pure in Heart":"seek purity of heart and the blessing of seeing You (Matthew 5:8)",
 "Poor in Spirit":"acknowledge their need for You and treasure the kingdom of heaven (Matthew 5:3)",
 "Firstfruits":"remember that You give new birth through the word of truth, and live in gratitude for that gift (James 1:18)",
 "God’s Flock":"receive faithful shepherding within Your flock and encourage those entrusted with its care (1 Peter 5:2)",
 "His People":"listen to Your voice as sheep under Your care, rather than hardening their hearts (Psalm 95:7)",
 "Children of Abraham":"walk by faith, remembering Paul’s teaching about Abraham’s children (Galatians 3:7)",
 "Heirs According to Promise":"rejoice in belonging to Christ and sharing the promise given to Abraham (Galatians 3:29)",
 "Children of the Living God":"remember Your mercy in calling a people to Yourself, as Paul recalls the words of Hosea (Romans 9:26)",
 "Those Who Give Thanks":"offer thanksgiving that honors You and order their way faithfully (Psalm 50:23)",
 "Worshipers":"worship You in spirit and truth, as Jesus taught (John 4:23)",
 "Recipients of Mercy":"remember the mercy You have shown and extend compassion to others (1 Peter 2:10)",
 "Those Who Love God":"trust Your purpose through hardship, without mistaking every painful event for something good (Romans 8:28)",
 "Those Who Bear Fruit":"bear fruit that glorifies You and demonstrates faithful discipleship (John 15:8)",
 "Those Who Abide in Christ":"remain in Christ, recognizing their dependence on Him for spiritual fruit (John 15:5)",
 "Those Who Hunger for Righteousness":"hunger and thirst for righteousness, trusting Your promise of satisfaction (Matthew 5:6)",
 "Those Persecuted for Righteousness":"remain faithful amid opposition for righteousness, finding hope in Your kingdom (Matthew 5:10)",
 "Sheep Who Follow Jesus":"hear Jesus’ voice and follow Him with trust (John 10:27)",
 "Servants of Righteousness":"serve righteousness in the freedom You give from sin (Romans 6:18)",
 "Those Led by the Spirit":"follow the leading of Your Spirit as Your children (Romans 8:14)",
 "Temple of the Holy Spirit":"honor You with their body, remembering that Your Spirit dwells within them (1 Corinthians 6:19)",
 "Those Sharing the Heavenly Calling":"consider Jesus, the apostle and high priest of their confession, as participants in the heavenly calling (Hebrews 3:1)",
 "Born Again":"cherish the new birth You give through Your enduring word (1 Peter 1:23)",
 "Priests to God":"serve You in gratitude to Jesus, who makes His people a kingdom and priests (Revelation 1:6)",
 "Christ’s Church (Ecclesia)":"find courage in Jesus’ promise to build His church and participate faithfully in its life (Matthew 16:18)",

 "God’s Field":"grow together as Your cultivated field, remembering that You give the growth and that Your servants labor together (1 Corinthians 3:9)",
 "Redeemed":"draw encouragement from Your restoration of Zion and rejoice in redemption through Christ without presuming earthly restoration (Isaiah 62:12)",
 "Elect":"live faithfully as people chosen by You, drawing encouragement from Peter’s greeting to believers living as exiles (1 Peter 1:1)",
 "Royal Priesthood":"proclaim Your excellencies as part of the people You called out of darkness into Your marvelous light (1 Peter 2:9)",
 "Holy Nation":"participate in the holy community You called out of darkness, reflecting Your character together (1 Peter 2:9)",
 "Temple":"honor Your Spirit dwelling among Your people by pursuing unity and holiness within the church (1 Corinthians 3:16)",
 "Instrument of Righteousness":"offer their body to You for righteous purposes rather than yielding to sin, remembering the new life You give (Romans 6:13)",
 "Sweet Aroma":"bear faithful witness to Christ as a fragrance before You, regardless of how others receive that witness (2 Corinthians 2:15)",
 "Citizen of Heaven":"live with allegiance to Your heavenly kingdom while eagerly awaiting Jesus Christ (Philippians 3:20)",
 "Light":"let their good works shine before others so that You, their heavenly Father, receive glory (Matthew 5:14)",
 "Salt":"live faithfully as salt in the world, preserving the distinctiveness of their discipleship (Matthew 5:13)",
 "Vessel of Honor":"be cleansed from dishonorable conduct and prepared for every good work in Your service (2 Timothy 2:21)",
 "Co-heir with Christ":"find courage in their inheritance with Christ, remembering that sharing His sufferings precedes sharing His glory (Romans 8:17)",
 "Member of Christ’s Body":"value their place within Christ’s body and honor the different gifts and needs of its members (1 Corinthians 12:27)",
 "Child of Light":"walk in the light of the Lord, bearing the fruit of goodness, righteousness and truth (Ephesians 5:8)",
 "Heir of God":"rejoice in the inheritance You give Your adopted children, persevering with Christ through suffering (Romans 8:17)",
 "Branch":"abide in Jesus as a branch depends upon the vine, receiving strength to bear fruit through Him (John 15:5)",
 "Servant of God":"use their freedom to serve You rather than as a cover for wrongdoing (1 Peter 2:16)",
 "Fellow Citizen":"embrace fellow believers as members of Your household, welcoming those once regarded as outsiders (Ephesians 2:19)",
 "Chosen People":"proclaim Your goodness together with the people You have called into Your marvelous light (1 Peter 2:9)",
 "God’s Possession":"cherish belonging to You and devote their life to declaring Your goodness (1 Peter 2:9)",
 "Brother or Sister of Jesus":"follow Jesus in doing the will of His Father, finding encouragement in the spiritual family He describes (Matthew 12:50)",
 "Anointed":"rely on You to establish them in Christ and remember the assurance of Your Spirit (2 Corinthians 1:21)",
 "God’s Image":"honor the dignity You bestowed upon humanity in creation and treat others with that same dignity (Genesis 1:27)",
 "Faithful Brother or Sister":"grow in faithful fellowship with other believers, receiving the grace and peace Paul speaks over the church (Colossians 1:2)",
 "Righteousness of God":"rest in the reconciliation You provide through Christ, rather than seeking righteousness through their own merit (2 Corinthians 5:21)",
 "Called Ones":"remain faithful to the Lamb, drawing courage from the vision of His ultimate victory (Revelation 17:14)",
 "Complete in Christ":"find fullness in Christ, who is head over every ruler and authority, rather than seeking spiritual completeness elsewhere (Colossians 2:10)",
 "Loved One":"draw encouragement from Your mercy toward those once called unloved, remembering Paul’s teaching about Your calling (Romans 9:25)",
 "Treasured Possession":"cherish the reverence and faithful remembrance of Your name described by Malachi, without presuming material reward (Malachi 3:17)",
 "Soldier of Christ":"endure hardship with the devotion of a good soldier of Christ, remaining faithful to His calling (2 Timothy 2:3)",
 "Godly":"pray with confidence in Your attentive care for the godly, as the psalmist does (Psalm 4:3)",
 "Blameless":"live without grumbling or disputing, shining among others as Your children (Philippians 2:15)",
 "Tree Planted by Water":"place their trust in You like a tree rooted beside water, persevering through seasons of hardship (Jeremiah 17:8)",
 "Faithful Ones":"persevere in allegiance to the Lamb, whose victory is the hope of those called and faithful (Revelation 17:14)",

 'Saints':'receive Your grace and peace as those called to be holy and loved by You (Romans 1:7)',
 'Justified Through Faith':'rest in peace with You through our Lord Jesus Christ, justified by faith rather than their own merit (Romans 5:1)',
 'One Spirit with the Lord':'live in the spiritual union with Christ described by Paul, honoring You in body and spirit (1 Corinthians 6:17–20)',
 'Rich in Faith':'treasure the riches of faith and the kingdom promised to those who love You (James 2:5)',
 'The Lord’s Portion':'draw encouragement from Your covenant care for Israel, remembering the privilege of belonging to You through Christ (Deuteronomy 32:9; Galatians 3:29)',
 'A Garden Locked':'let the poetic image of a garden reserved for beloved devotion inspire faithful love and consecration to You (Song of Solomon 4:12)',
 'A Spring Whose Waters Never Fail':'receive Your guidance and sustaining care as they practice the compassion and justice described by Isaiah (Isaiah 58:6–11)',

 'Those Who Hope in the Lord':'wait upon You with confidence, receiving strength to continue when their own strength is diminished (Isaiah 40:29–31)',
 'Sheep of His Pasture':'know Your shepherding care, receive provision and rest, and find peace in Your presence (Psalm 23:1–4; Psalm 100:3)',
 'Those Comforted by God':'receive comfort from You, the Father of compassion, amid suffering and distress (2 Corinthians 1:3–4)',
 'Prisoners of Hope':'take refuge in You amid uncertainty, drawing encouragement from Your call to the prisoners of hope to return to their stronghold (Zechariah 9:12; Romans 15:13)',
 'Beloved Children':'receive Your love through Christ and reflect that love in their relationships (Ephesians 5:1–2)',
 'Blessed Peacemakers':'receive wisdom and grace to pursue peace wherever possible (Matthew 5:9; Romans 12:18)',
 'Merciful':'receive Your mercy and extend compassion without excusing harm (Matthew 5:7; Ephesians 4:32)',
 'Beloved':'receive the grace and peace with which Paul greets those loved by God and called to be saints, assured that suffering cannot separate them from Christ’s love (Romans 1:7; Romans 8:38–39)',
 'Circumcision Who Worship by the Spirit':'worship by Your Spirit, glorying in Christ rather than relying on human strength (Philippians 3:3)',
 'Those Who Offer a Sacrifice of Praise':'offer praise through Jesus, the fruit of lips confessing Your name (Hebrews 13:15)',
 'Fragrance of Christ':'reflect the love of Christ who gave Himself as a fragrant offering (2 Corinthians 2:15; Ephesians 5:2)',
 'Holy Priesthood':'be built into Your spiritual house and offer worship acceptable through Jesus Christ (1 Peter 2:5)',
 'Repairer of Broken Walls':'receive wisdom and compassion to pursue restoration where reconciliation is possible (Isaiah 58:12; Romans 12:18)',
 'Those Who Mourn':'receive Your comfort in sorrow, trusting Your compassion (Matthew 5:4; 2 Corinthians 1:3–4)',
 'Free in Christ':'receive strength through Christ to seek freedom from destructive habits and welcome wise support (Galatians 5:1, 13)',
 'A People the Lord Has Blessed':'draw encouragement from Isaiah’s vision of a restored people recognized as blessed by You, trusting Your compassion without presuming a particular outcome (Isaiah 61:1–9)',
 'Bold in Hope':'speak with courage born of the hope of the new covenant in Christ, even when circumstances are difficult (2 Corinthians 3:12–18)',
 'Children of Wisdom':'receive wisdom that bears fruit in faithful living, and grant those providing care discernment and compassion (Luke 7:35; James 1:5)',
 'Those Being Transformed':'behold Your glory in Christ and be transformed by Your Spirit into His likeness, growing spiritually as their life increasingly reflects Him (2 Corinthians 3:18)',
 'Those Rooted and Built Up in Christ':'receive strength to remain rooted in Christ, walk in Him with obedient faith, and overflow with thanksgiving as You build them up (Colossians 2:6–7)',
 'The Wise':'receive wisdom that leads them into righteousness, and let their life reflect Your light and encourage others toward righteousness (Daniel 12:3; James 1:5)',
 'Those Who Are Spiritual':'receive the guidance of Your Spirit and discernment through Christ (1 Corinthians 2:12–16)'
};
// Presentation layer: explicit concerns, without altering the four-passage selector.
function wordUpPersonalContext(request){
 const t=request.toLowerCase(), has=r=>r.test(t);
 const worship=has(/\b(worship|adoration|adore|praise|fragrant offering|minister to you)\b/);
 const surrender=has(/\b(surrender|pour out|living sacrifice|fragrant offering)\b/);
 const devotion=worship&&surrender&&!has(/\b(heal|illness|debt|anxiety|grief|forgive|financially)\b/);
 const intercession=has(/\b(my loved one|my child|my son|my daughter|my wife|my husband|my friend|my mother|my father|my brother|my sister)\b/)&&has(/\b(heal|healing|illness|pain|sick|suffering|surgery)\b/);
 const careWisdom=has(/\b(?:wisdom|discernment) (?:to|for) (?:their|the|my|our) (?:doctors|physicians|caregivers|medical team)\b/);
 const needs=[[/\b(financially|financial hardship|debt|pay bills|provide for my family)\b/,'financial provision'],[/\b(anxiety|anxious|worried|fear)\b/,'peace amid anxiety'],[/\b(sleep|sleeping|insomnia|sleepless)\b/,'restful sleep'],[/\b(marriage|spouse)\b/,'strength in marriage'],[/\b(family|children)\b/,'care for family'],[/\b(wisdom|decisions|discern)\b/,'wisdom'],[/\b(trust|faith)\b/,'trust in God']].filter(([r])=>has(r)).map(([,v])=>v);
 const join=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
 if(devotion)return {devotion,intercession,careWisdom,needs,title:'A Fragrant Offering Before the Lord',encouragement:'Your desire to worship and surrender before the Lord reflects a heart devoted to Him. Scripture invites you to offer praise through Christ and give yourself to God as a living sacrifice.',opening:'Father, receive this desire to worship You and surrender their life before You. '};
 if(intercession)return {devotion,intercession,careWisdom,needs,title:'Strength, Healing and Hope for Your Loved One',encouragement:'As you intercede for your loved one, Scripture reveals God’s compassion toward those who suffer, His strength for the weary and His presence in hardship. May these passages encourage you as you pray for healing and peace.',opening:'Father, we lift up the loved one for whom this person is praying. '};
 if(needs.length>=2)return {devotion,intercession,careWisdom,needs,title:needs.includes('financial provision')?'Trusting God for Provision and Peace':'Seeking God in Every Concern',encouragement:'You have brought before God your need for '+join(needs)+'. These passages invite you to seek His wisdom, care and presence in the concerns you have shared.',opening:'Father, we bring before You their desire for '+join(needs.map(v=>v==='trust in God'?'trust in You':v))+'. '};
 return {devotion,intercession,careWisdom,needs};
}
function wordUpPersonalApplication(n,context,request){
 const t=request.toLowerCase(), needs=context.needs;
 if(n.name==='Sheep of His Pasture'&&needs.includes('financial provision'))return 'know You as their Shepherd, receive provision for their family and rest in Your care (Psalm 23:1–3; Psalm 100:3)';
 if(n.name==='Those Comforted by God'&&needs.includes('peace amid anxiety'))return 'receive Your compassion in their anxiety and find comfort in Your presence (2 Corinthians 1:3–4)';
 if(n.name==='Beloved Children'&&needs.includes('strength in marriage'))return 'receive Your love through Christ and reflect it in their marriage through patience and faithful care (Ephesians 5:1–2)';
 if(n.name==='Those Who Fear the Lord'&&needs.includes('wisdom'))return 'receive Your instruction and wisdom for the decisions before them (Psalm 25:8–12)';
 if(context.intercession&&n.name==='Those Renewed Day by Day')return 'receive inward renewal from You day by day even when their body is weary, looking beyond present suffering toward what is eternal (2 Corinthians 4:16–18)';
 if(context.intercession&&n.name==='Sheep of His Pasture')return 'know Your shepherding care, receive rest for their weary body and find peace in Your presence through suffering (Psalm 23:1–4; Psalm 100:3)';
 if(context.devotion&&n.name==='Fragrance of Christ')return 'receive the love of Christ and reflect it in a surrendered life of worship, remembering His fragrant offering (2 Corinthians 2:15; Ephesians 5:2)';
 return '';
}
// Composition-only intent recognition; does not modify Scripture or identity selection.
function wordUpComposition(request, personal){
 const t=request.toLowerCase(), intents=wordUpIntents(request);
 if(/\b(walk in obedience|obey|obedience to|put your word into practice)\b/.test(t))intents.add('obedience');
 const gratitude=/\b(thank you|thankful|gratitude|grateful|thanksgiving)\b/.test(t);
 const rows={maturity:['Growth in Grace','grow spiritually','grace to grow in Christ'],wisdom:['Discernment','discern Your will','wisdom to discern Your will'],obedience:['Obedience','walk in obedience to Your Word','faithfulness to obey Your Word'],endurance:['Endurance','persevere through hardship','endurance to persevere'],worship:['Worship and Surrender','worship and surrender to You','grace to worship and surrender'],love:['Love for Others','love others as You love','love that reflects Your heart'],prayer:['Drawing Near to God','draw near to You in prayer','a heart attentive to You'],temptation:['Strength to Resist Temptation','resist temptation','strength to resist temptation'],repentance:['Renewal','turn away from sin','grace to turn away from sin'],purpose:['Purpose','serve Your purpose','faithfulness to serve Your purpose']};
 if(/\bgrow in wisdom\b/.test(t)&&/\bfaith\b/.test(t))rows.faith=['Faith','grow in faith','faith to trust You'];
 const selected=Object.keys(rows).filter(k=>intents.has(k)||k==='faith').map(k=>rows[k]);
 const join=a=>a.length<2?a.join(''):a.length===2?a.join(' and '):a.slice(0,-1).join(', ')+', and '+a[a.length-1];
 if(personal.devotion)return {...personal,opening:'Father, receive this person’s worship and their desire to surrender their life to You. ',closing:'Let their love and praise flow through Christ, and sustain their devotion by Your Spirit.'};
 if(personal.intercession)return {...personal,closing:'Grant peace to the person praying and to the caregivers as they support the loved one.'};
 if(personal.opening&&!(/\bgrow in wisdom\b/.test(t)&&intents.has('obedience')))return {...personal,closing:'Grant '+join(personal.needs.map(v=>v==='trust in God'?'trust in You':v))+' as they seek You.'};
 if(!selected.length)return personal;
 const desires=join(selected.map(r=>r[1]));
 const reader=desires.replace(/Your/g,'God’s').replace(/to You\b/g,'to God');
 return {...personal,focused:true,title:join(selected.map(r=>r[0])),encouragement:(gratitude?'Your gratitude for God’s faithfulness accompanies a desire to ':'You have expressed a desire to ')+reader+'. May Scripture and these biblical identities encourage you to walk faithfully with Christ.',opening:'Father, '+(gratitude?'we thank You for Your faithfulness in this person’s life. We':'we')+' bring before You their desire to '+desires+'. ',closing:'Give them '+join([...selected.map(r=>r[2]),...(gratitude?['a heart that remembers Your goodness']:[])])+'.'};
}
function wordUpReferenceCovered(ref,application){
 const normalize=x=>x.replace(/[–—]/g,'-');
 const r=normalize(ref).match(/^(.+?)\s+(\d+):(\d+)/); if(!r)return application.includes(ref);
 const pattern=/(?:[1-3] )?[A-Za-z]+(?: of [A-Za-z]+)*\s+\d+:\d+(?:-\d+)?/g;
 return [...normalize(application).matchAll(pattern)].some(([v])=>{const m=v.match(/^(.+?)\s+(\d+):(\d+)(?:-(\d+))?$/);return m&&m[1]===r[1]&&m[2]===r[2]&&+m[3]<=+r[3]&&+(m[4]||m[3])>=+r[3];});
}
function prayerReply(entry){
 const personal=wordUpComposition(entry.request||'',wordUpPersonalContext(entry.request||''));
 const names=(entry.names||[]).map(n=>typeof n==='string'?{name:n,ref:''}:n);
 const nameText=names.map(n=>esc(n.name)).join(', ');
 const topicText={celebration:'thanksgiving, praise, and answered prayers',gratitude:'gratitude for Your blessings',faith:'growth in faith',humility:'humility',love:'love for others',family:'family and relationships',future:'the future and choices ahead',work:'work and financial needs',health:'health and healing',grief:'grief and loss',fear:'fear and anxiety',lonely:'loneliness and belonging',forgiveness:'forgiveness and renewal',purpose:'purpose and identity',general:'the concerns shared'};
 const intents=wordUpIntents(entry.request||'');
 const requestText=(entry.request||'').toLowerCase();
 if(/\b(lonely|loneliness|feel alone|feel abandoned|no one cares)\b/.test(requestText))intents.add('lonely');
 if(/\b(grief|grieving|mourning|loss of|passed away|bereavement)\b/.test(requestText))intents.add('grief');
 if(/\b(fear|afraid|anxious|anxiety|scared)\b/.test(requestText))intents.add('fear');
 const subject=topicText[entry.topic]||'the concerns shared';
 const contextualSubject=[...intents].map(k=>wordUpIntentPhrases[k]).filter(Boolean).join(', ');
 const extraTopics=(entry.topics||[entry.topic,entry.secondary].filter(Boolean)).filter(t=>t!==entry.topic);
 const secondary=extraTopics.length?', as well as '+extraTopics.map(t=>topicText[t]).filter(Boolean).join(', '):'';
 const celebrating=entry.topic==='celebration';
 const intercession=personal.intercession||/\b(my loved one|my child|my son|my daughter|my wife|my husband|my friend|my mother|my father|my brother|my sister)\b/i.test(requestText);
 const identityPhrase=names.length?(intercession?'For the loved one, let these biblical identities offer encouragement in Christ. ':'Remind this person that their identity is rooted in You. ')+names.map((n,i)=>{
  const label=n.name;
  const applicationIntents=new Set(intents);
  if(n.name==='Oil Poured Out'&&/\b(praise|worship|devotion)\b/i.test(requestText))applicationIntents.add('worship');
  if(n.name==='Tree Planted by the Waters'&&/\b(drought|dry season)\b/i.test(requestText))applicationIntents.add('endurance');
  if(n.name==='Flourishing Palm Tree'&&/\b(old age|later years|flourish)\b/i.test(requestText))applicationIntents.add('maturity');
  let application=wordUpPersonalApplication(n,personal,requestText)||wordUpApplication(n,applicationIntents)||releaseApplications[n.name];
  if(application&&n.ref&&!wordUpReferenceCovered(n.ref,application)) application=application+'; let this identity be understood in its biblical context ('+n.ref+')';
  // Each identity clause explicitly names its recipient; local pronouns refer to that recipient.
  const recipient=intercession?'the loved one':'them';
  if(application){
   if(i===0)return 'As '+label+', help '+recipient+' '+application+'. ';
   if(i===1)return 'Teach '+recipient+' to live as '+label+'; help them '+application+'. ';
   if(i===2)return 'Let the identity of '+label+' encourage '+(intercession?'the loved one’s':'their')+' heart; help '+recipient+' '+application+'. ';
   return 'Strengthen '+recipient+' to walk as '+label+'; help them '+application+'. ';
  }
  if(i===0)return 'As '+label+', help them rest in Your truth. ';
  if(i===1)return 'Teach '+recipient+' to live as '+label+'. ';
  if(i===2)return 'Let the name '+label+' encourage their heart. ';
  return 'Strengthen '+recipient+' to walk as '+label+'. ';
 }).join(''):'';
 const spiritPhrase=celebrating?'Holy Spirit, increase their joy in Your presence and help them share Your goodness with others. ':names.some(n=>/friend|beloved|loved one/i.test(n.name))?'Holy Spirit, increase the awareness of Your presence in their life; let them know Your friendship and know themselves as beloved. ': 'Holy Spirit, make Your presence known and guide them into Your truth. ';
 const mercyPhrase=celebrating?'Through Jesus Christ, thank You for mercy, kindness, and the beauty of Your grace. ':(entry.topics||[entry.topic,entry.secondary]).includes('forgiveness')?'Through the blood of Jesus, remind them of the mercy and forgiveness You offer. Let Your kindness bring restoration and Your grace bring beauty. ':'Through Jesus Christ, let Your mercy and kindness bring hope, and Your grace guide each step. ';
 const broadApplication=broadPrayerApplications(entry.request||'').filter(x=>{
  if(personal.careWisdom&&x.includes('James 1:5'))return false;
  if(identityPhrase.includes('James 1:5')&&x.includes('James 1:5'))return false;
  if(personal.focused&&x.includes('Psalm 107:1'))return false;
  if(personal.devotion&&/praise|worship|surrender/i.test(x))return false;
  if(personal.intercession&&/Psalm 4:8|Psalm 34:18/.test(x))return false;
  if(personal.needs.includes('financial provision')&&((x.includes('Psalm 34:18')&&identityPhrase.includes('Those Comforted by God'))||(x.includes('Ephesians 5:21')&&identityPhrase.includes('Beloved Children'))||(x.includes('James 1:5')&&identityPhrase.includes('Those Who Fear the Lord'))||(x.includes('Matthew 6:11')&&identityPhrase.includes('Sheep of His Pasture'))))return false;
  return true;
 }).join(' ')+(personal.careWisdom?' Grant the loved one’s doctors wisdom, discernment and compassion as they seek effective treatment (James 1:5).':'');
 const finalSpirit=intercession?'Holy Spirit, make Your presence known to the loved one. ':spiritPhrase;
 const finalMercy=intercession?'Through Jesus Christ, let Your mercy be known in this season. ':mercyPhrase;
 const prayer=personal.opening?personal.opening+identityPhrase+(personal.devotion||personal.intercession||personal.focused||(personal.needs.includes('financial provision')&&names.some(n=>n.name==='Sheep of His Pasture'))?'':entry.prayer||''):celebrating?'Father, we rejoice with this person in Your goodness and faithfulness. '+identityPhrase+esc(entry.prayer||'Let thanksgiving and praise fill their heart.'): 'Father, '+(intercession?'we lift up the loved one mentioned in this prayer. We bring ':'we bring ')+(contextualSubject?'their desire to '+contextualSubject+(entry.topic!=='general'?', alongside '+subject+secondary:''):subject+secondary)+' before You. '+identityPhrase+esc(entry.prayer||'Give wisdom, courage, and hope for the next step.');
 return `<div class="prayer-reply"><span class="eyebrow dark">YOUR WORDUP</span><h3>${esc(personal.title||entry.title)}</h3><p>${personal.encouragement?esc(personal.encouragement):celebrating?'As you give thanks for God’s blessings, these passages invite you to remember His goodness, grow in faith, and share His love.':'As you bring '+esc(subject.replace('Your blessings','God’s blessings'))+' before God, these passages offer a place to find strength, courage, and hope.'} Read them in context and take time to reflect on what they say.</p><h4>Scripture for your prayer</h4><div class="prayer-scriptures">${entry.refs.map(ref=>`<div class="prayer-scripture"><strong>${esc(ref)}</strong> ${passageLink(ref)} <span class="bible-prayer-verse" data-bible-ref="${esc(ref)}"></span></div>`).join('')}</div><h4>Names God calls His people</h4><p>Explore these names and their biblical context:</p><div class="prayer-name-chips">${names.map(n=>n.ref?`<button type="button" class="prayer-name-chip" data-name-ref="${esc(n.ref.split(/\s*&\s*/)[0])}" title="Read ${esc(n.ref)}">${esc(n.name)} <small>${esc(n.ref)}${n.kind?` · ${esc(n.kind)} application`:""}</small></button>`:`<span class="prayer-name-chip">${esc(n.name)}</span>`).join('')}</div><p><strong>Biblical identities for reflection:</strong> ${nameText} <strong>(and much more!)</strong></p><button class="subtle" data-go-names>Explore Your Name →</button><h4>A prayer for you</h4><p>${esc(prayer+' '+broadApplication+' '+finalSpirit+finalMercy+(personal.closing?personal.closing+" In Jesus' name, amen.":celebrating?'May their gratitude grow, their joy be contagious, and their life give You glory. In Jesus\' name, amen.':'Give them strength, courage, and hope as they seek You. In Jesus\' name, amen.'))}</p><p>Thank you for sharing your prayer. For follow-up, contact <a href="mailto:prayerformvolunteer@gmail.com">prayerformvolunteer@gmail.com</a>.</p></div>`;
}
const prayerSavePref='rl-save-prayers-opt-in-v1';
let prayerJournalOpen=false;
function prayerSaveEnabled(){return load(prayerSavePref,false)===true}
function renderPrayer(){
  // Never display a prior prayer or journal automatically when entering this tab.
  prayerJournalOpen=false;
  $('#content').innerHTML=`<section class="section-heading"><span class="eyebrow dark">SCRIPTURE · ENCOURAGEMENT · PRAYER</span><h2>Word<span class="wordup-accent">Up</span></h2><p class="wordup-subtitle">Receive a Word, Scripture, &amp; Prayer</p><p>Write your prayer request below, and receive a prayer-word with Scripture right now.</p><blockquote>“Gracious words are like a honeycomb, sweetness to the soul and health to the body.” <cite>Proverbs 16:24 · ESV</cite></blockquote></section><section class="prayer-form"><h3>What's on your heart?</h3><label for="prayer-request">Your prayer request</label><textarea id="prayer-request" maxlength="10000" rows="5" placeholder="What would you like prayer and Scripture-based encouragement about?"></textarea><p id="prayer-character-count" class="prayer-character-count" aria-live="polite">0 / 10,000 characters</p><label class="prayer-choice"><input id="prayer-save-choice" type="checkbox" ${prayerSaveEnabled()?'checked':''}> Save my prayers in my private journal on this device</label><p class="disclaimer">Saving is optional and off by default. Your journal is hidden until you choose to open it. Anyone with access to this browser may be able to view locally saved prayers.</p><label class="prayer-email-choice"><input type="checkbox" id="prayer-email-copy"> Email me a copy of my prayer and complete response</label><label for="prayer-email-address" id="prayer-email-label" hidden>Email address (only for the requested copy)</label><input id="prayer-email-address" type="email" autocomplete="email" maxlength="254" placeholder="you@example.com" hidden><div class="prayer-honeypot" aria-hidden="true"><label>Leave this blank <input id="prayer-website" type="text" tabindex="-1" autocomplete="off"></label></div><p class="prayer-consent-note">Submitting sends your prayer and complete response to the administrative archive. <button class="subtle" type="button" data-open-privacy>Privacy details</button></p><button id="prayer-submit" class="gold-btn">Receive My WordUp ↗</button><p id="prayer-delivery-status" role="status" aria-live="polite"></p><p id="prayer-error" role="alert"></p></section><section id="prayer-current" class="prayer-current" hidden></section><section class="prayer-history"><h3>Your private prayer journal</h3><p class="disclaimer">Previously saved prayers are hidden by default. They are stored only in this browser, not synced or password-protected. Clearing browser data deletes them.</p><button id="prayer-journal-toggle" class="outline" type="button" aria-expanded="false">View My Prayer Journal</button><div id="prayer-journal-content" hidden></div></section><section class="prayer-community"><span class="eyebrow dark">COMMUNITY · COMING LATER</span><h3>Anonymous Prayer Community</h3><p>Community sharing is not enabled. Your saved prayers are never automatically published.</p></section><p class="prayer-footer-disclosure">Privacy: Submitted prayer requests and their complete generated responses are emailed to a restricted administrative Gmail archive for support, accountability, and recovery reference. This archive is separate from your optional device journal and is not a guaranteed disaster-recovery backup. <button class="subtle" type="button" data-open-privacy>Read the Privacy policy</button></p>`;
  const input=$('#prayer-request');
  input.addEventListener('input',()=>{$('#prayer-character-count').textContent=input.value.length.toLocaleString()+' / 10,000 characters'});
  $('#prayer-email-copy').onchange=e=>{const visible=e.target.checked;$('#prayer-email-address').hidden=!visible;$('#prayer-email-label').hidden=!visible;$('#prayer-email-address').required=visible};
  $('#prayer-save-choice').onchange=e=>{try{persist(prayerSavePref,e.target.checked)}catch(err){e.target.checked=false;$('#prayer-error').textContent='Could not save your preference on this device.'}};
  document.querySelector('[data-open-privacy]').onclick=()=>{tab='privacy';render();$('.tabs').scrollIntoView({behavior:'smooth'})};
  $('#prayer-submit').onclick=async()=>{
    const request=input.value.trim();if(request.length<10){$('#prayer-error').textContent='Please write at least 10 characters about your prayer request.';return}
    const emailCopy=$('#prayer-email-copy').checked;
    const email=emailCopy?$('#prayer-email-address').value.trim():'';
    if(emailCopy && (!email || !$('#prayer-email-address').checkValidity())){$('#prayer-error').textContent='Enter a valid email address to receive a copy.';return}
    const trap=$('#prayer-website').value;
    const submit=$('#prayer-submit');submit.disabled=true;submit.textContent='Preparing your complete prayer response…';
    $('#prayer-error').textContent='';

    const m=prayerMatches(request);
    if($('#prayer-save-choice').checked){
      try{const entries=prayerEntries();entries.unshift({request,title:m.title,refs:m.refs,names:m.names,prayer:m.prayer,topic:m.topic,secondary:m.secondary,topics:m.topics});persist(prayerStore,entries.slice(0,40))}
      catch(e){$('#prayer-error').textContent='Your prayer was generated but could not be saved to this device.'}
    }
    const current=$('#prayer-current');current.hidden=false;
    current.innerHTML=`<div class="prayer-request"><strong>Your prayer request</strong><p>${esc(request)}</p></div>${prayerReply(m)}<button type="button" class="outline" id="prayer-start-new">Start a New Prayer</button><p class="disclaimer">Copy or screenshot this response if you want to keep it without saving locally.</p>`;
    wirePrayerLinks(current);
    // Resolve every Scripture before archiving so email matches the actual displayed text.
    const verseNodes=[...current.querySelectorAll('[data-bible-ref]')];
    const verseResults=await Promise.all(verseNodes.map(el=>getBibleVerse(el.dataset.bibleRef,'bsb').catch(()=>'')));
    verseNodes.forEach((el,i)=>{if(verseResults[i])el.textContent=' — '+verseResults[i]});
    const reply=current.querySelector('.prayer-reply');
    const fullResponse=reply.innerText;
    const status=document.createElement('p');status.className='prayer-delivery-status';status.setAttribute('role','status');
    current.append(status);
    status.textContent='Sending your prayer and full response to the administrative archive…';
    if(navigator.onLine===false){status.textContent='Offline: your response is ready, but no archive or email was sent. Copy your response or save it in your private journal; reconnect and resubmit to send. Automatic delivery is not enabled.';}else if(verseResults.some(v=>!v)){
      status.textContent='Some Scripture text could not be loaded. No email was sent. Your response remains visible; please retry when online.';
    }else{
      try{
        const res=await fetch('/api/prayer-archive',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({request,response:fullResponse,email:emailCopy?email:null,website:trap})});
        const result=await res.json().catch(()=>({}));
        if(!res.ok || !result.archived)throw Error('Archive delivery could not be confirmed');
        status.textContent=result.copySent?'Your requested email copy was sent.':emailCopy?'Your prayer was received, but your requested email copy could not be sent.':'Your WordUp is ready.';
      }catch(e){status.textContent='Your prayer is displayed, but Gmail archiving could not be confirmed. Please copy your response and try again later.'}
    }
    submit.disabled=false;submit.textContent='Receive My WordUp ↗';
    $('#prayer-start-new').onclick=()=>{renderPrayer();$('#prayer-request').focus()};
    input.value='';$('#prayer-character-count').textContent='0 / 10,000 characters';
    // Refresh an already-open journal without opening it by default.
    if(prayerJournalOpen)drawPrayerJournal();
    current.scrollIntoView({behavior:'smooth',block:'start'});
  };
  $('#prayer-journal-toggle').onclick=()=>{prayerJournalOpen=!prayerJournalOpen;$('#prayer-journal-toggle').textContent=prayerJournalOpen?'Hide My Prayer Journal':'View My Prayer Journal';$('#prayer-journal-toggle').setAttribute('aria-expanded',String(prayerJournalOpen));$('#prayer-journal-content').hidden=!prayerJournalOpen;if(prayerJournalOpen)drawPrayerJournal();else $('#prayer-journal-content').innerHTML=''};
}
function wirePrayerLinks(root){
  root.querySelectorAll('[data-bible-ref]').forEach(async el=>{try{const text=await getBibleVerse(el.dataset.bibleRef,'bsb');if(text&&el.isConnected)el.textContent=' — '+text}catch(e){}});
  root.querySelectorAll('[data-name-ref]').forEach(b=>b.onclick=()=>{window.open('https://www.biblegateway.com/passage/?search='+encodeURIComponent(b.dataset.nameRef)+'&version=BSB','_blank','noopener,noreferrer')});
  root.querySelectorAll('[data-go-names]').forEach(b=>b.onclick=()=>{tab='names';render();$('.tabs').scrollIntoView({behavior:'smooth'})});
}
function drawPrayerJournal(){
  const node=$('#prayer-journal-content');if(!node||!prayerJournalOpen)return;
  const entries=prayerEntries();
  node.innerHTML=entries.length?entries.map((e,i)=>`<article class="prayer-thread"><div class="prayer-request"><strong>Your prayer request</strong><p>${esc(e.request)}</p></div>${prayerReply(e)}<button class="subtle" type="button" data-delete-prayer="${i}">Delete this prayer and response</button></article>`).join(''):'<p>No prayers saved on this device yet.</p>';
  node.querySelectorAll('[data-delete-prayer]').forEach(b=>b.onclick=()=>{if(!confirm('Delete this prayer and response from this device?'))return;const list=prayerEntries();list.splice(Number(b.dataset.deletePrayer),1);try{persist(prayerStore,list);drawPrayerJournal()}catch(e){alert('Could not delete the saved prayer. Please try again.')}});
  wirePrayerLinks(node);
}
function renderPrivacy(){
  $('#content').innerHTML=`<section class="section-heading"><span class="eyebrow dark">RIGHTLENS · PRIVACY</span><h2>Privacy</h2><p>Your prayers matter, and so does your privacy.</p></section><article class="about prayer-privacy-policy"><h3>Administrative prayer archive</h3><p>RightLens generates your Scripture-based response in your browser. When you submit, your original request and complete displayed response are transmitted to our server and emailed to the administrative archive at prayerformvolunteer@gmail.com, whether or not you save locally. The archive is accessible to authorized mailbox administrators. If archiving fails, RightLens displays a warning; it does not guarantee delivery or indefinite retention. Do not include information you are uncomfortable sharing with the administrators.</p><h3>Your private prayer journal</h3><p>Saving a prayer in your personal journal is optional and off by default. Previously saved prayers remain on this device unless you delete them or clear browser storage. The journal is hidden whenever you open the prayer page and can be opened with the View My Prayer Journal button. It is not password-protected or synchronized between devices.</p><h3>Optional personal email</h3><p>You may request an email copy of your prayer and complete response. Providing an email address is optional, and it is used to send the requested copy.</p><h3>Keeping a copy</h3><p>You can copy your response or take a screenshot. If you save it in your personal journal, you can later open the journal and delete individual entries.</p><p>For questions, contact <a href="mailto:prayerformvolunteer@gmail.com">prayerformvolunteer@gmail.com</a>.</p></article>`;
}

function renderSaved(){let saved=favorites.map(find).filter(Boolean);$('#content').innerHTML=`<section class="section-heading"><span class="eyebrow dark">PERSONAL LIBRARY</span><h2>Saved Scripture</h2><p>Your favorites are saved locally on this device.</p></section><div class="cards">${saved.length?saved.map(card).join(''):'<div class="empty">Tap ☆ Save on a verse to build your personal Scripture collection.</div>'}</div>`}
function renderAbout(){$('#content').innerHTML=`<section class="section-heading"><span class="eyebrow dark">OUR PURPOSE</span><h2>About RightLens</h2><p>See life through the lens of righteousness.</p></section><article class="about"><h3>Scripture first. Always.</h3><p>RightLens is designed to help readers explore what Scripture says about the righteous, what God does for them, the fruit of righteousness, and identity in Christ. </article>`}
function bindActions(){document.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>{const ref=b.dataset.save;favorites=favorites.includes(ref)?favorites.filter(x=>x!==ref):[...favorites,ref];persist('rl-favorites',favorites);render();if(selected)showDetail(selected)});document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>showDetail(b.dataset.open))}
function showDetail(ref){const v=find(ref);if(!v){alert('Reference not included in the curated index yet: '+ref);return}selected=ref;$('#detail').innerHTML=`<div class="modal-overlay" id="overlay"><section class="detail" role="dialog" aria-modal="true" aria-label="Study ${esc(ref)}"><button class="close" id="close">✕</button><span class="eyebrow dark">SCRIPTURE STUDY</span><h2>${esc(v.reference)}</h2><span class="category">${esc(cats[v.category])}</span><p class="detail-summary">${esc(v.summary)}</p><p>${passageLink(v.reference)}</p><h3>Theological Breakdown</h3><div class="detail-block"><strong>Theme</strong><p>${esc(v.theme)}</p></div><div class="detail-block"><strong>Context & interpretation</strong><p>${v.reviewed?esc(v.summary):'This reference is indexed for further review. Open the full passage in a licensed Bible and study its original context before drawing a doctrinal conclusion.'}</p></div><div class="detail-block"><strong>Application</strong><p>Consider how the passage directs faith and conduct in its literary and historical setting. Avoid turning wisdom poetry into an unconditional promise.</p></div><h3>Connected passages</h3><div class="links">${v.crossReferences.length?v.crossReferences.map(r=>`<button class="chip" data-linked="${esc(r)}">${esc(r)} ↗</button>`).join(''):'<p>Additional cross-references can be added to this passage.</p>'}</div><p class="disclaimer">This is an original study summary, not the ESV verse text.</p></section></div>`;$('#close').onclick=closeDetail;$('#overlay').onclick=e=>{if(e.target.id==='overlay')closeDetail()};document.querySelectorAll('[data-linked]').forEach(b=>b.onclick=()=>showDetail(b.dataset.linked))}
function closeDetail(){selected=null;$('#detail').innerHTML=''}
// Installation UI is independent of prayer and journal storage.
let installPrompt=null;
let installOpen=false;
let updateReady=false;
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const appleMobile=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const android=()=>/Android/i.test(navigator.userAgent);
function welcomeSeen(){try{return localStorage.getItem('rl-install-welcome-v3')==='1'}catch{return false}}
function dismissWelcome(){try{localStorage.setItem('rl-install-welcome-v3','1')}catch{}}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;installBanner()});
window.addEventListener('appinstalled',()=>{installPrompt=null;installOpen=false;dismissWelcome();installBanner()});
matchMedia('(display-mode: standalone)').addEventListener?.('change',installBanner);
function installBanner(){
 const root=$('#install');if(!root)return;
 const standalone=installed();
 const welcome=!standalone&&!welcomeSeen();
 document.documentElement.classList.toggle('rl-standalone',standalone);
 const glyph=(path)=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
 const compass=glyph('<circle cx="12" cy="12" r="10"/><path d="m16 8-3 5-5 3 3-5z"/>');
 const share=glyph('<path d="M8 9H5v12h14V9h-3M12 15V2m-4 4 4-4 4 4"/>');
 const plus=glyph('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 7v10M7 12h10"/>');
 const toggle=glyph('<rect x="2" y="6" width="20" height="12" rx="6" fill="#27834d" stroke="#27834d"/><circle cx="16" cy="12" r="4" fill="white" stroke="white"/>');
 const chrome=glyph('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="M12 8h9M8.5 14 4 6m11 8-5 8"/>');
 const menu=glyph('<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>');
 const step=(icon,text)=>`<li>${icon}<span>${text}</span></li>`;
 const help=appleMobile()?`<ol class="rl-install-steps">${step(compass,'Open this page in <strong>Safari</strong>, not an embedded browser.')}${step(share,'Tap the <strong>Safari toolbar Share icon</strong> (square with upward arrow). Do not use the RightLens Share button.')}${step(plus,'Scroll to <strong>Add to Home Screen</strong> in Safari’s share menu.')}${step(toggle,'Enable <strong>Open as Web App</strong> if shown, then tap <strong>Add</strong>.')}</ol>`:android()?`<ol class="rl-install-steps">${step(chrome,'Open this page in <strong>Chrome</strong>.')}${step(menu,'Tap Chrome’s three-dot menu, usually in the upper-right corner.')}${step(plus,'Choose <strong>Install app</strong> or <strong>Add to Home screen</strong>, then confirm Install or Add. Wording may vary.')}</ol>`:'<p>In Chrome or Edge, look for the install icon in the address bar or Install app in the browser menu. On supported Mac Safari versions, choose File → Add to Dock.</p>';
 root.innerHTML=`<section class="rl-install-panel" aria-label="RightLens installation and sharing">${welcome?'<div class="rl-welcome"><img src="/icon-192.png" alt=""><div><strong>Welcome to RightLens</strong><p>Discover Scripture, explore your identity in Christ, and receive a Word, Scripture, and Prayer through WordUp. Free to use; no account required.</p></div></div>':''}<div class="rl-install-actions">${standalone?'':'<button type="button" class="gold-btn" id="rl-install-now" aria-expanded="'+installOpen+'">Install RightLens</button>'}<button type="button" class="subtle" id="rl-share">Share RightLens</button>${welcome?'<button type="button" class="subtle" id="rl-continue">Continue without installing</button>':''}${updateReady?'<button type="button" class="subtle" id="rl-update">Update available · Reload when ready</button>':''}</div>${!standalone&&installOpen?'<div class="rl-install-help"><strong>How to install</strong>'+help+'<button type="button" class="subtle" id="rl-close-help">Close instructions</button></div>':''}<p id="rl-install-status" role="status" hidden></p><div id="rl-share-fallback" hidden><label for="rl-share-url">Copy this public link</label><input id="rl-share-url" readonly value="https://right-lens.vercel.app/"></div></section>`;
 const status=msg=>{const el=$('#rl-install-status');el.hidden=false;el.textContent=msg};
 const install=$('#rl-install-now');if(install)install.onclick=async()=>{if(installPrompt){const prompt=installPrompt;installPrompt=null;try{await prompt.prompt();const choice=await prompt.userChoice;if(choice.outcome==='accepted'){dismissWelcome();installOpen=false;installBanner();return}}catch{} }installOpen=!installOpen;installBanner();$('#rl-install-now')?.focus()};
 const close=$('#rl-close-help');if(close)close.onclick=()=>{installOpen=false;installBanner();$('#rl-install-now')?.focus()};
 const next=$('#rl-continue');if(next)next.onclick=()=>{dismissWelcome();installOpen=false;installBanner();$('#hero-start')?.focus()};
 $('#rl-share').onclick=async()=>{const url='https://right-lens.vercel.app/';if(navigator.share){try{await navigator.share({title:'RightLens',text:'See life through Scripture',url});return}catch(e){if(e.name==='AbortError')return}}try{await navigator.clipboard.writeText(url);status('RightLens link copied.')}catch{const fallback=$('#rl-share-fallback');fallback.hidden=false;$('#rl-share-url').select();status('Select and copy the link below.')}};
 const update=$('#rl-update');if(update)update.onclick=()=>{if(confirm('Reload RightLens? Any unsaved text will be lost. Saved journal entries will remain.'))location.reload()};
}
function registerRightLensWorker(){
 if(!('serviceWorker' in navigator))return;
 let controlled=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(controlled){updateReady=true;installBanner()}controlled=true});
 navigator.serviceWorker.register('/sw.js').catch(()=>{});
}
fetch('/verses.json').then(r=>{if(!r.ok)throw Error('Unable to load index');return r.json()}).then(async v=>{verses=v;const [r,n]=await Promise.all([fetch('/rvu.json').then(r=>r.ok?r.json():{R:[],U:[]}).catch(()=>({R:[],U:[]})),fetch('/names.json').then(r=>r.ok?r.json():[]).catch(()=>[])]);studyData=r;nameData=n;shell();registerRightLensWorker()}).catch(e=>{$('#app').textContent='Unable to load RightLens. Please reconnect once to download the offline library.';console.error(e)});


// Full Bible: verse-by-verse BSB and KJV, self-hosted and loaded per book.
let bibleBooks=null;const bibleCache=new Map();let bibleVersion='bsb',bibleCompare=false,bibleTerm='',bibleResults=[];
async function bibleList(){if(!bibleBooks){const r=await fetch('/bible/books.json');if(!r.ok)throw Error('Bible book list unavailable');bibleBooks=await r.json()}return bibleBooks}
async function loadBibleBook(book,version){const k=version+'|'+book;if(bibleCache.has(k))return bibleCache.get(k);const r=await fetch('/bible/'+version+'-'+book.toLowerCase().replace(/ /g,'-')+'.json');if(!r.ok)throw Error('Bible book unavailable: '+book);const data=await r.json();bibleCache.set(k,data);return data}
async function getBibleVerse(ref,version='bsb'){const books=await bibleList();const b=books.find(x=>ref.startsWith(x+' '));if(!b)return '';const data=await loadBibleBook(b,version);return data[ref]||''}
async function searchFullBible(term,version='bsb',limit=100){const books=await bibleList();const terms=term.toLowerCase().split(/[^a-z0-9]+/).filter(x=>x.length>3&&!['please','would','could','have','with','from','this','that','about','there','their','what','when','where','need','prayer','pray','help'].includes(x));const phrase=term.trim().toLowerCase();let results=[];for(const book of books){const data=await loadBibleBook(book,version);for(const [ref,text] of Object.entries(data)){const t=text.toLowerCase();const hits=terms.reduce((n,w)=>n+(t.includes(w)?1:0),0);if(hits||t.includes(phrase)&&phrase){results.push({ref,text,score:hits+(t.includes(phrase)?4:0)})}}}results.sort((a,b)=>b.score-a.score);return results.slice(0,limit)}
async function renderBible(){let books;try{books=await bibleList()}catch(e){if(tab==='bible')$('#content').innerHTML='<p>Bible library unavailable. Reconnect and allow the app update to finish.</p>';return}if(tab!=='bible')return;$('#content').innerHTML=`<section class="section-heading"><span class="eyebrow dark">66 BOOKS · TWO TRANSLATIONS</span><h2>Explore the Full Bible</h2><p>Search every verse of the Berean Standard Bible or King James Version. Available offline after the Bible library finishes downloading.</p></section><section class="search-panel"><label for="bible-q">Search Scripture or enter a reference</label><div class="searchline"><input id="bible-q" type="search" placeholder="peace, love, Genesis 1:1..." value="${esc(bibleTerm)}"><button id="bible-search" class="gold-btn">Search</button></div><div class="mode"><label for="bible-version">Translation </label><select id="bible-version"><option value="bsb" ${bibleVersion==='bsb'?'selected':''}>BSB — Berean Standard Bible</option><option value="kjv" ${bibleVersion==='kjv'?'selected':''}>KJV — King James Version</option></select><label><input type="checkbox" id="bible-compare" ${bibleCompare?'checked':''}> Compare BSB + KJV</label></div><p id="bible-status" aria-live="polite">${bibleResults.length?bibleResults.length+' results shown':'Enter a search to explore all 66 books.'}</p></section><div id="bible-results"></div>`;
$('#bible-version').onchange=e=>{bibleVersion=e.target.value};$('#bible-compare').onchange=e=>{bibleCompare=e.target.checked};$('#bible-q').onkeydown=e=>{if(e.key==='Enter')$('#bible-search').click()};$('#bible-search').onclick=async()=>{const term=$('#bible-q').value.trim();if(!term)return;bibleTerm=term;const status=$('#bible-status');status.textContent='Searching Scripture…';const btn=$('#bible-search');btn.disabled=true;try{bibleResults=await lookupBible(term,bibleVersion);status.textContent=bibleResults.length+' results shown (up to 100; search again to refine)';await drawBibleResults()}catch(e){status.textContent='Could not load Bible text. Check your connection and retry.';console.error(e)}finally{btn.disabled=false}};
if(bibleResults.length)await drawBibleResults();else if(bibleTerm)$('#bible-search').click()}
async function drawBibleResults(){const node=$('#bible-results');if(!node)return;let html='';for(const item of bibleResults){const second=bibleCompare?await getBibleVerse(item.ref,bibleVersion==='bsb'?'kjv':'bsb'):null;html+=`<article class="bible-result"><h3>${esc(item.ref)}</h3><div class="bible-compare-grid"><div><strong>${bibleVersion.toUpperCase()}</strong><p>${esc(item.text)}</p></div>${second!==null?`<div><strong>${bibleVersion==='bsb'?'KJV':'BSB'}</strong><p>${esc(second)}</p></div>`:''}</div></article>`}node.innerHTML=html||'<p>No matching verses. Try another search.</p>'}

async function lookupBible(term,version='bsb'){
 const books=await bibleList(), m=term.trim().match(/^(.+?)\s+(\d+)(?::(\d+)(?:[–-](\d+))?)?$/);
 if(m){const book=books.find(b=>b.toLowerCase()===m[1].toLowerCase());if(book){const data=await loadBibleBook(book,version),prefix=book+' '+Number(m[2])+':';return Object.entries(data).filter(([r])=>r.startsWith(prefix)&&(!m[3]||(+r.slice(prefix.length)>=+m[3]&&+r.slice(prefix.length)<=+(m[4]||m[3])))).map(([ref,text])=>({ref,text,score:1}));}}
 return searchFullBible(term,version,100);
}
