const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
ctx.scale(2,2);
function draw(angle) {
  ctx.clearRect(0,0,700,600);
  const c=Math.cos(angle), s=Math.sin(angle);
  const point=(x,y,z)=>[350+x*c-y*s,352+(x*s+y*c)*.44-z*.9];
  function face(color,...points){
    ctx.fillStyle=color;
    ctx.beginPath();
    for(const p of points) ctx.lineTo(...point(...p));
    ctx.closePath();
    ctx.fill();
  }
  function box(x,y,z,w,d,h,top,front,side){
    const a=x-w/2,b=x+w/2,f=y+d/2,r=y-d/2,t=z+h;
    face(front,[a,f,z],[b,f,z],[b,f,t],[a,f,t]);
    face(side,[b,f,z],[b,r,z],[b,r,t],[b,f,t]);
    face(top,[a,r,t],[b,r,t],[b,f,t],[a,f,t]);
  }
  function orb(x,y,r,color,shadow){
    const g=ctx.createRadialGradient(x-r*.4,y-r*.5,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,shadow);
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  for(const [x,y,r] of [[105,147,27],[557,89,20],[621,224,13]]){
    for(const [a,b,k] of [[-1,0,.71],[1,0,.8],[0,-.4,1.1]])
      orb(x+a*r,y+b*r,k*r,"white","#e3efff");
  }
  box(0,0,-44,456,332,39,"#fff","#e5be91","#ad8069");
  box(0,0,-9,460,336,10,"#a1db75","#72bc66","#459b74");
  box(0,109,1,72,118,1,"#fff0cf","#efd4b7","#efd4b7");
  function tree(x,y,h){
    box(x,y,1,9,9,h,"#85634b","#ad7951","#785447");
    orb(...point(x,y,h),h*.59,"#b4ed76","#248762");
  }
  for(const x of [-198,-140,130,195]) tree(x,-115,62);
  const stone=["#fffdf1","#fff1ce","#dbb790"];
  const red=["#ff946d","#e9573c","#a73632"];
  function building(x,y,w,d,h){
    box(x,y,1,w,d,h,...stone);
    for(let z=16;z<h-26;z+=48){
      for(let i=x-w/2+18;i<x+w/2-6;i+=31){
        box(i,y+d/2,z,16,3,28,"#97dfff","#285581","#173557");
        box(i,y+d/2+2,z,16,1,19,"#fff","#70b5ed","#476da4");
        box(i,y+d/2+2,z-3,21,6,4,...stone);
      }
      for(let j=y-d/2+16;j<y+d/2;j+=27)
        box(x+w/2,j,z,3,14,28,"#fff","#25517a","#376497");
    }
    box(x,y,h,w+12,d+12,7,...red);
    for(let i=0;i<14;i++)box(x,y,h+7+i*2,w+10-i*3,d+10-i*5,2.2,...red);
  }
  building(0,-39,338,100,108);
  building(0,0,98,94,163);
  box(0,0,198,48,38,5,...red);
  box(0,0,203,4,4,49,...stone);
  face("#2456eb",[2,0,252],[48,0,244],[40,0,230],[2,0,234]);
  box(0,48,1,43,4,57,"#234679","#234679","#172f52");
  for(const x of [-36,36]) box(x,54,1,12,13,69,...stone);
  box(0,55,69,108,30,8,...red);
  for(let i=0;i<4;i++)box(0,54+i*7,1,91,9,12-i*3,...stone);
  ctx.save();
  ctx.translate(...point(0,53,129));
  ctx.transform(c,s*.44,0,.9,0,0);
  ctx.fillStyle="white";ctx.strokeStyle="#203e6a";ctx.lineWidth=4;
  ctx.beginPath();ctx.arc(0,0,23,0,2*Math.PI);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(0,0);ctx.lineTo(11,5);ctx.stroke();
  ctx.restore();
  for(const x of [-198,197]) tree(x,22,65);
  for(const x of [-162,-96,96,162]) tree(x,112,42);
}
let angle=.51, frame;
draw(angle);
document.querySelector("#rotate").onclick=()=>{
  cancelAnimationFrame(frame);
  const from=angle,to=angle>.5?.22:.79,start=performance.now();
  function step(now){
    const t=matchMedia("(prefers-reduced-motion: reduce)").matches?1:Math.min(1,(now-start)/750);
    angle=from+(to-from)*(1-Math.cos(Math.PI*t))/2;
    draw(angle);
    if(t<1) frame=requestAnimationFrame(step);
  }
  frame=requestAnimationFrame(step);
};
