const $=q=>document.querySelector(q), modal=$('dialog'), form=$('form')
const paths={
 paper:'M5 3h10l4 4v14H5ZM14 3v5h5M9 12h6M9 16h6',
 check:'M12 2l9 4v6q0 6-9 10-9-4-9-10V6ZM8 12l3 3 5-6',
 home:'M3 10 12 3l9 7v11h-6v-8H9v8H3Z',
 tool:'M14 5a5 5 0 0 0-5 7l-6 6a2 2 0 0 0 3 3l6-6a6 6 0 0 0 8-8l-4 4-3-3 4-4Z',
 time:'M3 12a9 9 0 1 0 2-6L3 9m0-5v5h5m4-2v6l4 2',
 chart:'M4 20v-7m8 7V4m8 16V9',
 plus:'M5 12h14M12 5v14',close:'M5 5l14 14M19 5 5 19',down:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',
 car:'M3 11l3-7h12l3 7v8H3ZM3 11h18M6 15h2m8 0h2M5 19v2m14-2v2',
 edit:'M4 16 17 3l4 4L8 20l-5 1ZM14 6l4 4',
 oil:'M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13ZM9 15q0 3 3 3',
 air:'M2 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h10a3 3 0 1 1-3 3',
 disc:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M12 5v1m0 12v1M5 12h1m12 0h1',
 fuel:'M3 21V4h10v17M2 21h12M3 11h10m0 3h2q2 0 2 2v2a2 2 0 0 0 4 0V9l-4-4',
 menu:'M4 6h16M4 12h16M4 18h16'
}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const num=n=>n.toLocaleString('ru-RU').replace(/^(\d)(\d{3})$/,'$1 $2')
function day(offset=0){let d=new Date();d.setDate(d.getDate()+offset);return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
const date=d=>new Date(d+'T12:00').toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric'})
const cats=['Обслуживание','Топливо','Прочее'], colors=['#83f4c4','#9d9aff','#ffb573']
const tabs=['Обзор','Обслуживание','История','Расходы']
const demo={name:'Škoda Rapid',color:'Медно-красный',rapid:true,demo:true,km:86420,logs:[
 ['Заправка АИ-95',1,2500,86200,2,0,0,40],['Заправка АИ-95',1,2400,85700,9,0,0,39],['Мойка',2,850,86000,6],['Салонный фильтр',0,1250,84000,35,15000,12],['Моторное масло',0,5900,78000,145,10000,12],['Воздушный фильтр',0,1600,76000,190,15000,12],['Тормозные колодки',0,4900,63000,360,40000,36]
].map(([name,type,cost,km,ago,interval=0,months=0,litres])=>({name,type,cost,km,date:day(-ago),interval,months,...(litres?{litres,full:true}:{})}))}
const key='bort1'
let data=JSON.parse(localStorage.getItem(key)||'null')||{cars:[demo],index:0},car,tab=0
const isVesta=v=>/vesta|веста/i.test(v.name)
if(!data.vestaAdded){
 const existing=data.cars.find(isVesta)
 if(!existing)data.cars.push({name:'LADA Vesta 2026',color:'Чёрный',picture:'vesta',km:0,logs:[]})
 else if(!existing.picture)existing.picture='vesta'
 data.vestaAdded=true
 try{localStorage.setItem(key,JSON.stringify(data))}catch{alert('Не удалось сохранить гараж')}
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(data))}catch{alert('Не удалось сохранить данные. Проверьте свободное место и разрешения браузера.')}
 modal.close();render()
}
function go(n){tab=n;render();scrollTo(0,0)}
function tile(l){
 const s=l.name.toLowerCase(),k=l.type===1?'fuel':s.includes('масл')?'oil':s.includes('фильтр')?'air':s.includes('колод')?'disc':'tool'
 return '<span class="tile" style="--t:'+({oil:'#ffb573',air:'#83c7ff',disc:'#b4a2ff',fuel:'#9d9aff'}[k]||colors[l.type])+'">'+icon(k)+'</span>'
}
function due(l){
 const left=l.interval?l.km+l.interval-car.km:Infinity
 let days=Infinity,ratio=(car.km-l.km)/l.interval||0
 if(!l.interval)ratio=0
 if(l.months){
 let d=new Date(l.date),n=d.getUTCDate()
 d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+l.months)
 d.setUTCDate(Math.min(n,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()))
 days=(+d-Date.parse(day()))/86400000
 ratio=Math.max(ratio,1-days*86400000/(+d-Date.parse(l.date)))
 }
 const label=left<0?'Просрочено на '+num(-left)+' км':days<0?'Просрочено на '+(-days)+' дн.':left===0||days===0?'Пора заменить':[l.interval?num(left)+' км':'',l.months?days+' дн.':''].filter(Boolean).join(' / ')
 return {ratio,label,color:ratio>=1?'#ff857a':ratio>=.75?'#ffb573':'#83f4c4'}
}
function tracked(){
 let seen=new Set(),list=car.logs.filter(l=>{
 let k=l.name.trim().toLowerCase()
 if(l.type||seen.has(k))return false
 seen.add(k);return l.interval||l.months
 }).sort((a,b)=>due(b).ratio-due(a).ratio)
 return list
}
function plateBadge(){
 const raw=(car.docs?.plate||'').trim().toUpperCase()
 if(!raw)return '<button class="addPlate" onclick="docs()">+ Госномер</button>'
 const match=raw.replace(/[\s-]/g,'').match(/^([А-ЯA-Z])(\d{3})([А-ЯA-Z]{2})(\d{2,3})$/)
 if(!match)return '<button class="plate plain" onclick="docs()">'+esc(raw)+'</button>'
 const [,first,digits,last,region]=match
 return '<button class="plate" aria-label="Изменить госномер '+esc(raw)+'" onclick="docs()"><span>'+first+'<b>'+digits+'</b>'+last+'</span><strong>'+region+'<small>RUS <i></i></small></strong></button>'
}
function serviceBadge(){
 const list=tracked()
 const d=list.length?due(list[0]):null
 const text=!d?'Нет интервалов':d.ratio>=1?'Пора на ТО':d.ratio>=.75?'Скоро ТО':'ТО в норме'
 return '<button class="health" style="--state:'+(d?.color||'var(--dim)')+'" onclick="go(1)"><i></i>'+text+icon('right')+'</button>'
}
const decimal=(n,places=2)=>n==null?'—':n.toLocaleString('ru-RU',{minimumFractionDigits:places,maximumFractionDigits:places})
function metrics(v){
 const logs=v.logs
 const distance=v.km-logs.reduce((min,l)=>Math.min(min,l.km),v.km)
 const total=logs.reduce((s,l)=>s+l.cost,0)
 let anchor=null,km=0,litres=0,money=0,pending=0,cost=0,known=true,missing=false
 // Logs are newest first. Only include completed full-to-full intervals.
 for(const l of logs.slice().reverse()){
   if(l.type!==1)continue
   if(anchor!==null){
     if(!(l.litres>0)||l.km<anchor){missing=true;anchor=null}
     else{
       pending+=l.litres
       cost+=l.cost
       if(!l.cost)known=false
       if(l.full&&l.km>anchor){
         km+=l.km-anchor
         litres+=pending
         money+=cost
         if(!known||!cost)money=NaN
       }
     }
   }
   if(l.full){anchor=l.km;pending=0;cost=0;known=true}
 }
 return {distance,total,km,litres,missing,average:km?100*litres/km:null,price:distance?total/distance:null,fuelPrice:km&&Number.isFinite(money)?money/km:null}
}
function stats(){
 const m=metrics(car)
 return '<div class="stats"><button onclick="metricDetails()"><small>Средний расход</small><b>'+decimal(m.average,1)+' <span>л/100 км</span></b></button><button onclick="metricDetails()"><small>Цена километра</small><b>'+decimal(m.price)+' <span>₽/км</span></b></button></div>'
}
function metricDetails(){
 const m=metrics(car)
 openForm('Расход и стоимость',
 '<h2>'+decimal(m.average,1)+' л/100 км</h2><p>'+
 (m.km?decimal(m.litres)+' л за '+num(m.km)+' км. Топливо за километр — '+(m.fuelPrice==null?'нет суммы':decimal(m.fuelPrice)+' ₽')+'. ':'')+
 'Отметьте две заправки до полного бака при разном пробеге. Укажите все литры между ними, включая последнюю заправку. Первая задаёт точку отсчёта.</p>'+
 (m.missing?'<p>Пропущен участок без данных о литрах или с ошибкой пробега. Исправить записи можно в истории.</p>':'')+
 '<h2>'+decimal(m.price)+' ₽/км</h2><p>Все записанные расходы ('+num(m.total)+' ₽) делятся на пробег от минимального показания в журнале до текущего ('+num(m.distance)+' км). Укажите суммы и обновляйте пробег.</p>'+
 '<button class="primary" type="button" onclick="entry(-1,false,true)">Добавить заправку</button><button class="secondary" type="button" onclick="modal.close();go(2)">История записей</button>')
}
function entryType(select){
 const fuel=select.value==='1'
 $('#intervals').hidden=select.value!=='0'
 $('#fuelData').hidden=!fuel
 $('#fuelData input').disabled=!fuel
 const name=form.elements.namedItem('name')
 if(fuel&&!name.value)name.value='Заправка'
 if(!fuel&&name.value==='Заправка')name.value=''
}

