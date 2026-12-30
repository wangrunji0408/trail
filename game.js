const $=id=>document.getElementById(id)
const icons={
  help:'M12 2a10 10 0 1 0 .01 0 M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17v.25',
  sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8M19 5q7 7 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
  map:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  steps:'M4 13Q2 3 7 3q4 0 2 10zM5 16h4v2q-4 3-4-2M15 12q-2-10 2-10 5 0 3 10zM15 15h4q0 5-4 2z',
  key:'M14 14a6 6 0 1 0-4-4L3 17v4h4v-3h3zM16 8h.1',
  memory:'M5 3h14v5H5zM5 10h14v5H5zM5 17h14v5H5z',
  undo:'M9 5 3 11l6 6M3 11h11q7 0 7 8',
  reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
  hint:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
  close:'M5 5l14 14M19 5 5 19',
}
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>'}
document.querySelectorAll('i').forEach(i=>i.innerHTML=icon(i.dataset.icon))
$('logo').append(Art.icon('head'))
const dialog=document.querySelector('dialog'),board=$('board')
const two=n=>String(n).padStart(2,'0')
const saveKey='echo-snake-v1'
let data={best:{},level:0,sound:true}
try{Object.assign(data,JSON.parse(localStorage.getItem(saveKey)))}catch{}
function save(){try{localStorage.setItem(saveKey,JSON.stringify(data))}catch{}}
let L,s,index,historyStack=[],animation,toastTimer,winTimer,frame=0,audio
function chime(...tones){
  if(!data.sound || !window.AudioContext)return
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume()
  tones.forEach((freq,i)=>{
    const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.09
    osc.type='triangle';osc.frequency.value=freq
    gain.gain.setValueAtTime(.065,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.2)
    osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+.21)
  })
}
function showSound(){
  $('sound').innerHTML=icon(data.sound?'sound':'mute')
  $('sound').setAttribute('aria-pressed',data.sound)
}
$('sound').onclick=()=>{data.sound=!data.sound;save();showSound();chime(523,659)}
function toast(msg=''){
  $('toast').textContent=msg
  clearTimeout(toastTimer)
  if(msg)toastTimer=setTimeout(()=>toast(),2300)
}
function slots(row,fruit,count){
  row.replaceChildren()
  for(let j=0;j<count;j++){
    if(row.id==='target'&&j && count<5){
      const a=document.createElement('span')
      a.className='arrow';a.textContent='›';row.append(a)
    }
    const slot=document.createElement('div')
    slot.className='slot'
    if(fruit[j]){slot.classList.add('used');slot.append(Art.icon(fruit[j]))}
    row.append(slot)
  }
}
function render(prev){
  const fruit=s.memory.replaceAll('_','')
  slots($('memory'),fruit,L.cap)
  $('target').classList.toggle('matched',Engine.matches(L,s))
  $('flowers').replaceChildren(...L.plates.map(p=>{
    const flower=Art.icon('flower')
    if(s.body.includes(p))flower.className='on'
    return flower
  }))
  $('count').textContent=fruit.length+' / '+L.cap
  $('steps').textContent=historyStack.length
  $('undo').disabled=!historyStack.length
  cancelAnimationFrame(animation)
  const start=performance.now()
  function paint(now){
    const t=prev?Math.min(1,(now-start)/103):1
    Art.draw(board,L,s,prev,1-(1-t)**2,frame)
    animation=t<1?requestAnimationFrame(paint):null
  }
  paint(start)
}
function load(i){
  clearTimeout(winTimer);toast();dialog.close()
  index=data.level=i;save()
  L=Engine.parse(levels[i]);s=L.start;historyStack=[]
  $('chapter').textContent='第'+'一二三四五'[i>>2]+'章 · '+chapters[i>>2]
  $('name').textContent=L.title
  $('progress').textContent=two(i+1)+' / '+levels.length
  $('num').textContent=two(i+1)
  $('task').textContent=L.task
  slots($('target'),L.goal,L.goal.length)
  board.style.width=Math.min(100,100*(L.w*32+20)/((L.h*32+26)*308/250))+'%'
  render()
}
function move(d){
  if(Engine.won(L,s)){
    clearTimeout(winTimer)
    complete()
    return
  }
  const info={},next=Engine.step(L,s,d,info)
  if(!next){
    if(info.reason)toast(info.reason)
    chime(100)
    return
  }
  toast()
  const prev=s
  historyStack.push(s);s=next
  render(prev)
  if(Engine.won(L,s)){
    data.best[index]=Math.min(data.best[index]||Infinity,historyStack.length)
    save();chime(523,659,784,1046)
    winTimer=setTimeout(complete,320)
  }else if(s.cache!==prev.cache){toast('树洞记住了这颗果子');chime(392,523)}
  else if(L.tiles[s.body[0]]==='~')chime(784,523,392)
  else if(s.memory!==prev.memory||s.eaten!==prev.eaten)chime(523,784)
  else if(L.plates.includes(s.body[0]))chime(659)
  else chime(240)
}
function undo(){
  if(!historyStack.length)return
  clearTimeout(winTimer);toast();dialog.close();s=historyStack.pop();render();chime(180)
}
$('undo').onclick=undo
$('reset').onclick=()=>{load(index);chime(330,247)}
$('close').onclick=()=>dialog.close()
function modal(title,body){
  $('content').innerHTML='<h2>'+title+'</h2>'+body
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
function action(label,fn){
  const b=document.createElement('button')
  b.textContent=label;b.className='primary';b.onclick=fn
  $('content').append(b)
}
function unlocked(i){
  if(i<3)return !i||data.best[i-1]
  const base=i-i%4
  if(i%4)return data.best[i-1]
  return i<16?data.best[2]:[6,10,14].every(n=>data.best[n])
}
function map(){
  modal('林间小径','<p>已通过 '+Object.keys(data.best).length+' / 20 关</p>')
  chapters.forEach((ch,j)=>{
    const group=document.createElement('section')
    group.innerHTML='<h3>'+ch+'</h3><div class="stages"></div>'
    for(let i=4*j;i<4*j+4;i++){
      const b=document.createElement('button')
      b.disabled=!unlocked(i)
      b.title=levels[i].title+(data.best[i]?' · 最佳 '+data.best[i]+' 步':'')
      b.textContent=two(i+1)+(data.best[i]?' ✓':'')
      b.className=i===index?'here':data.best[i]?'done':''
      b.onclick=()=>load(i)
      group.lastChild.append(b)
    }
    $('content').append(group)
  })
  $('content').insertAdjacentHTML('beforeend','<p>通过 03 后可以自由选路。通过 07、11 和 15 后，深林就会开放。</p>')
}
$('map').onclick=map
function complete(){
  const all=Object.keys(data.best).length===levels.length
  modal(all?'林间圆满':L.title+' · 通过','<strong>'+historyStack.length+' 步　个人最佳 '+data.best[index]+' 步</strong><p>'+L.note+'</p>')
  let n=levels.findIndex((_,i)=>i>index&&unlocked(i)&&!data.best[i])
  if(n===-1)n=levels.findIndex((_,i)=>unlocked(i)&&!data.best[i])
  action(n===-1?'回到林间小径':'下一关　'+two(n+1)+' · '+levels[n].title,n===-1?map:()=>load(n))
}
$('hint').onclick=()=>{
  modal('一点提示','<p>'+L.hint+'</p>')
  action('看看当前局面的下一步',()=>{
    const result=Engine.solve(L,s)
    $('content').lastChild.remove()
    const hint=result.limit?'这条路太长了，试试撤销几步。':result.path===undefined?'这条路已经走不通了，请撤销或重来。':!result.path?'石门已经打开。':'向'+['上 ↑','右 →','下 ↓','左 ←'][Engine.dirs.indexOf(result.path[0])]+' 走一步。'
    $('content').insertAdjacentHTML('beforeend','<strong>'+hint+'</strong>')
    action('继续',()=>dialog.close())
  })
}
$('help').onclick=()=>{
  modal('林间手册','<h3>吃果子，去石门</h3><p>方向键、WASD 或滑动一步一格。不能掉头或撞到自己，但能走进刚刚腾出的尾格。</p><p>记忆从左往右读，对应蛇尾到蛇头的果子，绿色空节不算。与石门图案完全相同才能进门。记忆满了，再吃就会忘掉最早的一颗。</p>'+
    (L.plates.length?'<h3>粉色花印</h3><p>进门这一步走完，身体仍要压住所有花印。</p>':'')+
    (L.tiles.includes('~')?'<h3>蓝色泉水</h3><p>每次经过都只保留紧跟蛇头的一节。</p>':'')+
    (L.tiles.includes('o')?'<h3>棕色树洞</h3><p>同一关的树洞相通。空洞抄下最新的果子，之后每次经过任一树洞都吃到一颗副本。</p>':''))
  if(data.best[0])action('翻到背面 · 蛇与模型',notebook)
  action('继续',()=>dialog.close())
}
function notebook(){
  const pages=[
    [0,'蛇身 · 上下文','语言模型根据已有的 token 序列生成下一个 token。试想蛇每次行动前只读一遍自己的身体：相同的果子换个顺序，就成了另一段输入。'],
    [2,'尾巴 · 有限窗口','想象你在改代码。读入一份很长的运行日志后，最早的需求可能已经不在眼前。蛇用最简单的办法腾地方：丢掉最旧的一节。'],
    [4,'花印 · 交付条件','测试关心的是交付那一刻的状态。曾经压亮过花印，和进门时花还亮着，是两件事。'],
    [8,'蜕皮 · 压缩','把调试过程写成几行摘要，能腾出空间，也可能漏掉关键细节。泉水把这件事简化到极致：只留最后一节。'],
    [12,'树洞 · 工具调用','编程智能体可以把发现写进文件。之后再读文件，读到的内容会追加到模型的上下文。写在文件里的东西不会随蛇身一起缩短。'],
    [17,'回声 · 智能体循环','遇到报错，查文件，看到定义，改代码，再跑测试。模型选择动作，工具改变环境或返回结果，结果又影响下一次选择。']
  ]
  const notes=pages.filter(([n])=>data.best[n])
  modal('蛇与模型',notes.map(([,title,text])=>'<h3>'+title+'</h3><p>'+text+'</p>').join(''))
  dialog.scrollTop=0
  action('返回手册',()=>$('help').click())
}
document.addEventListener('keydown',e=>{
  const key=e.key.toLowerCase()
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(key==='z'&&Engine.won(L,s)){undo();return}
  if(dialog.open)return
  if(Engine.won(L,s)&&key==='enter'){clearTimeout(winTimer);complete();return}
  const d={arrowup:'U',arrowdown:'D',arrowleft:'L',arrowright:'R',w:'U',a:'L',s:'D',d:'R'}[key]
  if(d){e.preventDefault();move(d)}
  else if(key==='z')undo()
  else if(key==='r')load(index)
  else if(key==='h')$('hint').click()
})
let origin
board.onpointerdown=e=>{
  board.setPointerCapture(e.pointerId)
  origin=[e.clientX,e.clientY]
}
board.onpointermove=e=>{
  if(!origin)return
  const x=e.clientX-origin[0],y=e.clientY-origin[1]
  if(Math.max(Math.abs(x),Math.abs(y))<Math.max(24,board.clientWidth/L.w*.8))return
  move(Math.abs(x)>Math.abs(y)?(x<0?'L':'R'):(y<0?'U':'D'))
  origin=[e.clientX,e.clientY]
}
board.onpointerup=board.onpointercancel=()=>origin=null
for(const [i,d] of [...Engine.dirs].entries()){
  const b=document.createElement('button')
  b.textContent='↑→↓←'[i];b.onclick=()=>move(d)
  $('pad').append(b)
}
window.onresize=()=>forest($('forest'))
window.onresize()
showSound()
load(data.level)
setInterval(()=>{
  if(document.hidden||animation||dialog.open)return
  frame=1-frame;Art.draw(board,L,s,null,1,frame)
},600)
