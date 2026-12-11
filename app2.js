const $=id=>document.getElementById(id),on=(id,f)=>$(id).onclick=f,txt=(id,t)=>$(id).textContent=t,hide=(id,b)=>$(id).hidden=b,warn=(t='')=>txt('msg',t)
let screenId,mode,point,active,prior,ids,previous,voice,trial,targets,batch,epoch=0,timer,auth
const pad=$('pad'),line=$('line'),authKey='fm:guard',uid=()=>crypto.randomUUID()
for(const f of ['ath','sessionCode'])Object.assign($(f),{pattern:'[A-Za-z0-9_]{1,24}',maxLength:24,autocomplete:'off'})
function page(p){
 epoch++;screenId=p;clearTimeout(timer);warn();$('pw').value=$('repeat').value='';$('unlock').disabled=false
 for(const i of ['gate','panel','scale','done'])hide(i,i!==p)
 hide('tabs',!(p==='gate'||p==='scale'&&mode==='practice'))
 $('practice').className=p==='gate'?'':'on';$('admin').className=p==='gate'?'on':''
 if(p!=='panel'){auth=null;txt('list','');$('filter').replaceChildren();$('records').open=false}
 window.scrollTo(0,0)
}
function guard(f){try{f()}catch{warn('Não foi possível acessar os registros. Confira o armazenamento do navegador. Nenhuma confirmação foi emitida.')}}
function gate(){page('gate');guard(()=>{
 let exists=!!localStorage.getItem(authKey)
 hide('repeatLabel',exists);txt('gateTitle',exists?'Desbloquear painel':'Criar senha local')
 txt('notice',exists?'Digite a senha deste navegador.':'Use pelo menos 8 caracteres e guarde a senha. Não há recuperação. A senha bloqueia o painel, mas os dados locais não são criptografados.')
})}
function idle(){if(screenId==='panel'){clearTimeout(timer);timer=setTimeout(gate,120000)}}
for(let e of ['pointerdown','keydown','input'])document.addEventListener(e,idle)
window.onstorage=e=>{if(!e.key||e.key===authKey)gate();else if(screenId==='panel')guard(refresh)}
$('gate').onsubmit=async e=>{
 e.preventDefault();const ticket=epoch;let pw=$('pw').value
 try{
 let old=localStorage.getItem(authKey)
 if(!old&&pw!==$('repeat').value)return warn('As senhas não coincidem.')
 if(pw.trim().length<8)return warn('Use pelo menos 8 caracteres.')
 $('unlock').disabled=true
 let salt=old?old.split(':')[0]:uid(),enc=new TextEncoder(),k=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits'])
 let bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:210000,hash:'SHA-256'},k,256)
 let hash=salt+':'+Array.from(new Uint8Array(bits)).join('.')
 if(ticket!==epoch||document.hidden)return
 if(old!==localStorage.getItem(authKey))return gate()
 if(old&&hash!==old)return warn('Senha incorreta.')
 if(!old)localStorage.setItem(authKey,hash)
 auth=hash;page('panel');idle();hide('next',!previous);hide('prep',!!previous)
 if(previous)txt('last','Última coleta · '+previous.join(' · '))
 guard(refresh)
 }catch{warn('Não foi possível abrir o painel neste navegador.')}finally{$('unlock').disabled=false}
}
function allowed(){if(screenId==='panel'&&auth&&auth===localStorage.getItem(authKey))return true;gate();return false}
function rows(){
 return Object.keys(localStorage).filter(k=>/^(eva1|eva2|gest2):/.test(k)).map(k=>{
 let a=JSON.parse(localStorage[k])
 if(k.startsWith('eva1:')){let idKey='legacyID:'+k;if(!localStorage[idKey])localStorage.setItem(idKey,uid());a.push(localStorage[idKey],'desconhecido')}
 return {k,a,g:k.startsWith('gest2:')}
 }).sort((x,y)=>x.a[3].localeCompare(y.a[3]))
}
const norm=m=>m==='POST'?'POS':m
function duplicate(){return rows().some(({a,g})=>!g&&a[0]===ids[0]&&a[1]===ids[1]&&norm(a[2])===ids[2])}
function refresh(){
 let s=$('filter'),old=s.value||$('sessionCode').value.toUpperCase(),sessions=[...new Set(rows().map(r=>r.a[1]))].reverse()
 s.replaceChildren(...sessions.map(x=>new Option(x,x)));if(sessions.includes(old))s.value=old;statusList()
}
function selected(){return rows().filter(r=>r.a[1]===$('filter').value)}
function statusList(){
 let data=selected(),map=new Map(),g=0
 for(let r of data){if(r.g){g++;continue}let [a,s,m]=r.a;if(!map.has(a))map.set(a,[]);map.get(a).push(norm(m))}
 txt('list',data.length?[data.length-g+' respostas EVA · '+g+' gestos','Atletas com pelo menos uma EVA',...Array.from(map,([a,ms])=>a+' · '+(['PRE','POS'].filter(m=>!ms.includes(m)).map(m=>'falta '+m).join(', ')||'par completo')+(new Set(ms).size<ms.length?' · revisar duplicidade':'')+' ('+ms.join(', ')+')')].join('\n'):'Nenhum registro.')
}
$('filter').onchange=()=>guard(statusList)
function next(same){$('ath').value=same?previous[0]:'';$('moment').value=same?'':previous[2];$('audio').checked=same&&voice;previous=null;hide('next',true);hide('prep',false)}
on('same',()=>next(true));on('newAth',()=>next(false));on('admin',gate);on('lock',gate)
function start(g){guard(()=>{
 if(!allowed()||!$('prep').reportValidity())return
 ids=[$('ath').value.toUpperCase(),$('sessionCode').value.toUpperCase(),$('moment').value]
 if(!g&&!ids[2])return warn('Selecione o momento.')
 if(!g&&duplicate())return warn('Essa resposta já existe. Confira a sessão e o atleta.')
 voice=!g&&$('audio').checked
 if(g){ids[2]='GESTO';batch=uid();trial=0;targets=[0,7,24,53,78,94,100];for(let i=6;i;i--){let j=Math.floor(Math.random()*(i+1));[targets[i],targets[j]]=[targets[j],targets[i]]}}
 openScale(g?'gesture':'live')
})}
$('prep').onsubmit=e=>{e.preventDefault();start(false)};on('gesture',()=>start(true))
on('practice',()=>openScale('practice'));on('demo',()=>openScale('demo'))
function openScale(m){
 mode=m;page('scale');let g=m==='gesture'
 txt('meta',m==='practice'?'Treino sem registro':m==='demo'?'Demonstração sem registro':ids.join(' · ')+(g?' · '+(trial+1)+'/7':''))
 txt('question',g?'Reproduza a posição da marca':'Qual seu nível de cansaço mental neste momento?')
 txt('hint',g?'Marque na linha inferior a mesma posição da linha superior. Cada tentativa é salva separadamente.':'Toque na linha e ajuste a marca com o dedo antes de confirmar.')
 hide('anchors',g);hide('ref',!g);hide('assist',g);hide('cancel',m==='practice');$('assist').open=m==='live'&&voice
 if(g)$('target').style.left=targets[trial]+'%'
 reset()
}
function geom(){return [line.getBoundingClientRect().width,innerWidth>innerHeight?'paisagem':'retrato']}
function draw(){
 hide('pin',!point);$('save').disabled=!point||active!==null
 if(point)$('pin').style.left=point[0]+'%'
 txt('spoken',!point?'Sem resposta':mode==='live'&&voice?Math.round(point[0])+' por cento da linha':point[0]===0?'Início':point[0]===100?'Fim':'Marca ajustada')
}
function reset(){active=null;point=null;draw()}
function mark(n,t){point=[Math.max(0,Math.min(100,n)),...geom(),t];warn();draw()}
function abort(){active=null;point=prior;draw();warn('Gesto cancelado. Confira a marca antes de confirmar.')}
function move(e){
 let r=line.getBoundingClientRect()
 if(Math.abs(e.clientY-r.top-r.height/2)>44)return abort()
 mark(100*(e.clientX-r.left)/r.width,e.pointerType)
}
pad.onpointerdown=e=>{if(!e.isPrimary||e.button!==0||active!==null)return;prior=point;active=e.pointerId;pad.setPointerCapture(active);move(e)}
pad.onpointermove=e=>{if(active===e.pointerId)move(e)}
pad.onpointerup=e=>{if(active===e.pointerId){move(e);active=null;draw()}}
pad.onpointercancel=pad.onlostpointercapture=e=>{if(active===e.pointerId)abort()}
function adjust(k,t){
 if(mode==='gesture'||active!==null)return
 let n={Home:0,End:100,ArrowRight:(point?.[0]??-1)+1,ArrowLeft:(point?.[0]??101)-1}[k]
 if(n!==undefined){mark(n,t);return true}
}
pad.onkeydown=e=>{if(adjust(e.key,'teclado'))e.preventDefault()}
for(let [i,k] of Object.entries({low:'Home',high:'End',less:'ArrowLeft',more:'ArrowRight'}))on(i,()=>adjust(k,'botoes'))
function check(){if(screenId==='scale'&&point&&geom().some((x,i)=>x!==point[i+1])){reset();warn('A tela mudou. Marque novamente.')}}
window.onresize=check
function interrupt(){if(screenId==='panel'||screenId==='gate')gate();else if(screenId==='scale'&&point){reset();warn('Avaliação interrompida. Marque novamente.')}}
document.onvisibilitychange=()=>{if(document.hidden)interrupt()};window.onpagehide=interrupt
on('cancel',()=>{if(confirm('Encerrar sem salvar a marca atual? Registros confirmados serão mantidos.'))gate()})
on('save',()=>{
 check();if(screenId!=='scale'||!point||active!==null)return
 let [n,...info]=point,score=+n.toFixed(2),g=mode==='gesture',saved=g||mode==='live'
 if(saved)try{
 if(!g&&duplicate())return warn('Resposta já registrada. Confira os códigos.')
 let id=uid(),key=g?'gest2:'+id:'eva2:'+ids.join(':'),a=[...ids,new Date().toISOString(),score,...info,'2.0',id,voice?'sim':'nao']
 if(g){let delta=+(score-targets[trial]).toFixed(2);a.push(batch,trial+1,targets[trial],delta,Math.abs(delta))}
 let data=JSON.stringify(a);localStorage.setItem(key,data);if(localStorage.getItem(key)!==data)throw Error()
 if(g&&++trial<targets.length)return openScale(mode)
 if(!g)previous=[...ids];else{$('ath').value='';$('moment').value='';$('audio').checked=false}
 }catch{return warn('Falha ao salvar. A marca foi mantida. Tente novamente.')}
 page('done');txt('titleDone',g?'Teste concluído':saved?'Resposta salva':'Treino concluído')
 txt('result',saved?'Devolva o aparelho ao avaliador.':mode==='demo'?score.toLocaleString('pt-BR')+' pontos de 100. Nenhum registro salvo.':'Nenhum registro salvo.')
 txt('again',mode==='practice'?'Voltar à familiarização':'Desbloquear painel')
})
on('again',()=>mode==='practice'?openScale('practice'):gate())
function exportData(all,g){guard(()=>{
 if(!allowed())return
 let data=(all?rows():selected()).filter(r=>r.g===g)
 if(!data.length)return warn('Não há registros desse tipo.')
 let header='atleta;sessao;momento;data_utc;pontos;largura_css_px;orientacao;entrada;versao;id;retorno_numerico_habilitado'+(g?';serie;tentativa;alvo;erro;erro_absoluto':'')
 let csv='\uFEFF'+header+'\r\n'+data.map(r=>r.a.map(x=>typeof x==='number'?String(x).replace('.',','):x).join(';')).join('\r\n')
 let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));link.download=(g?'Gestos':'EVA')+'-'+(all?'historico':$('filter').value)+'-'+Date.now()+'.csv';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
})}
on('csv',()=>exportData(false,false));on('all',()=>exportData(true,false));on('gc',()=>exportData(false,true))
on('erase',()=>guard(()=>{
 if(!allowed())return
 let data=selected(),s=$('filter').value
 if(data.length&&prompt('Confira os CSVs. Para excluir '+data.length+' registros de EVA e gestos, digite EXCLUIR '+s)==='EXCLUIR '+s&&allowed()){
 for(let r of data){localStorage.removeItem(r.k);localStorage.removeItem('legacyID:'+r.k)}
 if(previous?.[1]===s)next(false);refresh()
 }
}))
openScale('practice')
