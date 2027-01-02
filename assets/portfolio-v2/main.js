(() => {
  const menu=document.querySelector('.menu-toggle'), links=document.querySelector('#navlinks');
  menu.addEventListener('click',()=>{const open=links.classList.toggle('open'); menu.setAttribute('aria-expanded',String(open));});
  links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');menu.setAttribute('aria-expanded','false');}));
  const filters=[...document.querySelectorAll('.filter')],pubs=[...document.querySelectorAll('.pub')],search=document.querySelector('#pub-search'),count=document.querySelector('#pub-count'),empty=document.querySelector('#empty-results');let selected='all';
  function filter(value=selected){selected=value;const query=search.value.trim().toLowerCase();let n=0;filters.forEach(b=>{const active=b.dataset.filter===value;b.setAttribute('aria-pressed',String(active));b.classList.toggle('active',active);});pubs.forEach(p=>{const show=(value==='all'||p.dataset.category===value)&&(!query||p.textContent.toLowerCase().includes(query));p.hidden=!show;if(show)n++;});count.textContent=n+' publication'+(n===1?'':'s');empty.hidden=n!==0;}
  filters.forEach(b=>b.addEventListener('click',()=>filter(b.dataset.filter)));search.addEventListener('input',()=>filter());document.querySelectorAll('[data-filter-jump]').forEach(a=>a.addEventListener('click',()=>{search.value='';filter(a.dataset.filterJump);}));
  const citationStatus=document.querySelector('#copy-status');
  document.querySelectorAll('.copy-citation').forEach(button=>button.addEventListener('click',async()=>{
    const pub=button.closest('.pub');const ref=pub.querySelector('.pub-authors').textContent+'. ('+pub.querySelector('.pub-year').textContent+'). '+pub.querySelector('h3').textContent+'. '+pub.querySelector('.pub-venue').textContent+'. '+button.dataset.source;
    try{if(navigator.clipboard&&window.isSecureContext) await navigator.clipboard.writeText(ref);else{const input=document.createElement('textarea');input.value=ref;input.style.position='fixed';input.style.opacity='0';document.body.append(input);input.select();const copied=document.execCommand('copy');input.remove();if(!copied)throw Error('Clipboard unavailable');}button.textContent='Copied!';citationStatus.textContent='Reference copied.';setTimeout(()=>button.textContent='Copy reference',1600);
    }catch{window.prompt('Copy this reference:',ref);}
  }));
  const canvas=document.querySelector('#orbit'),ctx=canvas.getContext('2d'),motion=document.querySelector('#motion'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),journeyCanvas=document.querySelector('#journey-strings'),journeyCtx=journeyCanvas.getContext('2d');
  let playing=!reduced.matches,frame=0,last=0,raf=0;const tau=Math.PI*2;
  const stringColors=['#c9a9f3','#91b6f9','#f0ca76'];
  function prepareCanvas(el,context){const w=el.clientWidth,h=el.clientHeight;if(!w||!h||!context)return null;const dpr=Math.min(devicePixelRatio||1,2),pw=Math.round(w*dpr),ph=Math.round(h*dpr);if(el.width!==pw||el.height!==ph){el.width=pw;el.height=ph;}context.setTransform(dpr,0,0,dpr,0,0);context.clearRect(0,0,w,h);return [w,h];}
  function strokeLine(context,points,color,width=1,opacity=1){context.save();context.beginPath();points.forEach(([x,y],i)=>i?context.lineTo(x,y):context.moveTo(x,y));context.strokeStyle=color;context.lineWidth=width;context.globalAlpha=opacity;context.lineJoin='round';context.lineCap='round';context.stroke();context.restore();}
  function hexRound(x,y,r,mix,angle,color){ctx.beginPath();for(let j=0;j<=120;j++){let a=tau*j/120;let local=((a+Math.PI/6)%(Math.PI/3))-Math.PI/6;let rr=r*((1-mix)+mix*Math.cos(Math.PI/6)/Math.cos(local));let xx=x+rr*Math.cos(a+angle),yy=y+rr*Math.sin(a+angle);j?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}ctx.closePath();ctx.strokeStyle=color;ctx.lineWidth=1.3;ctx.stroke();}
  // Artistic interpretation of closed vibrating strings, not a physical simulation.
  // Distinct phase offsets and harmonic modes share the same centre and weave together.
  function stringPoint(cx,cy,R,a,t,k){
    const phase=k*tau/3, base=.909+(k-1)*.025;
    const wave=.069*Math.sin(3*a+phase)*Math.cos(.53*t+phase*.55)
             +.032*Math.sin(5*a-phase+.72)*Math.cos(.31*t+phase);
    const r=R*(base+wave);
    return [cx+r*Math.cos(a),cy+r*Math.sin(a)];
  }
  function drawPortrait(t){const size=prepareCanvas(canvas,ctx);if(!size)return;const [w,h]=size,cx=w/2,cy=h/2,R=Math.min(w,h)*.445;
    // A continuous spiral underneath the threads retains the past as it unfolds.
    const spiral=[];for(let i=0;i<=300;i++){const p=i/300,a=p*tau*1.35-.8,rr=R*(.71+.30*p);spiral.push([cx+rr*Math.cos(a),cy+rr*Math.sin(a)]);}strokeLine(ctx,spiral,'#c7bbe8',1,.26);
    for(let k=0;k<2;k++){ctx.beginPath();ctx.ellipse(cx,cy,R*(.79+k*.05),R*(.79+k*.05),0,0,tau);ctx.strokeStyle='#bba0f12b';ctx.lineWidth=1;ctx.stroke();}
    for(let k=0;k<3;k++){
      const points=[];for(let i=0;i<=320;i++)points.push(stringPoint(cx,cy,R,i*tau/320,t,k));
      // A low-opacity halo gives the strings depth, with a precise fine line over it.
      strokeLine(ctx,points,stringColors[k],5,k===2?.07:.09);
      strokeLine(ctx,points,stringColors[k],k===2?1.30:1.65,k===2?.78:.88);
      const pulseAngle=(t*(.105+k*.021)+k*tau/3-1.10)%tau;
      const pulse=[];for(let i=0;i<=22;i++)pulse.push(stringPoint(cx,cy,R,pulseAngle-.11+i*.22/22,t,k));
      strokeLine(ctx,pulse,stringColors[k],2.65,.96);
      const [x,y]=stringPoint(cx,cy,R,pulseAngle,t,k);ctx.save();ctx.fillStyle=stringColors[k];ctx.shadowColor=stringColors[k];ctx.shadowBlur=9;ctx.beginPath();ctx.arc(x,y,2.4,0,tau);ctx.fill();ctx.restore();
    }
    const nodes=[[-2.63,.93,6,0],[-1.40,.98,9,0],[-.50,.95,6,1],[.64,1.0,12,2],[1.75,.90,6,1],[2.7,.98,10,0]];
    nodes.forEach(([angle,r,sz,kind],i)=>{const a=angle+Math.sin(t*.25+i)*.04,x=cx+R*r*Math.cos(a),y=cy+R*r*Math.sin(a),m=(1+Math.sin(t*.65+i*.73))/2;hexRound(x,y,sz+4,m,.15,['#c6a8f4a0','#9ab7f7b0','#f2ca75cc'][kind]);ctx.beginPath();ctx.arc(x,y,2.1,0,tau);ctx.fillStyle=['#d0b2f6','#b0c9ff','#f2cc75'][kind];ctx.fill();});
    const m=(1-Math.cos(t*.65))/2;[[.89,.72,21],[.82,.79,21],[.96,.79,21]].forEach(([x,y,r],i)=>hexRound(w*x,h*y,r*Math.min(1,w/500),m,.2+i*.05,i===2?'#ecc979a5':'#b99cf780'));
  }
  function drawJourney(t){const size=prepareCanvas(journeyCanvas,journeyCtx);if(!size)return;const [w,h]=size,colors=['#956cc4','#6287c3','#c9a34b'];for(let k=0;k<3;k++){const points=[];for(let i=0;i<=260;i++){const p=i/260,phase=k*tau/3;const amp=Math.min(8,h*.2);const y=h/2+amp*Math.sin(p*tau*3+phase)*Math.cos(t*.44+phase*.5);points.push([p*w,y]);}strokeLine(journeyCtx,points,colors[k],1.45,.75);}}
  function draw(t){drawPortrait(t);drawJourney(t);}
  function tick(ms){if(!playing)return;if(last)frame+=Math.min(.06,(ms-last)/1000);last=ms;draw(frame);raf=requestAnimationFrame(tick);}
  function setMotion(value){playing=value;cancelAnimationFrame(raf);last=0;motion.textContent=playing?'Pause motion':'Play motion';motion.setAttribute('aria-label',playing?'Pause string and geometric animations':'Play string and geometric animations');motion.setAttribute('aria-pressed',String(!playing));if(playing)raf=requestAnimationFrame(tick);else draw(frame);}
  motion.addEventListener('click',()=>setMotion(!playing));reduced.addEventListener('change',e=>setMotion(!e.matches));const ro=new ResizeObserver(()=>draw(frame));ro.observe(canvas);ro.observe(journeyCanvas);setMotion(playing);
  const dialog=document.querySelector('#cv-dialog'),print=document.querySelector('#print-cv');document.querySelectorAll('[data-cv]').forEach(b=>b.addEventListener('click',()=>dialog.showModal()));
  function add(tag,txt,parent){let el=document.createElement(tag);el.textContent=txt;parent.append(el);return el;}
  document.querySelector('#cv-print').addEventListener('click',()=>{const selected=new Set([...dialog.querySelectorAll('input:checked')].map(i=>i.value));print.replaceChildren();if(selected.has('photo')){const pic=document.createElement('img');pic.src='assets/img/enas-profile-2027.jpg';pic.alt='Enas Khwaileh';print.append(pic);}add('h1','Enas Khwaileh',print);add('p','Utrecht, the Netherlands · e.t.k.khwaileh@uu.nl · www.enaskhwaileh.com',print);if(selected.has('profile')){add('h2','Profile',print);add('p',document.querySelector('.hero-description').textContent,print);}const sources={journey:['Career journey','.stage'],research:['Research and projects','.research-card,.research-continuation'],publications:['Publications','.pub'],teaching:['Teaching and supervision','.teaching-list details'],skills:['Technical skills','.skill-grid article']};Object.entries(sources).forEach(([key,[title,selector]])=>{if(!selected.has(key))return;add('h2',title,print);document.querySelectorAll(selector).forEach(el=>{const article=document.createElement('article');let h=el.querySelector('h3,summary b');let year=el.querySelector('.pub-year,.stage-time,summary span');if(h)add('h3',(year?year.textContent+' — ':'')+h.textContent,article);let descriptions=[...el.querySelectorAll('p')].filter(p=>!p.matches('.stage-time'));descriptions.forEach(p=>add('p',p.textContent,article));print.append(article);});});dialog.close();window.print();});
})();
