const canvas=document.querySelector('canvas')
canvas.width=620;canvas.height=228
const c=canvas.getContext('2d')
let seed=93
function random(){seed=seed*16807%2147483647;return seed/2147483647}
function glow(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(0,0,620,228)
}
glow(454,208,266,'#b27112')
glow(453,199,150,'#ffbe35')
for(let i=0;i<170;i++){
 let x=random()*620,y=random()*210
 c.globalAlpha=Math.min(x/350,1)*random();c.fillStyle='#fff5c1'
 c.fillRect(x,y,2,2)
 if(i%12===0){c.fillRect(x-3,y,8,1);c.fillRect(x,y-3,1,8)}
}
c.globalAlpha=1
const planet=c.createLinearGradient(407,60,459,147)
planet.addColorStop(0,'#fff9bf');planet.addColorStop(.35,'#ffdc48');planet.addColorStop(.75,'#f19c08');planet.addColorStop(1,'#9a5808')
c.fillStyle=planet;c.beginPath();c.arc(433,105,42,0,7);c.fill()
c.strokeStyle='#fff3ae';c.lineWidth=3
c.beginPath();c.ellipse(433,105,74,11,-.38,-.96,Math.PI+.96);c.stroke()
for(const [index,color] of ['#c58c2a','#896121','#56411b','#302714','#191916'].entries()){
 let noise=0
 for(let x=0;x<620;x+=3){
 noise=noise*.91+random()*6-3
 let y=166+index*17+22*Math.sin(x*.022+index*4)+11*Math.cos(x*.047+index*12)+noise-(x>490?(x-490)*.4:0)
 c.fillStyle=color;c.fillRect(x,Math.round(y/3)*3,3,200)
 }
}
c.globalCompositeOperation='destination-in'
let fade=c.createLinearGradient(0,0,620,0)
fade.addColorStop(0,'transparent');fade.addColorStop(.6,'#ffffffe0');fade.addColorStop(1,'white')
c.fillStyle=fade;c.fillRect(0,0,620,228)
