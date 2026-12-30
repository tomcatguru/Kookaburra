(()=>{
const root=document.getElementById("km-review"), app=root.querySelector("#km-app"), modal=document.getElementById("meeting-preview")
const s={
 lang:0, quote:0,
 get saved(){return followUp.classList.contains('resolved')},
 get task1(){return taskInputs[0].checked},
 get task2(){return taskInputs[1].checked}
}
// Localized sample audio: the first digit selects ko/en/ja, the second selects the line.
const source=i=>'./voices/v'+s.lang+i+'.aac'
const t=(...items)=>items[s.lang]
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+({
 play:'<path fill="currentColor" stroke="none" d="M6 3 21 12 6 21Z"/>',
 next:'<path d="m9 5 7 7-7 7"/>',
 pause:'<path stroke-width="4" d="M8 6v12m8-12v12"/>',
 stop:'<rect fill="currentColor" x="6" y="6" width="12" height="12" rx="2"/>',
 cam:'<path d="M2 7h5l2-3h6l2 3h5v13H2Z"/><circle cx="12" cy="13" r="4"/>',
})[name]+'</svg>'
const button=(k,txt,c='',active=null,label='')=>'<button type="button" class="cursor-interaction '+c+'" data-k="'+k+'"'+(active==null?'':' aria-pressed="'+active+'"')+(label?' aria-label="'+label+'"':'')+'>'+txt+'</button>'
const wave=(n=64)=>'<div class="wave" aria-hidden="true">'+Array.from({length:n},(_,i)=>'<i style="height:'+(9+83*Math.abs(Math.sin(i*2.13)*Math.sin(i*.17)*Math.cos(i*.07)))+'%;background:hsl('+(215+i/n*115)+' 88% 73%)"></i>').join('')+'</div>'
const people=()=>t(['민지','현우','수아','민지'],['Minji','Hyunwoo','Sua','Minji'],['ミンジ','ヒョヌ','スア','ミンジ'])
const quotes=()=>t(['신제품 공개는 다음 주 금요일로 확정할게요.','수요일까지 소개 영상을 완성할게요.','목요일 오전에 뉴스레터를 예약해 둘게요.','공개 당일에 라이브 방송도 할까요?'],['We’ll unveil the new product next Friday.','I’ll finish the intro video by Wednesday.','I’ll schedule the newsletter on Thursday morning.','Should we livestream the launch, too?'],['新製品の発表は来週の金曜日に決めましょう。','水曜日までに紹介動画を仕上げます。','木曜の午前中にメルマガの配信を予約します。','発表当日にライブ配信もしましょうか？'])
const stamp=['00:04','00:12','00:19','00:26']
const msg=()=>t('신제품 출시 회의','Product launch meeting','新製品の発表会議')
const answer=()=>t('네, 공개일 오후 2시에 진행하기로 했어요.','Yes, we agreed on 2 p.m. on launch day.','はい、発表当日の午後2時に決まりました。')
const decision=()=>t('공개일 오후 2시 라이브 방송','Livestream at 2 p.m. on launch day','発表当日の午後2時にライブ配信')
const slide=()=>'<div class="slide"><b>'+t('신제품 공개<br>다음 주 금요일','Product launch<br>Next Friday','新製品発表<br>来週の金曜日')+'</b></div>'

// Full meeting playback uses timed captions when audio is unavailable.
const voice=new Audio()
let mode='idle',sequence=false,which=0,serial=0,captionOnly=false,remaining=0,start=0,timer,frame
const playing=()=>mode==='active'
const clock=()=>captionOnly?1-Math.max(0,remaining-(playing()?performance.now()-start:0))/3600:(voice.currentTime/(voice.duration||1))
function paint(){
 const bars=app.querySelectorAll('.listen .wave i')
 const fraction=mode==='idle'?0:mode==='done'?1:(which+Math.min(1,clock()))/5
 bars.forEach((b,i)=>b.classList.toggle('lit',i<bars.length*fraction))
 if(playing())frame=requestAnimationFrame(paint)
}
function silence(){
 serial++
 clearTimeout(timer)
 cancelAnimationFrame(frame)
 voice.onended=voice.onerror=null
 voice.pause()
 mode='idle'
 captionOnly=false
 sequence=false
}
function startVoice(i,all=false,resume=false){
 if(!resume){
  silence()
  which=i
  sequence=all
  s.quote=Math.min(i,3)
  voice.src=source(i)
 }
 const token=++serial
 mode='active'
 function finish(){
  if(token!==serial||!playing())return
  if(sequence&&which<4){startVoice(which+1,true);return}
  const finished=sequence
  silence()
  if(finished)mode='done'
  render()
 }
 function fallback(){
  if(token!==serial||!playing()||captionOnly)return
  captionOnly=true
  remaining=3600
  start=performance.now()
  timer=setTimeout(finish,remaining)
  render()
 }
 if(captionOnly){
  start=performance.now()
  timer=setTimeout(finish,remaining)
 }else{
  voice.onended=finish
  voice.onerror=fallback
  voice.play().catch(fallback)
 }
 render()
 paint()
}
function toggleAudio(){
 if(playing()){
  serial++
  mode='hold'
  if(captionOnly)remaining=Math.max(0,remaining-performance.now()+start)
  voice.pause()
  clearTimeout(timer)
  cancelAnimationFrame(frame)
  render()
  paint()
 }else if(mode==='hold')startVoice(which,sequence,true)
 else startVoice(0,true)
}
function transport(){
 const label=playing()?t('일시정지','Pause','一時停止'):mode==='hold'?t('계속 듣기','Resume','再開'):mode==='done'?t('다시 재생','Replay','もう一度再生'):t('회의 재생','Play meeting','会議を再生')
 const pos=mode==='idle'?0:which+1
 return '<div class="listen">'+button('listen',icon(playing()?'pause':'play')+label,'primary')+wave(app.clientWidth<540?35:82)+'<span class="count">'+pos+' / 5</span>'+button('rewind',icon('stop'),'link',null,t('재생 중지','Stop playback','再生を停止'))+'</div>'
}
function demo(){
 const idx=s.quote
 const linked=s.saved
 const labels=t(['결정 사항','할 일','할 일','미결 안건'],['Decision','Task','Task','Open question'],['決定','タスク','タスク','未決の議題'])
 const lines=quotes().map((text,i)=>button('hear'+i,'<span class="who">'+people()[i]+'<small>'+stamp[i]+'</small></span><span>'+text+'</span><span class="voice">'+icon(playing()&&which===i?'pause':'play')+'</span>','',i===idx)).join('')
 const tasks=[1,2].map(i=>'<label><input class="cursor-interaction" type="checkbox" data-task="task'+i+'" '+(s['task'+i]?'checked':'')+'>'+people()[i]+' · '+t(['소개 영상 완성','뉴스레터 예약'],['Finish intro video','Schedule newsletter'],['動画を仕上げる','配信を予約'])[i-1]+'</label>').join('')
 const openNext=button('line3',t('다음 회의 보기','Next meeting','次の会議を見る')+icon('next'),'link')
 const detail=idx===3?'<span class="'+(linked?'ok':'tag')+'">'+(linked?t('✓ 결정 저장됨','✓ Decision saved','✓ 決定を保存しました'):labels[3])+'</span><h3>'+ (linked?decision():quotes()[3])+'</h3><div class="path"><small class="mut">'+t('다음 회의','Next meeting','次の会議')+' · '+people()[1]+'</small>'+button('hear4',icon(playing()&&which===4?'pause':'play')+answer(),'reply')+'</div>'+button(linked?'line1':'save',linked?t('할 일 확인','Review tasks','タスクを確認'):t('결정 저장','Save decision','決定を保存'),'primary'):
 idx===0?'<span class="tag row">'+icon('cam')+t('화면 캡처','Screenshot','画面キャプチャ')+' · 00:04</span>'+slide()+button('line1',t('담당자별 할 일','Tasks by owner','担当者別タスク')+icon('next'),'link'):
 '<span class="tag">'+labels[1]+'　'+(Number(s.task1)+Number(s.task2))+' / 2</span><h3>'+t('출시 준비','Launch prep','発表の準備')+'</h3>'+tasks+openNext
 const hint=captionOnly?t('자막으로 재생 중','Playing captions','字幕で再生中'):t('발언을 누르면 예시 음성과 관련 기록을 확인할 수 있어요.','Select a line to hear it and see the related notes.','発言を選ぶと、音声と関連する記録を確認できます。')
 return '<div class="scene-stage scene-story"><span class="tag">'+msg()+'　/　'+t('예시','Sample','サンプル')+'</span><h2>'+t('라이브 방송, <span class="glow">하기로 했나요?</span>','Did we agree to <span class="glow">go live?</span>','ライブ配信は<span class="glow">決まりましたか？</span>')+'</h2>'+transport()+'<div class="example"><div class="lines">'+lines+'</div><div class="scene-panel" aria-live="polite">'+detail+'</div></div><div class="footnote"><span>'+hint+'</span>'+button('reset',t('처음부터','Start over','最初から'),'link')+'</div></div>'
}
function render(){
 const key=document.activeElement?.dataset?.k, task=document.activeElement?.dataset?.task
 app.lang=document.documentElement.lang
 app.innerHTML=demo()
 if(mode==='done')paint()
 if((key||task) && !modalFinish.contains(document.activeElement))(app.querySelector(task?'[data-task='+task+']':'[data-k='+key+']')||app.querySelector('.primary'))?.focus({preventScroll:true})
}
root.addEventListener('click',e=>{
 const k=e.target.closest('button')?.dataset.k
 if(!k)return
 const i=Number(k.slice(-1))
 if(k==='listen'){toggleAudio();return}
 if(k.startsWith('hear')){
  if((mode==='active'||mode==='hold')&&which===i)toggleAudio()
  else startVoice(i)
  return
 }
 silence()
 if(k==='save')setDecision(true)
 if(k==='reset'){resetMeeting();s.quote=0}
 if(k.startsWith('line'))s.quote=i
 render()
})
root.addEventListener('change',e=>{
 if(!e.target.dataset.task)return
 setTask(Number(e.target.dataset.task.slice(-1))-1,e.target.checked)
 render()
})

// The inline player previews only the question and the answer.
const snippet=document.getElementById('snippet'), spectrum=document.getElementById('moment-signal')
const player=new Audio()
let ticker,token=0,captionTimer
const bars=Array.from({length:68},(_,i)=>{
 const bar=document.createElement('i')
 bar.style.height=(10+84*Math.abs(Math.sin(i*2.13)*Math.sin(i*.17)*Math.cos(i*.07)))+'%'
 bar.style.background='hsl('+(214+i*1.64)+' 90% 73%)'
 return spectrum.appendChild(bar)
})
function sayLine(i){
 const caption=i===3?quotes()[3]:answer()
 document.getElementById('moment-source').textContent=i===3?msg()+'   ·   00:26':translate('momentLater')
 document.getElementById('moment-quote').textContent=s.lang===2?'「'+caption+'」':'“'+caption+'”'
}
function endClip(reset=true){
 token++
 player.onended=player.onerror=null
 player.pause()
 cancelAnimationFrame(ticker)
 clearTimeout(captionTimer)
 snippet.classList.remove('on')
 snippet.setAttribute('aria-label',translate('momentListen'))
 if(reset)sayLine(3)
}
function playPart(i){
 const id=++token
 snippet.classList.add('on')
 snippet.setAttribute('aria-label',translate('stop'))
 sayLine(i)
 player.src=source(i)
 let silent=false
 const advance=()=>{
  if(token!==id)return
  cancelAnimationFrame(ticker)
  if(i===3)playPart(4)
  else endClip(false)
 }
 const fallback=()=>{
  if(token!==id||silent)return
  silent=true
  cancelAnimationFrame(ticker)
  captionTimer=setTimeout(advance,3300)
 }
 function draw(){
  if(token!==id)return
  const progress=(i-3+(player.currentTime/(player.duration||1)))/2
  bars.forEach((b,n)=>b.classList.toggle('lit',n<bars.length*progress))
  ticker=requestAnimationFrame(draw)
 }
 player.onended=advance
 player.onerror=fallback
 player.play().catch(fallback)
 draw()
}
snippet.onclick=()=>{if(snippet.classList.contains('on'))endClip();else playPart(3)}

// Start with the two relevant quotes. Full playback is always user initiated.
const shortView=modal.querySelector('.question')
const clip=new Audio()
let selectedClip
function clearQuote(){
 clip.pause()
 if(selectedClip)selectedClip.lastElementChild.textContent=translate('listenQuote')
 selectedClip=null
}
clip.onended=clearQuote
for(const button of modal.querySelectorAll('[data-clip]')){
 button.onclick=async()=>{
  const again=selectedClip===button
  clearQuote()
  if(again)return
  selectedClip=button
  button.lastElementChild.textContent=translate('stopQuote')
  clip.src=source(Number(button.dataset.clip))
  try{await clip.play()}catch(error){
   if(selectedClip===button&&error.name!=='AbortError'){
    clearQuote()
    document.getElementById('sample-notice').textContent=translate('readQuote')
   }
  }
 }
}
function showExample(full){
 endClip()
 silence()
 clearQuote()
 s.quote=3
 shortView.hidden=full
 root.hidden=!full
 modal.classList.toggle('full',full)
 const wasOpen=modal.open
 if(!wasOpen)modal.showModal()
 if(full)render()
 else app.replaceChildren()
 if(wasOpen)document.getElementById(full?'back-question':'show-full').focus({preventScroll:true})
 modal.scrollTop=0
}
for(const id of ['start-sample','try-again'])document.getElementById(id).onclick=()=>showExample(false)
modalFinish.querySelector('.restart').onclick=()=>{
 resetMeeting()
 showExample(false)
 document.getElementById('quick-resolve').focus()
}
document.getElementById('expand-sample').onclick=()=>showExample(true)
document.getElementById('show-full').onclick=()=>showExample(true)
document.getElementById('back-question').onclick=()=>showExample(false)
modal.onclose=()=>{silence();clearQuote();app.replaceChildren()}
modal.addEventListener('click',e=>{
 if(e.target!==modal)return
 const b=modal.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()
})
function changeLang(){
 s.lang=['ko','en','ja'].indexOf(document.documentElement.lang)
 silence();endClip()
 clearQuote();if(modal.open&&!root.hidden)render()
}
document.addEventListener('localechange',changeLang)
window.addEventListener('pagehide',()=>{silence();endClip();clearQuote()})
new IntersectionObserver(([entry])=>{if(!entry.isIntersecting&&snippet.classList.contains('on'))endClip()}).observe(snippet)
changeLang()
})()