function service(){
 const list=tracked()
 return '<section><div class="row"><h2>'+(tab?'До замены':'Обслуживание')+'</h2>'+(tab?'<button class="link" onclick="entry()">Добавить +</button>':'<button class="link" onclick="go(1)">Все '+icon('right')+'</button>')+'</div>'+
 (list.slice(0,tab?undefined:4).map(l=>{
 let d=due(l)
 return '<button class="item" onclick="entry('+car.logs.indexOf(l)+',true)">'+tile(l)+'<div class="grow"><div class="row">'+esc(l.name)+'<span class="remain" style="color:'+d.color+'">'+d.label+'</span></div><div class="track"><div style="width:'+Math.min(100,d.ratio*100)+'%;background:'+d.color+'"></div></div><small>Замена • '+num(l.km)+' км · '+date(l.date)+'</small></div></button>'
 }).join('')||'<p class="empty">Добавьте замену с интервалом в километрах или месяцах.</p>')+
 (tab?'<p class="empty">«Скоро ТО» появляется, когда прошло 75% хотя бы одного интервала по времени или пробегу. «Пора на ТО» означает, что срок или пробег уже достигнут. Нажмите на расходник, чтобы записать новую замену. Прошлые записи можно изменить в истории.</p>':'')+'</section>'
}
function historyBlock(logs,title='Последние записи'){
 return '<section><div class="row"><h2>'+title+'</h2>'+(!tab?'<button class="link" onclick="go(2)">Все '+icon('right')+'</button>':'')+'</div>'+
 (logs.map(l=>'<button class="item" onclick="entry('+car.logs.indexOf(l)+')">'+tile(l)+'<div class="grow">'+esc(l.name)+(l.type===1?'<small>'+[l.litres?num(l.litres)+' л':'Литры не указаны',l.full?'полный бак':''].filter(Boolean).join(' · ')+'</small>':'')+'<small>'+date(l.date)+' · '+num(l.km)+' км</small></div>'+num(l.cost)+' ₽</button>').join('')||'<p class="empty">Записей пока нет</p>')+'</section>'
}
function chart(logs,title){
 let sums=cats.map((_,i)=>logs.reduce((s,l)=>s+(l.type===i?l.cost:0),0)),total=sums.reduce((a,b)=>a+b),start=0
 let grad=sums.map((v,i)=>colors[i]+' '+start+'% '+(start+=100*v/(total||1))+'%').join(',')
 return '<section><div class="row"><h2>'+title+'</h2>'+(!tab?'<button class="link" onclick="go(3)">Подробнее '+icon('right')+'</button>':'')+'</div><div class="chart"><div class="ring" style="background:'+(total?'conic-gradient('+grad+')':'#333')+'"><div><small>Всего</small>'+num(total)+' ₽</div></div><div class="grow">'+cats.map((c,i)=>'<div class="row legend"><span><i style="background:'+colors[i]+'"></i>'+c+'</span><b>'+num(sums[i])+' ₽</b></div>').join('')+'</div></div></section>'
}
const photos={rapid:'Медно-красная Škoda Rapid',vesta:'Чёрная LADA Vesta 2026',none:'Без фото'}
function picture(v){
 if(Object.hasOwn(photos,v.picture))return v.picture
 if(isVesta(v))return 'vesta'
 return v.rapid || !v.photoChoice && /(rapid|рапид)/i.test(v.name)?'rapid':'none'
}
function photoTag(v){
 const id=picture(v)
 return id==='none'?'':'<img class="photo" src="'+id+'.png" alt="'+photos[id]+'">'
}
function restorePhoto(){
 car.picture=isVesta(car)?'vesta':'rapid'
 save()
}
function render(){
 car=data.cars[data.index]
 car.logs.sort((a,b)=>b.date.localeCompare(a.date)||b.km-a.km)
 $('nav').innerHTML=tabs.map((s,i)=>'<button class="'+(tab===i?'active':'')+'" onclick="go('+i+')">'+icon(['home','tool','time','chart'][i])+s+'</button>').join('')
 $('#actions').innerHTML='<button class="primary" onclick="entry()">'+icon('plus')+'Добавить запись</button><button class="square" aria-label="Гараж и настройки" onclick="garage()">'+icon('menu')+'</button>'
 const selector='<button class="select" onclick="garage()">'+icon('car')+(tab?esc(car.name):'Мой гараж')+icon('down')+'</button>'
 const logs=car.logs
 $('main').innerHTML=tab?selector+'<h1 class="page">'+tabs[tab]+'</h1>'+(tab===1?service()+historyBlock(logs.filter(l=>!l.type),'Все работы'):tab===2?historyBlock(logs,'Все записи'):chart(logs,'За всё время')+[...new Set(logs.map(l=>l.date.slice(0,7)))].map(m=>chart(logs.filter(l=>l.date.startsWith(m)),new Date(m+'-01T12:00').toLocaleDateString('ru',{month:'long',year:'numeric'}))).join('')):
 '<div class="hero">'+photoTag(car)+'<div class="info"><div class="row">'+selector+serviceBadge()+'</div><h1>'+esc(car.name)+'</h1><p>'+esc(car.color)+' '+(car.demo?'<button class="badge" style="display:inline" onclick="vehicle(true)">Демо · настроить</button>':'')+'</p>'+(picture(car)==='none'?'<button class="link" style="margin-bottom:20px" onclick="restorePhoto()">Вернуть фото '+(isVesta(car)?'LADA Vesta':'Škoda Rapid')+'</button>':'')+'<div class="odometer"><div><small>Текущий пробег</small><div class="line meter">'+num(car.km)+' <span>км</span><button aria-label="Изменить пробег" class="square" onclick="vehicle('+!!car.demo+')">'+icon('edit')+'</button></div></div>'+plateBadge()+'</div></div>'+stats()+'</div>'+quickTools()+'<div class="grid">'+service()+'<aside>'+chart(logs.filter(l=>l.date>=day(-29)),'Расходы за 30 дней')+historyBlock(logs.slice(0,2))+'</aside></div>'
}
function openForm(title,html,fn){
 form.innerHTML='<div class="row"><h2>'+title+'</h2><button class="square" aria-label="Закрыть" type="button" onclick="modal.close()">'+icon('close')+'</button></div>'+html+(fn?'<button class="primary">Сохранить</button>':'')
 form.onsubmit=e=>{e.preventDefault();if(fn)fn(Object.fromEntries(new FormData(form)))}
 if(!modal.open)modal.showModal()
}
function displayDate(value){
 return value?value.split('-').reverse().join('.'):'дд.мм.гггг'
}
function field(key,title,value='',type='text',attrs='required'){
 if(type==='date')return '<label>'+title+'<span class="dateField"><span class="dateValue" aria-hidden="true">'+esc(displayDate(value))+'</span><input type="date" name="'+key+'" value="'+esc(value)+'" '+attrs+' oninput="this.previousElementSibling.textContent=displayDate(this.value)" onchange="this.previousElementSibling.textContent=displayDate(this.value)"></span></label>'
 return '<label>'+title+'<input name="'+key+'" type="'+type+'" value="'+esc(value)+'" '+(type==='number'?'min="0" inputmode="numeric" max="99999999" ':'maxlength="45" ')+attrs+'></label>'
}
const documentLabels={plate:'Госномер',sts:'СТС · серия и номер',pts:'ПТС или ЭПТС',vin:'VIN',insurance:'Полис ОСАГО',expires:'ОСАГО действует до'}
function docFields(d={}){
 return Object.entries(documentLabels).map(([k,label])=>field(k,label,d[k]||'',k==='expires'?'date':'text','autocomplete="off" autocapitalize="characters" spellcheck="false"')).join('')
}
function docs(back=false){
 openForm('Документы','<p>'+esc(car.name)+' · Все поля необязательны. Номера хранятся на устройстве без шифрования и исключены из обычной копии.</p>'+docFields(car.docs),o=>{
   car.docs=Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.trim().toUpperCase()]))
   save()
   if(back)fines()
 })
}
function quickTools(){
 const d=car.docs||{}
 return '<div class="tools"><button class="secondary" onclick="docs()">'+icon('paper')+'<span>Документы<small>'+esc(d.plate||'Добавить госномер')+'</small></span></button><button class="secondary" onclick="fines()">'+icon('check')+'<span>Штрафы<small>Проверить по СТС</small></span></button></div>'
}
function fines(){
 const useAssist=localStorage.getItem('bort-provider')==='assist'
 const d=car.docs||{}
 const endpoint=localStorage.getItem('bort-fines-url')||''
 const sts=(d.sts||'').replace(/[\s-]/g,'')
 const plate=(d.plate||'').replace(/[\s-]/g,'')
 const local=location.origin!=='https://heftklamm.github.io'
 openForm('Штрафы · РФ','<p>'+esc(car.name)+' · '+esc(plate||'Без госномера')+'</p>'+
 '<button type="button" class="secondary" onclick="docs(true)">'+(sts?'СТС •••• '+esc(sts.slice(-4))+' · изменить':'Добавить СТС')+'</button>'+
 '<h2>Госавтоинспекция</h2><p>Скопируйте реквизиты по одному и вставьте в форму на сайте. Код доступа не нужен.</p>'+
 '<div class="pair"><button type="button" class="secondary" id="copyPlate" '+(!plate?'disabled':'')+'>Госномер</button><button type="button" class="secondary" id="copySts" '+(!sts?'disabled':'')+'>СТС</button></div>'+
 '<a class="link" href="https://госавтоинспекция.рф/check/fines" target="_blank" rel="noopener noreferrer">Открыть проверку на сайте ↗</a>'+
 '<h2>Проверка в «Борте»</h2>'+
 (local?'<p>Сервер принимает запросы только из опубликованного приложения. Данные из локальной версии туда не переносятся автоматически.</p><a class="link" href="https://heftklamm.github.io/bort/" target="_blank" rel="noopener noreferrer">Открыть «Борт» ↗</a>':
 '<p>Поиск передаёт СТС вашему серверу и выбранному сервису. Проверка связи не отправляет СТС.</p>'+
 '<label>Сервис штрафов<select name="provider"><option value="parser">Parser API</option><option value="assist" '+(useAssist?'selected':'')+'>API Assist</option></select></label><p id="providerInfo"></p>'+
 '<details '+(!endpoint?'open':'')+'><summary>Подключение API</summary><label>Адрес Worker<input name="endpoint" type="url" autocomplete="off" required placeholder="https://….workers.dev" value="'+esc(endpoint)+'"></label></details>'+
 '<label>Код доступа к Worker (BORT_ACCESS)<input type="password" name="access" autocomplete="off" required></label>'+
 '<button type="submit" class="secondary" id="probe">Проверить связь без СТС</button>'+
 '<button type="submit" class="primary" id="lookup" '+(!sts?'disabled':'')+'>Проверить по СТС</button><div role="status" id="results"></div>'))
 function copy(id,value){
   const b=$(id),label=b.textContent
   b.onclick=async()=>{
     try{await navigator.clipboard.writeText(value);b.textContent='Скопировано';setTimeout(()=>b.textContent=label,1800)}
     catch{prompt('Скопируйте вручную',value)}
   }
 }
 copy('#copySts',sts)
 copy('#copyPlate',plate)
 if(local)return
 const provider=form.elements.provider
 const btn=$('#lookup'),probe=$('#probe'),out=$('#results')
 provider.onchange=()=>{
   out.textContent=''
   $('#providerInfo').textContent=provider.value==='assist'?'Нужны Worker v9 и отдельный секрет ASSIST_KEY в Cloudflare.':'Используется ключ PARSER_KEY из Cloudflare.'
 }
 provider.onchange()
 form.onsubmit=async e=>{
   e.preventDefault()
   const test=e.submitter!==btn
   const assist=provider.value==='assist'
   const service=assist?'API Assist':'Parser API'
   const keyName=assist?'ASSIST_KEY':'PARSER_KEY'
   if(probe.disabled)return
   if(!test&&!/^[0-9А-ЯЁA-Z]{10}$/i.test(sts)){out.textContent='Проверьте серию и номер СТС (10 знаков).';return}
   const address=form.elements.endpoint.value.trim().replace(/\/$/,'')
   if(!/^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/i.test(address)){out.textContent='Укажите HTTPS-адрес своего Worker без пути.';return}
   if(address!==localStorage.getItem('bort-fines-url')&&!confirm('Передать '+(test?'':'СТС и ')+'код доступа на '+address+'? Используйте только свой сервер.'))return
   if(!test&&assist&&!confirm('Передать СТС выбранного автомобиля через Worker в API Assist для проверки штрафов?'))return
   const access=form.elements.access.value
   form.elements.access.value=''
   provider.disabled=btn.disabled=probe.disabled=true
   out.textContent='Проверяем…'
   const seconds=test?20:55
   const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),seconds*1000)
   const progress=setTimeout(()=>{out.textContent='Ожидаем ответ до '+seconds+' секунд…'},8000)
   try{
     const res=await fetch(address+(assist?'/assist':'/fines'),{method:'POST',redirect:'error',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body:JSON.stringify(test?{access,probe:true}:{sts,access}),signal:ctrl.signal})
     const messages={400:'Сервер отклонил формат СТС.',401:'Неверный код доступа. Введите BORT_ACCESS из Cloudflare.',403:'Parser API отказал в доступе. Проверьте ключ и лимит запросов.',404:'Проверьте адрес Worker и версию приложения.',429:'Слишком много запросов. Повторите позже.',502:'Сервер не получил корректный ответ Parser API. Попробуйте позже или откройте сайт Госавтоинспекции.',503:'В Cloudflare проверьте '+keyName+' и BORT_ACCESS (от 24 символов).'}
     if(assist&&test&&res.ok){
       const result=await res.json()
       if(result.ready!==true)throw new SyntaxError()
       localStorage.setItem('bort-fines-url',address)
       localStorage.setItem('bort-provider','assist')
       out.textContent='Worker принял код, ASSIST_KEY задан. Сам ключ проверяется при поиске по СТС.'
       return
     }
     if(!assist&&test&&res.status===400&&res.headers.get('content-type')?.includes('application/json')&&JSON.stringify(await res.json())==='{}'){
       localStorage.setItem('bort-fines-url',address)
       localStorage.setItem('bort-provider','parser')
       out.textContent='Worker принял код. Для запроса в Parser API введите код ещё раз и нажмите «Проверить по СТС».'
       return
     }
     if(res.status===504){out.textContent='HTTP 504 · Сервер не дождался ответа. Наличие штрафов неизвестно. Повторите позже.';return}
     if(res.status===502){
       const detail=await res.json().catch(()=>null)
       out.textContent=detail?.reason==='source_unavailable'?service+' не получил данные от источника (success: 0). Наличие штрафов неизвестно. Повторите позже или проверьте на сайте Госавтоинспекции.':'HTTP 502 · Проверка не завершена. Наличие штрафов неизвестно. Повторите позже или откройте сайт Госавтоинспекции.'
       return
     }
     if(res.status===403){
       const details=await res.json().catch(()=>null)
       const code=Number(details?.error_code)
       const causes={
         40301:'Ключ не принят. Проверьте '+keyName+' в Cloudflare и доступ к API штрафов.',
         40302:'Срок доступа истёк. Уточните продление у поставщика.',
         40303:service+' не разрешает IP сервера Cloudflare. Уточните ограничения IP в поддержке.',
         40304:'Достигнут дневной лимит сервиса.',
         40305:'Достигнут месячный лимит сервиса.'
       }
       out.textContent=Object.hasOwn(causes,code)?service+' '+code+' · '+causes[code]:'HTTP 403 · Сервер не передал причину отказа. Проверьте версию Worker и доступ к сервису.'
       return
     }
     if(!res.ok){out.textContent='HTTP '+res.status+' · '+(messages[res.status]||'Проверка не выполнена.');return}
     const json=await res.json()
     if(test||!Array.isArray(json.fines))throw new SyntaxError()
     localStorage.setItem('bort-fines-url',address)
     localStorage.setItem('bort-provider',provider.value)
     out.innerHTML=json.fines.length?'<b>Неоплаченные штрафы · '+json.fines.length+'</b>'+json.fines.map(f=>'<div class="fine"><strong>'+esc(f.sum)+' ₽</strong> · '+esc(f.date_post)+'<p>УИН '+esc(f.num_post)+'</p><p>'+esc(f.division_name||'')+'</p></div>').join(''):'По этому СТС неоплаченных штрафов не найдено.'
   }catch(error){out.textContent=ctrl.signal.aborted?'За '+seconds+' секунд ответ не получен. Проверьте связь без СТС или попробуйте позже.':error instanceof SyntaxError?'Неверный формат ответа сервера.':assist?'Проверьте, опубликован ли Worker v9 с поддержкой API Assist, и доступна ли сеть.':'Нет соединения с Worker. Проверьте адрес и попробуйте другую сеть.'}
   finally{clearTimeout(progress);clearTimeout(timer);btn.disabled=!sts;provider.disabled=probe.disabled=false;out.scrollIntoView({block:'nearest'})}
 }
}
function vehicle(reset=false,add=false){
 const v=add?{}:car
 openForm(add?'Добавить авто':reset?'Свои данные':'Мой автомобиль',(reset?'<p>При сохранении все записи этой машины, включая добавленные в демо, будут удалены. Укажите свой пробег.</p>':'')+field('name','Марка и модель',v.name)+field('color','Цвет',v.color,'text','')+'<label>Фото автомобиля<select name="picture">'+Object.entries(photos).map(([id,title])=>'<option value="'+id+'" '+(picture(v)===id?'selected':'')+'>'+title+'</option>').join('')+'</select></label>'+field('km','Пробег, км',reset?'':v.km,'number')+(!reset&&!add?'<button class="danger" type="button" onclick="removeCar()">Удалить автомобиль</button>':''),o=>{
 if(!o.name.trim())return alert('Введите марку и модель')
 const logs=add||reset?[]:car.logs
 if(logs.some(l=>l.km>+o.km))return alert('Пробег меньше значения в журнале')
 if(add)data.index=data.cars.length
 data.cars[data.index]={docs:v.docs||{},name:o.name.trim(),color:o.color,km:+o.km,logs,picture:o.picture}
 tab=0;save()
 })
}
function removeCar(){
 if(data.cars.length===1)return alert('Сначала добавьте другой автомобиль')
 if(confirm('Удалить автомобиль и его историю?')){data.cars.splice(data.index,1);data.index=0;save()}
}
function entry(i=-1,repeat=false,fuel=false){
 const l=car.logs[i]||(fuel?{type:1,name:'Заправка'}:{}),edit=i>=0&&!repeat
 openForm(edit?'Изменить запись':repeat?'Новая замена':'Добавить запись',
 (car.demo?'<p>Это демо. Для своих записей <button type="button" class="link" onclick="vehicle(true)">настройте автомобиль</button></p>':'')+
 '<label>Категория<select name="type" onchange="entryType(this)">'+cats.map((c,j)=>'<option value="'+j+'" '+(l.type===j?'selected':'')+'>'+c+'</option>').join('')+'</select></label>'+
 field('name','Название',l.name,'text','required list="names" placeholder="Например, моторное масло"')+'<datalist id="names">'+[...new Set(['Моторное масло','Масляный фильтр','Салонный фильтр','Воздушный фильтр','Свечи зажигания','Тормозные колодки',...car.logs.map(x=>x.name)])].map(n=>'<option value="'+esc(n)+'">').join('')+'</datalist>'+
 '<div class="pair">'+field('date','Дата',edit?l.date:day(),'date','required max="'+day()+'"')+field('km','Пробег, км',edit?l.km:car.km,'number')+'</div>'+field('cost','Стоимость, ₽',edit?l.cost:'','text','inputmode="decimal" placeholder="0,00"')+
 '<div id="fuelData" '+(l.type===1?'':'hidden')+'><label>Заправлено, л<input name="litres" type="text" inputmode="decimal" value="'+esc(l.litres||'')+'" placeholder="Например, 38,5" '+(l.type===1?'':'disabled')+'></label><label><input type="checkbox" name="full" '+(l.full?'checked':'')+'>До полного бака</label></div>'+
 '<div id="intervals" '+(l.type?'hidden':'')+'><p>Интервал замены (необязательно)</p><div class="pair">'+field('interval','Километры',l.interval||'','number','')+field('months','Месяцы',l.months||'','number','')+'</div></div>'+
 (edit?'<button type="button" class="danger" onclick="deleteLog('+i+')">Удалить запись</button>':''),o=>{
 if(!o.name.trim()||+o.months>1200)return alert('Проверьте название и интервал')
 o.cost=o.cost.trim().replace(',','.')
 if(o.cost&&!/^\d{1,8}(\.\d{1,2})?$/.test(o.cost))return alert('Введите сумму в рублях, например 2500,50')
 for(let k of ['type','km','cost','interval','months'])o[k]=Number(o[k])
 if(o.type===1){
   const value=(o.litres||'').trim().replace(',','.')
   if(value&&(!/^\d{1,5}(\.\d{1,3})?$/.test(value)||Number(value)<=0))return alert('Укажите объём в литрах, например 38,5')
   o.litres=Number(value)
   o.full=o.full==='on'
   o.interval=o.months=0
 }else{delete o.full;delete o.litres}
 o.name=o.name.trim()
 if(car.demo&&!confirm("Эта запись останется в демо и удалится при переходе на свои данные. Продолжить?"))return
 if(edit)car.logs.splice(i,1)
 car.logs.unshift(o);car.km=Math.max(car.km,o.km);save()
 })
}
function deleteLog(i){if(confirm('Удалить запись? Пробег автомобиля не изменится.')){car.logs.splice(i,1);save()}}
function garage(){
 openForm('Мой гараж',data.cars.map((v,i)=>'<button type="button" class="secondary" onclick="data.index='+i+';tab=0;save()">'+esc(v.name)+' · '+num(v.km)+' км '+(data.index===i?'✓':'')+'</button>').join('')+
 '<button type="button" class="primary" onclick="vehicle(false,true)">+ Добавить автомобиль</button><button type="button" class="secondary" onclick="vehicle('+!!car.demo+')">'+(car.demo?'Начать со своими данными':'Изменить автомобиль')+'</button><button type="button" class="secondary" onclick="checkUpdate(this)">Проверить обновления · v11</button><p>Данные хранятся только на этом устройстве. Сохраняйте копию перед переустановкой.</p><button type="button" class="secondary" onclick="backup()">Скачать копию без документов</button><button type="button" class="secondary" onclick="backup(true)">Копия с документами</button><label class="file">Восстановить из файла<input type="file" accept=".json" style="display:none" onchange="restore(this.files[0])"></label>')
}
function backup(full=false){
 if(full&&!confirm('Все документы попадут в открытый JSON-файл. Сохранить его?'))return
 const content=full?data:{...data,cars:data.cars.map(({docs,...other})=>other)}
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(content)],{type:'application/json'}));a.download='bort-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function restore(file){
 if(!file)return
 try{
 const d=JSON.parse(await file.text()),valid=n=>Number.isSafeInteger(n)&&n>=0
 if(!valid(d.index)||!Array.isArray(d.cars)||!d.cars[d.index]||!d.cars.every(c=>typeof c.name==='string'&&typeof c.color==='string'&&valid(c.km)&&Array.isArray(c.logs)&&c.logs.every(l=>(l.litres===undefined||Number.isFinite(l.litres)&&l.litres>=0&&l.litres<100000)&&(l.full===undefined||typeof l.full==='boolean')&&typeof l.name==='string'&&[0,1,2].includes(l.type)&&Number.isFinite(l.cost)&&l.cost>=0&&l.cost<100000000&&[l.interval,l.months,l.km].every(valid)&&l.months<=1200&&l.km<=c.km&&typeof l.date==='string'&&/^\d{4}-\d\d-\d\d$/.test(l.date)&&Number.isFinite(Date.parse(l.date)))))throw Error()
 for(const c of d.cars){
   if(c.docs!==undefined&&(!c.docs||typeof c.docs!=='object'||Array.isArray(c.docs)||Object.entries(c.docs).some(([k,v])=>!Object.hasOwn(documentLabels,k)||typeof v!=='string'||v.length>45)))throw Error()
 }
 if(confirm('Заменить гараж и документы данными из файла? Реквизиты, которых нет в копии, будут удалены.')){data=d;tab=0;save()}
 }catch{alert('Не удалось прочитать копию')}
}
render()
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()})

