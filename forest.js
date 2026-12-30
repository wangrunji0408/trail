// A seeded, layered woodland painted at low resolution.
function forest(canvas) {
  const c=canvas.getContext('2d')
  let seed=742
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const n=v=>Math.floor(rnd()*v)
  const w=canvas.width=Math.max(320,Math.round(innerWidth/Math.max(2.4,innerHeight/312)))
  const h=canvas.height=Math.round(innerHeight*w/innerWidth)
  const rect=(x,y,a,b,col)=>{
    c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b))
  }
  function glow(x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,col);g.addColorStop(1,'transparent')
    rect(x-r,y-r,r*2,r*2,g)
  }
  const sky=c.createLinearGradient(0,0,0,h)
  ;['#0a2734','#195255','#347667','#144340','#081921'].forEach((col,i)=>sky.addColorStop(i/4,col))
  rect(0,0,w,h,sky)
  // Break the canopy into overlapping sprays of leaves.
  function bush(x,y,r,pal) {
    for(let i=0;i<r*1.3;i++){
      const dx=n(r*2)-r,dy=-Math.sqrt(r*r-dx*dx)*.52+n(7)
      const a=x+dx,b=y+dy
      rect(a-4,b,8,Math.abs(dy)+6,pal[0])
      rect(a-2,b-2,5,3,pal[1]);rect(a-4,b+1,4,2,pal[1])
      if(n(3))rect(a-2,b-2,n(4)+1,1,pal[2])
      rect(a+1,b-4,2,3,pal[1])
    }
  }
  function trunk(x,y,r,col,rim){
    const lean=n(25)-12
    let a=x
    for(let i=y;i>=0;i--){
      const b=(y-i)/y
      a=x+b*lean+Math.sin(b*6+x)*r*.18
      const d=r*(.95-.32*b+Math.pow(1-b,12)*1.3)
      rect(a-d,i,2*d,1,col)
      rect(x<w/2?a+d-2:a-d,i,2,1,rim)
      if(n(12)===1)rect(a+n(d)-d*.4,i,1+n(2),n(17),rim)
      if(n(55)===0){
        const side=n(2)?1:-1
        for(let j=0;j<r*2+9;j++)rect(a+j*side,i-j*1.1,Math.max(2,r/2-j*.2),5,col)
      }
    }
  }
  for(let layer=0;layer<3;layer++){
    const col=['#205552','#133f43','#0b3037'][layer],rim=['#30665c','#214c4b','#153d3f'][layer]
    for(let i=0;i<w/(11+layer*12);i++)
      trunk(n(w),h*(.64+.08*layer)+n(20),2+layer*2+n(4),col,rim)
    for(let x=0;x<w+20;x+=13)bush(x,h*(.68+.08*layer)+n(15),12+n(16),[col,rim,rim])
    for(let x=0;x<w+20;x+=13)bush(x,h*(.19-layer*.07)+n(18),20+n(22),[col,rim,rim])
  }
  for(let i=0;i<17;i++){
    const x=n(w),a=n(28)
    c.fillStyle='rgba(140,249,192,.023)'
    c.beginPath();c.moveTo(x,0);c.lineTo(x+a,0);c.lineTo(x+a-h*.5,h*.74);c.lineTo(x-h*.6,h*.74);c.fill()
  }
  const leaf=['#09292e','#103b37','#1a5145'],dark=['#06191f','#0a2b2c','#104039']
  for(let side=0;side<2;side++){
    c.save()
    if(side){c.translate(w,0);c.scale(-1,1)}
    trunk(w*.054,h*.88,10,'#09252d','#104044')
    trunk(3,h*.92,17,'#061820','#0b2c30')
    for(let x=0;x<w*.37;x+=8){
      let y=h*.26*Math.pow(1-x/(w*.37),3)-16+n(18)
      if(n(2)){
        let a=x
        for(let i=0;i<n(20)+38;i++){
          a+=Math.sin(i/6+x)*.24
          rect(a,y+i,1,1,dark[1])
          if(!n(4))rect(a+(n(2)?1:-2),y+i,2,3,leaf[1])
        }
      }
      bush(x,y,22,dark)
    }
    c.restore()
  }
  for(let x=0;x<w;x+=9){
    const y=h*(.94-.17*Math.pow(Math.abs(x*2/w-1),3))+n(12)
    rect(x-5,y,14,h,leaf[0])
    bush(x,y,16+n(18),leaf)
    bush(x,y+16,19+n(9),dark)
  }
  function fern(x,y,r){
    for(let d=-1;d<2;d+=2)for(let k=1;k<=3;k++)for(let i=0;i<r;i++){
      const a=x+i*d*k*.33,b=y-i*(2.3-k*.38)+i*i*.6/r
      rect(a,b,1,2,'#154035')
      if(i%3===1)rect(a-2,b-2,5,2,k===1?'#205543':'#173f37')
    }
  }
  for(let i=0;i<w/13;i++)fern(n(w),h-n(14),8+n(14))
  function shroom(x,y,s){
    glow(x,y-s,8*s,'#ffad3540')
    rect(x-s,y,2*s,s*3,'#987259');rect(x-s,y,s,2*s,'#ffe48d')
    rect(x-s*4,y-s,8*s,s,'#a94c33');rect(x-s*3,y-s*2,6*s,s*2,'#e4763a')
    rect(x-s*2,y-s*3,4*s,s,'#ffa54a');rect(x-s*2,y-s*2,2*s,s,'#ffda6a')
    rect(x+s,y-s,s,s,'#ffcf68')
  }
  for(const x of [w*.064,w*.903]){
    shroom(x,h*.901,2);shroom(x+10,h*.91,1);shroom(x-8,h*.93,1)
  }
  for(let x=0;x<w;x+=11)bush(x,h+6+n(9),18+n(16),dark)
  for(let i=0;i<w*.22;i++){
    const x=n(w),y=n(h)
    if(i%4===0)glow(x,y,7,'#e6ff6852')
    rect(x,y,1,1,i%4===0?'#fff495':'#79c89899')
  }
}
