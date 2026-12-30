const Art = (() => {
  const sprites = {
    r: [
      '        kk gg  ',
      '        kgGGg  ',
      '       kgGGg   ',
      '  kkkkkkkkkkk  ',
      ' krrrRRRrrrrrk ',
      'krwwrrrrrrrrrRk',
      'krwrrrrrrrrrrRk',
      'krrrrrrrrrrrrRk',
      'krrrrrrrrrrrRRk',
      ' krrrrrrrrrRRk ',
      ' kRrrrrrrrRRRk ',
      '  kRRRRRRRRRk  ',
      '   kkkk kkkk   '],
    b: [
      '     k  k   k  ',
      '     kbkbkkbk  ',
      '  kkkBBbbBBkk  ',
      ' kbbbbbBBbbBBk ',
      'kbcwwbbbbbBBBbk',
      'kbwwbbbbbbbbBBk',
      'kbbbbbbbbbbbBBk',
      'kbbbbbbbbbbBBBk',
      ' kbbbbbbbbBBBBk',
      ' kBbbbbbBBBBBk ',
      '  kBBBBBBBBBk  ',
      '   kkkkkkkkk   '],
    y: [
      '   gg kkk    ',
      '   gGGgk     ',
      '     kyyk    ',
      '    kyyyyk   ',
      '    kyyyyk   ',
      '   kyyyyyYk  ',
      '  kywwyyyyYk ',
      ' kyywyyyyyyYk',
      ' kyyyyyyyyyYk',
      ' kyyyyyyyyYYk',
      ' kYyyyyyyYYYk',
      '  kYYYYYYYYk ',
      '   kkkkkkkk  '],
    head: [
      '    kkkkkkkkk   ',
      '  kkaaaaaaaaak  ',
      ' kawwwaaaaaaaak ',
      ' kaaagggggggggk ',
      'kagggggggkkkkggk',
      'kaggggggkwwwkkgk',
      'kgggggggkwkkkKgk',
      'kgggggggwkkkkwgk',
      'kggggggggwwwggkk',
      'kggggppggggggggk',
      'kGggggggggggggkk',
      ' kGgggggggkkkkk ',
      ' kGGqwwwwwwwwk  ',
      '  kkqqqqqqqqk   ',
      '    kkkkkkkk    '],
    flower:[
      '      kk      ',
      '     kwwk     ',
      '  kkkwppwkkk  ',
      ' kwppwppwppwk ',
      ' kwppppppppwk ',
      '  kwpyyyypwk  ',
      '  kwpyyyypwk  ',
      ' kwppppppppwk ',
      ' kwppwppwppwk ',
      '  kkkwppwkkk  ',
      '     kwwk     ',
      '      kk      ']
  }
  const pal={k:'#142734',K:'#15263a',r:'#ff5050',R:'#bd2546',y:'#ffdc40',Y:'#ee9031',
    g:'#73db44',G:'#36a551',a:'#b3f65a',q:'#ffdf80',w:'#fffbe0',b:'#598afa',B:'#3948b5',c:'#a0eafa',p:'#fc8f9d'}
  const cache={}
  function sprite(c,t,x,y,s=1){
    if(!cache[t]){
      const image=cache[t]=document.createElement('canvas')
      image.width=image.height=18
      raster(image.getContext('2d'),t,9,9)
    }
    const size=Math.round(18*s)
    c.imageSmoothingEnabled=false
    c.drawImage(cache[t],x-(size>>1),y-(size>>1),size,size)
  }
  function raster(c,t,x,y){
    const rows=sprites[t]
    c.save(); c.translate(x,y)
    rows.forEach((r,j)=>[...r].forEach((v,i)=>{
      if(pal[v]){ c.fillStyle=pal[v];c.fillRect(i-(rows[0].length>>1),j-(rows.length>>1),1,1) }
    }))
    c.restore()
  }
  function icon(t){
    const node=document.createElement('canvas')
    node.width=node.height=18
    sprite(node.getContext('2d'),t,9,9)
    node.className='fruit';node.title=({r:'苹果',b:'蓝莓',y:'梨',flower:'花印',head:'蛇头'})[t]
    node.setAttribute('aria-label',node.title)
    return node
  }
  const tile=32, pad=10, ink='#142b31'
  let c,seed
  const rnd=v=>Math.floor((seed=seed*16807%2147483647)/2147483647*v)
  function box(x,y,w,h,col){
    c.fillStyle=col;c.fillRect(x,y,w,h)
  }
  function oval(x,y,w,h,col){
    for(let j=-h;j<=h;j++){
      const a=Math.round(w*Math.sqrt(1-(j/(h+.3))**2))
      box(x-a,y+j,2*a+1,1,col)
    }
  }
  function bevel(x,y,w,h,n,col){
    box(x+n,y,w-2*n,h,col);box(x,y+n,w,h-2*n,col)
    if(n>1)box(x+1,y+1,w-2,h-2,col)
  }
  function ring(x,y,r,col){
    for(let a=0;a<6.3;a+=.035)box(x+Math.round(r*Math.cos(a)),y+Math.round(r*Math.sin(a)),1,1,col)
  }
  function glint(x,y,col){
    box(x-1,y,3,1,col);box(x,y-2,1,5,col);box(x,y,1,1,'#fffedf')
  }
  function grass(x,y,bright){
    const a=bright?'#8eba66':'#7eae60'
    box(x,y,32,32,'#56824e')
    bevel(x,y,31,31,1,bright?'#a3cb73':'#92bf6d')
    bevel(x+1,y+1,30,30,1,a)
    for(let i=0;i<14;i++){
      const u=x+2+rnd(26),v=y+3+rnd(25)
      box(u,v,1+rnd(3),1,rnd(2)?'#4276472c':'#e4f89142')
      if(i===0)tuft(u,v,'#588f49','#b4d876')
    }
  }
  function tuft(x,y,d,l){
    box(x,y-1,4,2,d);box(x-1,y-2,2,1,d);box(x+3,y-3,1,2,d)
    box(x+1,y-3,1,3,l);box(x+4,y-4,1,1,l)
  }
  function rock(x,y){
    bevel(x+1,y+4,31,28,3,'#27463866')
    bevel(x+1,y+1,30,30,3,ink)
    bevel(x+3,y+1,26,28,2,'#344e55')
    bevel(x+3,y+1,24,26,2,'#53686a')
    bevel(x+2,y-1,28,23,3,ink)
    bevel(x+3,y,26,20,3,'#87a296')
    bevel(x+5,y+2,24,18,3,'#698782')
    for(let i=0;i<6;i++){
      const a=x+5+rnd(19),b=y+4+rnd(12)
      box(a,b,1+rnd(4),1,i%2?'#536e6d':'#81938a')
    }
    box(x+8,y+22,2,6,'#405a5b')
    box(x+21,y+23,3,2,'#617976')
    for(let i=0;i<19;i++){
      const a=x+3+rnd(25),b=y+rnd(6)-1
      box(a-2,b,4,2+rnd(4),'#40653c')
      box(a-2,b-1,4,3,'#659338')
      box(a-2,b-1,3,1,'#a0bd4f')
    }
    tuft(x+6,y+2,'#396e38','#93be40')
    tuft(x+25,y+29,'#37653c','#abc957')
  }
  function gate(open,frame){
    oval(16,28,15,3,'#19392e80')
    bevel(2,25,29,5,1,ink);box(4,26,25,2,'#a29965')
    oval(16,12,13,14,ink)
    oval(16,12,11,12,'#a6a37a')
    oval(16,13,9,10,'#574b39')
    box(6,13,21,13,'#443d32')
    for(let i=0;i<3;i++)for(let x of [2,25]){
      box(x,10+i*5,6,6,ink)
      box(x+1,11+i*5,4,4,'#908a67')
      box(x+1,11+i*5,3,2,'#c0b17b')
    }
    const gold=open?'#ffffa2':'#ffcd4a'
    ring(16,14,10,'#ad6619')
    ring(16,14,9,gold)
    oval(16,14,8,8,open?'#ffce39':'#402e30')
    ring(16,14,7,open?'#fff58d':'#995524')
    if(open){
      oval(16,14,5,6,'#ffffc2')
      glint(5,5+frame,gold);glint(27,7-frame,gold)
    } else {
      bevel(13,10,7,7,2,gold);box(15,14,3,5,gold);box(14,18,5,1,gold)
    }
    bevel(12,-3,9,7,2,ink);bevel(13,-2,7,5,2,'#c8892c')
    glint(16,0,gold);box(9,25,15,1,gold)
  }
  function prop(t,s,pressed,open,frame){
    if(t==='#')rock(0,0)
    if(t==='E')gate(open,frame)
    if('rby'.includes(t)){
      oval(16,24,9,2,'#274c3e77')
      sprite(c,t,16,14-frame,1.5)
      glint(26,6+frame,'#fff591')
    }
    if(t==='*'){
      oval(16,16,14,14,ink);oval(16,16,13,13,pressed?'#ffdc83':'#82607b')
      ring(16,16,11,'#ffc4cc');sprite(c,'flower',16,16,1.4)
    }
    if(t==='~'){
      oval(16,17,15,12,ink)
      oval(16,17,14,11,'#237e9b');oval(16,18,13,9,'#4ad6cf')
      for(let i=0;i<3;i++){
        const x=10+(i+frame)%2*3
        box(x,12+i*5,9,2,'#d1fff2');box(x-3,13+i*5,4,1,'#daffff')
      }
      glint(8,9+frame,'#b7ffff')
    }
    if(t==='o'){
      bevel(2,9,28,20,4,ink);bevel(4,10,24,17,3,'#995133')
      for(let i=0;i<4;i++)box(6+i*6,18,3,8,'#703832')
      oval(16,13,14,11,ink);oval(16,13,13,10,'#ffbd67');oval(16,13,11,8,'#915237')
      oval(16,13,9,7,'#412c30')
      if(s.cache)sprite(c,s.cache,16,13)
      else {box(12,13,9,1,'#ffc272');box(16,9,1,9,'#ffc272')}
    }
  }
  function snake(points,memory){
    for(let layer=0;layer<3;layer++){
      const width=[22,18,15][layer],col=[ink,'#359755','#83df49'][layer]
      for(let i=points.length-1;i>=0;i--){
        const [a,b]=points[i],x=a-11+2*layer,y=b-10+layer
        if(i){
          const [u,v]=points[i-1]
          box(x+Math.min(0,u-a)+3,y+Math.min(0,v-b)+3,Math.abs(u-a)+width-6,Math.abs(v-b)+width-6,col)
        }
        bevel(x,y,width,width,4,col)
        if(layer===2 && i){
          if(memory.at(-i)==='_'){
            box(x+3,y+2,7,2,'#c5f96a')
            box(x+4,y+6,4,3,'#6ac442')
          }else sprite(c,memory.at(-i),a,b,.96)
        }
      }
    }
    const [[x,y],[u,v]]=points
    c.save();c.translate(x,y)
    if(Math.abs(u-x)>=Math.abs(v-y)){
      if(x<u)c.scale(-1,1)
    }else c.rotate(y<v?-Math.PI/2:Math.PI/2)
    box(12,3,6,2,'#cc3450');box(17,2,2,1,'#cc3450');box(17,5,2,1,'#cc3450')
    sprite(c,'head',0,-1,1.88)
    c.restore()
  }
  function draw(canvas,L,s,prev,t,frame){
    c=canvas.getContext('2d')
    const w=L.w*tile,h=L.h*tile
    if(canvas.width!==w+2*pad || canvas.height!==h+2*pad+6){
      canvas.width=w+2*pad;canvas.height=h+2*pad+6
    }
    c.clearRect(0,0,canvas.width,canvas.height)
    const center=p=>[p%L.w*tile+16,Math.floor(p/L.w)*tile+16]
    c.save();c.translate(pad,pad)
    seed=1548
    bevel(-7,-6,w+14,h+20,4,'#061820')
    bevel(-5,0,w+10,h+11,3,'#35443a')
    for(let i=0;i<w;i+=8)box(i,h,4+rnd(4),7+rnd(4),'#192e2d')
    bevel(-6,-5,w+12,h+11,4,'#345942')
    bevel(-5,-5,w+10,h+8,4,'#78a650')
    bevel(-2,-2,w+4,h+4,2,'#375c41')
    L.tiles.forEach((_,p)=>{
      const [x,y]=center(p)
      grass(x-16,y-16,((x+y)/tile)%2)
    })
    for(let i=0;i<w/3;i++){
      const x=rnd(w),y=rnd(2)?-3:h+4
      box(x,y,3,2,'#528342')
      if(rnd(5)===0)tuft(x,y+1,'#306839','#a8db58')
      if(y>0 && rnd(4)===0)box(x,y,2,2+rnd(5),'#4a7b36')
    }
    for(let i=0;i<h/3;i++){
      const x=rnd(2)?-5:w+1,y=rnd(h)
      box(x,y,4,2,'#537f38')
      if(rnd(4)===0)tuft(x,y,'#2b6535','#a2c653')
    }
    for(const [x,y] of [[0,0],[w-2,1],[w,h],[1,h]]){
      for(let i=0;i<12;i++)tuft(x+rnd(15)-8,y+rnd(10)-5,'#2b6737','#90cb4b')
      box(x-2,y-1,5,3,'#fff7c1');box(x-1,y-2,3,5,'#fff7c1');box(x,y,2,2,'#ffb742')
    }
    const open=Engine.matches(L,s)&&L.plates.every(p=>s.body.slice(0,-1).includes(p))
    L.tiles.forEach((ch,p)=>{
      if(s.eaten & L.bit[p])return
      const [x,y]=center(p)
      c.save();c.translate(x-16,y-16)
      prop(ch,s,s.body.includes(p),open,frame)
      c.restore()
    })
    const points=s.body.map((p,i)=>{
      const end=center(p),start=center(prev?.body[i]??p)
      return end.map((v,j)=>Math.round(start[j]+(v-start[j])*t))
    })
    snake(points,s.memory)
    for(const p of L.plates)if(s.body.includes(p)){
      const [x,y]=center(p)
      sprite(c,'flower',x+9,y-10,.82)
    }
    c.restore()
  }
  return {icon,draw,pad,tile}
})()