let registration, updatePending=false
function refreshVersion(){
 if(modal.open){updatePending=true;return}
 location.reload()
}
modal.addEventListener('close',()=>{if(updatePending)refreshVersion()})
async function checkUpdate(button){
 button.disabled=true
 button.textContent='Проверяю…'
 try{
   if(!registration)throw Error()
   await registration.update()
   if(registration.installing||registration.waiting){
     button.textContent='Загружаю обновление…'
     const worker=registration.installing||registration.waiting
     worker.addEventListener('statechange',()=>{
       if(worker.state==='activated')location.reload()
       if(worker.state==='redundant'){button.disabled=false;button.textContent='Повторить обновление'}
     })
   }else{
     button.disabled=false
     button.textContent='Обновлений нет · v11'
   }
 }catch{
   button.disabled=false
   button.textContent='Не удалось проверить · повторить'
 }
}
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 const sw=navigator.serviceWorker
 let previous=sw.controller
 sw.addEventListener('controllerchange',()=>{
   if(previous)refreshVersion()
   previous=sw.controller
 })
 sw.register('./sw.js',{updateViaCache:'none'}).then(reg=>{registration=reg}).catch(()=>{})
 function checkOnReturn(){
   if(!document.hidden&&registration)registration.update().catch(()=>{})
 }
 document.addEventListener('visibilitychange',checkOnReturn)
 window.addEventListener('online',checkOnReturn)
}
