import { RIGHT_HALF } from "./logo";

// The loading screen: the logo builds itself from falling pixels, then the screen breaks away
// along the logo's diagonal. It runs before React on every page load and reload, but not for the
// back button or links inside the site. It takes about 2.7 seconds, at most 4.4 when fonts are
// slow, and any click, key or scroll ends it at double speed. The canvas is added outside <body>
// so it does not take part in hydration. Without JavaScript nothing covers the page.
// IN, OUT and MAX are in beats of PACE milliseconds, so PACE alone sets the speed.
const SCRIPT = `(function(d,w){
var nav=performance.getEntriesByType("navigation")[0];if(nav&&nav.type==="back_forward")return;
if(w.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var c=d.createElement("canvas"),x=c.getContext("2d");if(!x)return;
c.id="intro";c.setAttribute("aria-hidden","true");
c.style.cssText="position:fixed;inset:0;z-index:100;width:100%;height:100%;cursor:none";
var W=w.innerWidth,H=w.innerHeight,r=Math.min(w.devicePixelRatio||1,2);c.width=W*r;c.height=H*r;x.scale(r,r);
d.documentElement.appendChild(c);
function hash(a,b){var n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)}
var N=20,s=Math.max(6,Math.round(Math.min(W,H)*.34/N)),L=Math.round((W-N*s)/2),T=Math.round((H-N*s)/2-s*2),P=[];
var half=new Path2D(${JSON.stringify(RIGHT_HALF)}),t=d.createElement("canvas").getContext("2d");
for(var i=0;i<N;i++)for(var j=0;j<N;j++){var u=(i+.5)*2,v=(j+.5)*2,a=t.isPointInPath(half,u,v),b=t.isPointInPath(half,40-u,40-v);
if(a||b)P.push({i:i,j:j,d:(N-1-j)*.022+hash(i,j)*.2+(a?.08:0),o:hash(j,i)<.16})}
var PACE=2000,exit=PACE,IN=.85,OUT=.5,MAX=1.7,start=performance.now(),leave=0,ready=false,shown=0,over=false;
function done(){ready=true}
if(d.fonts&&d.fonts.ready)d.addEventListener("DOMContentLoaded",function(){d.fonts.ready.then(done,done)});else ready=true;
function skip(){if(!leave){leave=performance.now();exit=PACE/2}}
["pointerdown","keydown","wheel","touchmove"].forEach(function(e){w.addEventListener(e,skip,{passive:true,once:true})});
function end(){if(over)return;over=true;c.remove();["pointerdown","keydown","wheel","touchmove"].forEach(function(e){w.removeEventListener(e,skip)})}
setTimeout(end,(MAX+OUT)*PACE+600);
var B=Math.max(28,Math.round(Math.max(W,H)/26));
function frame(now){if(over)return;var e=(now-start)/PACE;
if(!leave&&((e>IN&&ready)||e>MAX))leave=now;
x.clearRect(0,0,W,H);var k=leave?(now-leave)/exit/OUT:0;if(k>=1)return end();
x.fillStyle="#3a2ee6";
if(!k)x.fillRect(0,0,W,H);
else for(var p=0;p*B<W;p++)for(var q=0;q*B<H;q++){var g=((p*B)/W+(1-(q*B)/H)*.7)/1.7*.7+hash(p,q)*.3;
if(k<g)x.fillRect(p*B,q*B,B+.5,B+.5);else if(k<g+.1){x.fillStyle=hash(q,p)<.5?"#ffc23d":"#14142b";x.fillRect(p*B,q*B,B-1,B-1);x.fillStyle="#3a2ee6"}}
if(k<.35){P.forEach(function(m){var f=Math.min(1,Math.max(0,(e-m.d)/.28));if(!f&&!k)return;f=k?1:f;var y=T+m.j*s-Math.round((1-f)*(1-f)*14)*s;
x.fillStyle=f<1&&m.o?"#ff5a1f":f<1&&hash(m.i,m.j)<.3?"#ffc23d":"#fff";x.fillRect(L+m.i*s,y,s-1,s-1)});
shown=Math.max(shown,Math.min(1,k?1:ready?e/IN:Math.min(.9,e/MAX)));
var n=Math.round(shown*N);for(var z=0;z<N;z++){x.fillStyle=z<n?"#ffc23d":"rgba(255,255,255,.22)";x.fillRect(L+z*s,T+(N+3)*s,s-1,s-1)}}
requestAnimationFrame(frame)}
frame(start);
})(document,window)`;

export function Intro() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
