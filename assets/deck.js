(function(){
  'use strict';
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const html=document.documentElement,stage=$('#stage'),telas=$$('.tela'),prog=$('#prog i'),cont=$('#cont'),fala=$('#fala'),sum=$('#sumario'),caixa=$('#caixa');
  const modoPdf=new URLSearchParams(location.search).has('pdf');
  if(modoPdf)html.classList.add('pdf');
  /* PDF: o vídeo da montagem para no display já montado */
  if(modoPdf)document.querySelectorAll('video').forEach(v=>{v.removeAttribute('autoplay');v.pause();const f=()=>{try{v.currentTime=4.2}catch(e){}};v.readyState>0?f():v.addEventListener('loadedmetadata',f,{once:true});});
  /* espaços da equipe de design: assets/slots/<nome>.<webp|png|jpg|svg|mp4> entra sozinho no lugar reservado */
  $$('[data-slot]').forEach(f=>{const nome=f.dataset.slot,exts=(f.dataset.tipos||'webp png jpg svg').split(' ');let i=0;
    (function tenta(){if(i>=exts.length)return;const e=exts[i++],u='assets/slots/'+nome+'.'+e;
      if(e==='mp4'){const v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.autoplay=!modoPdf;v.preload='auto';
        v.addEventListener('loadeddata',()=>{f.classList.add('cheio');f.prepend(v);if(modoPdf){try{v.currentTime=Math.min(4,(v.duration||8)/2)}catch(x){}}else v.play().catch(()=>{});},{once:true});
        v.addEventListener('error',tenta,{once:true});v.src=u;}
      else{const im=new Image();im.onload=()=>{im.alt=f.dataset.alt||'';f.classList.add('cheio');f.prepend(im);};im.onerror=tenta;im.src=u;}})();});
  const total=telas.length,dd=n=>String(n).padStart(2,'0');let atual=-1,verFala=false;

  /* celular: abaixo de 900 px as telas viram blocos empilhados */
  const ehCel=()=>!modoPdf&&Math.min(innerWidth,screen.width||innerWidth)<900;
  function escala(){
    html.classList.toggle('cel',ehCel());
    if(html.classList.contains('cel')){stage.style.transform='';return;}
    stage.style.transform='scale('+Math.min(innerWidth/1600,innerHeight/900)+')';
  }
  addEventListener('resize',escala);addEventListener('orientationchange',escala);escala();

  /* números que contam */
  function contar(el){
    const alvo=parseFloat(el.dataset.conta),casas=+el.dataset.casas||0,fmt=v=>v.toFixed(casas).replace('.',',');
    if(modoPdf||html.classList.contains('cel')){el.textContent=fmt(alvo);return;}
    const t0=performance.now();(function p(t){const f=Math.min(1,(t-t0)/1200);el.textContent=fmt(alvo*(1-Math.pow(1-f,3)));if(f<1)requestAnimationFrame(p);})(t0);
  }

  /* abas com temporizador: abrem sozinhas, uma por vez; o primeiro clique de verdade para tudo */
  const grupos=$$('[data-abas]').map(g=>{
    const bts=$$('.aba',g),pns=$$('.painel',g);
    const st={g,bts,pns,i:0,timer:null,parado:false};
    function mostra(i){st.i=i;g.dataset.on=i;bts.forEach((b,k)=>{b.classList.toggle('on',k===i);b.style.setProperty('--t','0s');b.classList.remove('corre');});pns.forEach((p,k)=>p.classList.toggle('on',k===i));
      pns[i]&&pns[i].querySelectorAll('[data-conta]').forEach(contar);}
    st.mostra=mostra;
    st.agenda=function(){clearTimeout(st.timer);if(st.parado||modoPdf)return;
      const txt=(pns[st.i]&&pns[st.i].textContent||'').trim().split(/\s+/).length;const ms=Math.max(5000,Math.min(14000,txt*260));
      const b=bts[st.i];if(b){b.style.setProperty('--t',ms+'ms');void b.offsetWidth;b.classList.add('corre');}
      st.timer=setTimeout(()=>{mostra((st.i+1)%bts.length);st.agenda();},ms);};
    st.para=function(){st.parado=true;clearTimeout(st.timer);bts.forEach(b=>b.classList.remove('corre'));g.classList.add('parado');};
    bts.forEach((b,k)=>b.addEventListener('click',e=>{e.stopPropagation();st.para();mostra(k);}));
    mostra(0);return st;
  });
  function iniciaTimers(t){grupos.forEach(st=>{if(t.contains(st.g)){const k=html.dataset.dir==='-1'?st.bts.length-1:0;st.mostra(k);if(!st.parado&&k===0)st.agenda();}else clearTimeout(st.timer);});}
  /* o primeiro clique de verdade dentro da tela para os temporizadores dela */
  telas.forEach(t=>t.addEventListener('pointerdown',()=>grupos.forEach(st=>{if(t.contains(st.g))st.para();})));

  /* PDF: uma página por botão (fonte/gerar-pdf.mjs) */
  window.__pdfEstados=function(){const t=telas[atual];const st=grupos.find(s=>t.contains(s.g));return st?st.bts.length:0;};
  window.__pdfEstado=function(k){const t=telas[atual];grupos.filter(s=>t.contains(s.g)).forEach(st=>{st.para();st.mostra(Math.min(k,st.bts.length-1));});};

  const wipe=$('#wipe');let trocando=false;
  function ir(n){
    n=Math.max(0,Math.min(total-1,n));if(n===atual||trocando)return;html.dataset.dir=n>atual?'1':'-1';
    if(atual<0||modoPdf||html.classList.contains('cel')||matchMedia('(prefers-reduced-motion:reduce)').matches){troca(n);return;}
    trocando=true;const cap=telas[n].classList.contains('cap');
    wipe.classList.remove('vai','capitulo');void wipe.offsetWidth;wipe.classList.toggle('capitulo',cap);wipe.classList.add('vai');stage.classList.add('cine');
    const cobre=cap?520:380,sai=cap?1150:860;
    setTimeout(()=>{troca(n,sai-cobre-120);},cobre);
    setTimeout(()=>{wipe.classList.remove('vai');stage.classList.remove('cine');trocando=false;},sai);
  }
  /* espera: a tela aparece por baixo da cortina e só começa a animar quando a cortina sai, para os infográficos serem vistos */
  function troca(n,espera){
    const ant=atual>=0?telas[atual]:null;
    if(ant){ant.classList.remove('ativa','visivel');ant.classList.add('saindo');setTimeout(()=>ant.classList.remove('saindo'),700);}
    atual=n;const t=telas[n];
    if(espera>0){t.classList.add('visivel');setTimeout(()=>{if(atual===n)entra(t);},espera);}else entra(t);
    prog.style.width=((n+1)/total*100)+'%';cont.textContent=dd(n+1)+' / '+dd(total);
    $('#ant').disabled=n===0;$('#prox').disabled=n===total-1;
    html.dataset.fundo=t.classList.contains('escuro')||t.classList.contains('capa')||t.classList.contains('q-tema-escuro')||t.classList.contains('vermelho')?'escuro':(t.classList.contains('amarelo')?'amarelo':'claro');
    $$('#sumLista button').forEach(b=>b.classList.toggle('atual',+b.dataset.i===n));
    history.replaceState(null,'','#'+(n+1));mostrarFala();marcaFio(t);
  }
  function marcaFio(t){if(!$('#fio'))return;const p=+(t.dataset.parte||0);$$('#fio li').forEach(li=>{const k=+li.dataset.p;li.classList.toggle('on',k===p);li.classList.toggle('feito',k<p);});$('#fio').classList.toggle('some',!p);}
  function entra(t){
    t.classList.remove('visivel');t.classList.add('ativa');
    t.querySelectorAll('[data-conta]').forEach(el=>{if(!el.closest('.painel'))contar(el);});
    iniciaTimers(t);
  }
  function mostrarFala(){const r=telas[atual].querySelector('aside.roteiro');fala.textContent=r?r.textContent.trim():'';fala.classList.toggle('on',verFala&&!!fala.textContent);}

  /* avançar: primeiro os botões da tela (modos das peças, abas), depois a página */
  function avanca(d){const t=telas[atual];
    if(t&&!modoPdf&&!html.classList.contains('cel')){
      if(t.__passo&&t.__passo(d))return;
      const st=grupos.find(s=>t.contains(s.g));if(st){const k=st.i+d;if(k>=0&&k<st.bts.length){st.para();st.mostra(k);return;}}}
    ir(atual+d);}
  $('#ant').addEventListener('click',e=>{e.stopPropagation();avanca(-1);});
  $('#prox').addEventListener('click',e=>{e.stopPropagation();avanca(1);});
  $$('[data-ir]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const v=b.dataset.ir,n=isNaN(+v)?telas.findIndex(t=>t.dataset.titulo===v):+v;if(n>=0)ir(n);}));
  addEventListener('hashchange',()=>{const n=parseInt(location.hash.slice(1),10);if(!isNaN(n))ir(n-1);});

  /* sumário (tecla M) */
  const lista=$('#sumLista');let cap='';
  telas.forEach((t,i)=>{
    if(t.dataset.capitulo&&t.dataset.capitulo!==cap){cap=t.dataset.capitulo;const h=document.createElement('li');h.className='cap';h.textContent=cap;lista.appendChild(h);}
    const li=document.createElement('li'),b=document.createElement('button');b.innerHTML='<b>'+dd(i+1)+'</b>'+t.dataset.titulo;b.dataset.i=i;
    b.addEventListener('click',e=>{e.stopPropagation();sum.classList.remove('aberto');setTimeout(()=>ir(i),60);});li.appendChild(b);lista.appendChild(li);});
  $$('[data-sumario]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();sum.classList.add('aberto');}));
  $('.fechar',sum).addEventListener('click',e=>{e.stopPropagation();sum.classList.remove('aberto');});
  sum.addEventListener('click',e=>e.stopPropagation());

  /* toda imagem amplia */
  $$('a[target=_blank]').forEach(l=>l.addEventListener('click',e=>e.stopPropagation()));
  $$('[data-amplia]').forEach(i=>i.addEventListener('click',e=>{e.stopPropagation();$('#cxImg').src=i.dataset.amplia||i.src;$('#cxImg').alt=i.alt||'';caixa.classList.add('aberta');}));
  caixa.addEventListener('click',e=>{e.stopPropagation();caixa.classList.remove('aberta');});

  addEventListener('keydown',e=>{
    if(caixa.classList.contains('aberta')){if(e.key==='Escape')caixa.classList.remove('aberta');return;}
    if(sum.classList.contains('aberto')){if(e.key==='Escape'||e.key==='m'||e.key==='M')sum.classList.remove('aberto');return;}
    if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();avanca(1);}
    else if(['ArrowLeft','PageUp','Backspace'].includes(e.key)){e.preventDefault();avanca(-1);}
    else if(e.key==='Home')ir(0);else if(e.key==='End')ir(total-1);
    else if('nNrR'.includes(e.key)&&e.key.length===1){verFala=!verFala;mostrarFala();}
    else if(e.key==='m'||e.key==='M')sum.classList.add('aberto');
  });
  /* toque: deslizar */
  let x0=null;addEventListener('touchstart',e=>{x0=e.touches[0].clientX;},{passive:true});
  addEventListener('touchend',e=>{if(x0===null||html.classList.contains('cel'))return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>60)ir(dx<0?atual+1:atual-1);x0=null;});

  /* cursor em dois tons, visível sobre amarelo, vermelho, fotos e fundo escuro */
  if(matchMedia('(pointer:fine)').matches&&!modoPdf){
    document.body.classList.add('tem-mouse');const c=$('#cursor'),a=$('#anel');let x=0,y=0,ax=0,ay=0;
    addEventListener('mousemove',e=>{x=e.clientX;y=e.clientY;c.style.transform='translate('+x+'px,'+y+'px)';a.classList.toggle('gr',!!e.target.closest('a,button,[data-amplia],.aba,.mes'));},{passive:true});
    (function p(){ax+=(x-ax)*.22;ay+=(y-ay)*.22;a.style.transform='translate('+ax+'px,'+ay+'px)';requestAnimationFrame(p);})();
  }
  /* luz que segue o mouse */
  if(!modoPdf)addEventListener('mousemove',e=>{const r=stage.getBoundingClientRect();stage.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');stage.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%');},{passive:true});

  /* celular: tela entra quando aparece na rolagem */
  if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting&&html.classList.contains('cel')){en.target.classList.add('vista');en.target.querySelectorAll('[data-conta]').forEach(contar);}}),{threshold:.15});telas.forEach(t=>io.observe(t));}

  const n0=parseInt(location.hash.slice(1),10);ir(isNaN(n0)?0:n0-1);
})();

/* ===== v6 · Alta Proteína em 3D: giro arrastável, montagem com linha do tempo, fotos e as três montagens juntas ===== */
(function(){
  var pdf=document.documentElement.classList.contains('pdf');
  function quandoAtiva(sec,liga,desliga){var on=false;function chk(){var a=sec.classList.contains('ativa')||sec.classList.contains('vista');if(a&&!on){on=true;liga();}else if(!a&&on){on=false;desliga();}}
    new MutationObserver(chk).observe(sec,{attributes:true,attributeFilter:['class']});chk();}
  var cache={};
  function Seq(base,n){var k=base+'|'+n;if(cache[k])return cache[k];var s={base:base,n:n,ims:[],bm:[],ok:0,ini:false,cb:[]};
    s.carrega=function(prio){if(s.ini)return;s.ini=true;var ordem=[];for(var i=0;i<n;i+=6)ordem.push(i);for(var j=0;j<n;j++)if(j%6)ordem.push(j);
      ordem.forEach(function(i){var im=new Image();im.decoding='async';
        im.onload=function(){(im.decode?im.decode():Promise.resolve()).then(function(){return window.createImageBitmap?createImageBitmap(im):im;}).catch(function(){return im;})
          .then(function(bm){s.bm[i]=bm;s.ok++;s.cb.forEach(function(f){f(s);});});};
        im.src=base+String(i).padStart(3,'0')+'.webp';s.ims[i]=im;});};
    s.pronto=function(i){return !!s.bm[i];};
    cache[k]=s;return s;}
  function para(e){e.stopPropagation();}
  /* telas de peça */
  document.querySelectorAll('[data-palco]').forEach(function(pl){
    var sec=pl.closest('.tela'),img=pl.querySelector('.m6-img'),cv=document.createElement('canvas');cv.className='m6-cv';cv.width=900;cv.height=720;img.after(cv);
    var ctx=cv.getContext('2d'),carga=pl.querySelector('.m6-carga i'),bts=[].slice.call(pl.querySelectorAll('.m6-bt'));
    var anims=[].slice.call(pl.querySelectorAll('.m6-anim')),legs=[].slice.call(pl.querySelectorAll('.pt-leg'));
    anims.concat(legs).forEach(function(a){if(!a.dataset.modo)a.dataset.modo='troca';});
    anims.forEach(function(a){var b=bts.filter(function(x){return x.dataset.modo===a.dataset.modo;})[0];if(!b||!b.hidden)return;
      function v(){b.hidden=!a.classList.contains('cheio');}v();new MutationObserver(v).observe(a,{attributes:true,attributeFilter:['class']});});
    function vis(){return bts.filter(function(b){return !b.hidden;});}
    var seqs={};[].forEach.call(pl.querySelectorAll('.m6-seq'),function(d){seqs[d.dataset.modo]={s:Seq(d.dataset.base,+d.dataset.n),loop:d.hasAttribute('data-loop')};});
    var mont=pl.querySelector('.m6-mont'),rg=mont&&mont.querySelector('input'),play=mont&&mont.querySelector('.m6-play'),ets=mont?[].slice.call(mont.querySelectorAll('.m6-et button')):[];
    var modo=null,raf=0,ativo=false,fi=0,tUlt=0,tocando=false,dir=1,arr=null,pausaAte=0,ultimo=-1;
    function desenha(s,i){i=Math.max(0,Math.min(s.n-1,Math.round(i)));var j=i;while(j>=0&&!s.pronto(j))j--;if(j<0)return;if(j===ultimo)return;ultimo=j;var bm=s.bm[j];
      if(cv.width!==bm.width||cv.height!==bm.height){cv.width=bm.width;cv.height=bm.height;nativo();}ctx.drawImage(bm,0,0,cv.width,cv.height);}
    function nativo(){var r=pl.getBoundingClientRect().width;if(!r)return;[[cv,cv.width],[img,img.naturalWidth]].forEach(function(p){var el=p[0],nw=p[1];if(!nw)return;var f=Math.min(1,nw/r);
      el.style.width=el.style.height=(f*100)+'%';el.style.left=el.style.top=((1-f)*50)+'%';el.classList.toggle('nativo',f<.999);});}
    img.addEventListener('load',nativo);addEventListener('resize',nativo);addEventListener('orientationchange',nativo);
    function marcaEt(s){if(!ets.length)return;var u=fi/(s.n-1),k=-1;ets.forEach(function(b,i){if(u+1e-6>=+b.dataset.t)k=i;});ets.forEach(function(b,i){b.classList.toggle('on',i===k);b.classList.toggle('feito',i<k);});if(rg)rg.value=Math.round(fi);}
    function icone(t){if(!play)return;tocando=t;play.classList.toggle('tocando',t);play.querySelector('path').setAttribute('d',t?'M6 4h4v16H6zM14 4h4v16h-4z':'M7 4l13 8-13 8z');play.querySelector('span').textContent=t?'Pausar':(fi>=seqs.mont.s.n-1?'Montar de novo':'Montar');}
    function loop(t){raf=requestAnimationFrame(loop);var q=seqs[modo];if(!q)return;var s=q.s,dt=tUlt?(t-tUlt)/1000:0;tUlt=t;
      if(q.loop){if(!arr&&t>pausaAte){fi=(fi+dt*11)%s.n;}desenha(s,Math.floor(fi)%s.n);}
      else{if(tocando){var nx=fi+dir*dt*22;var alvo=Math.round(nx);if(s.pronto(Math.min(s.n-1,Math.max(0,alvo)))){fi=nx;}
        if(fi>=s.n-1){fi=s.n-1;icone(false);}if(fi<=0&&dir<0){fi=0;icone(false);}}
        desenha(s,fi);marcaEt(s);}}
    function progresso(s){if(modo&&seqs[modo]&&seqs[modo].s===s){carga.style.width=(s.ok/s.n*100)+'%';pl.classList.toggle('pronto',s.ok>=s.n);}}
    Object.keys(seqs).forEach(function(m){seqs[m].s.cb.push(progresso);});
    function escolhe(m){modo=m;ultimo=-1;bts.forEach(function(b){b.classList.toggle('on',b.dataset.modo===m);});
      pl.classList.remove('giro','ilha','mont','fotos','troca','placas','anim','seq','pronto');pl.classList.add(m);
      var an=false;anims.forEach(function(a){var on=a.dataset.modo===m,v=a.querySelector('video');a.classList.toggle('on',on);if(on)an=true;
        if(v&&!pdf){if(on){try{v.currentTime=0;}catch(_){}v.play().catch(function(){});}else v.pause();}});
      legs.forEach(function(l){l.classList.toggle('on',l.dataset.modo===m);});if(an)pl.classList.add('anim');
      if(m==='fotos'){var th=pl.querySelector('.m6-th.on')||pl.querySelector('.m6-th');if(th)img.src=th.dataset.src;return;}
      var q=seqs[m];if(!q)return;pl.classList.add('seq');q.s.carrega();progresso(q.s);
      if(q.loop){fi=0;}else{fi=0;dir=1;icone(true);}
      desenha(q.s,fi);}
    bts.forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();escolhe(b.dataset.modo);});});
    sec.__passo=function(d){var vb=vis(),i=-1;vb.forEach(function(b,k){if(b.dataset.modo===modo)i=k;});var k=i+d;if(i<0||k<0||k>=vb.length)return false;escolhe(vb[k].dataset.modo);return true;};
    [].forEach.call(pl.querySelectorAll('.m6-th'),function(b){b.addEventListener('click',function(e){e.stopPropagation();[].forEach.call(pl.querySelectorAll('.m6-th'),function(x){x.classList.toggle('on',x===b);});img.src=b.dataset.src;});});
    if(rg){rg.addEventListener('input',function(e){e.stopPropagation();icone(false);fi=+rg.value;});rg.addEventListener('click',para);rg.addEventListener('pointerdown',para);}
    if(play)play.addEventListener('click',function(e){e.stopPropagation();var s=seqs.mont.s;if(tocando){icone(false);return;}if(fi>=s.n-1)fi=0;dir=1;icone(true);});
    ets.forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();icone(false);fi=+b.dataset.t*(seqs.mont.s.n-1);});});
    /* arrastar para girar */
    pl.addEventListener('pointerdown',function(e){if(!(modo==='giro'||modo==='ilha')||e.target.closest('button,input'))return;e.stopPropagation();arr={x:e.clientX,f:fi};pl.classList.add('arrastando');try{pl.setPointerCapture(e.pointerId);}catch(_){}});
    pl.addEventListener('pointermove',function(e){if(!arr)return;var s=seqs[modo].s,k=pl.getBoundingClientRect().width/900;fi=((arr.f-(e.clientX-arr.x)/(7*k))%s.n+s.n)%s.n;});
    function solta(){if(!arr)return;arr=null;pl.classList.remove('arrastando');pausaAte=performance.now()+2500;}
    pl.addEventListener('pointerup',solta);pl.addEventListener('pointercancel',solta);
    ['click','touchstart','touchend'].forEach(function(ev){pl.addEventListener(ev,para,{passive:true});});
    if(pdf)return;
    quandoAtiva(sec,function(){ativo=true;tUlt=0;nativo();var vb=vis();escolhe(vb[document.documentElement.dataset.dir==='-1'?vb.length-1:0].dataset.modo);
        Object.keys(seqs).forEach(function(m,i){setTimeout(function(){if(ativo)seqs[m].s.carrega();},1200+i*1500);});raf=requestAnimationFrame(loop);},
      function(){ativo=false;cancelAnimationFrame(raf);icone(false);});
  });
  /* três montagens juntas, em loop */
  document.querySelectorAll('.mt6-c[data-base]').forEach(function(c){
    var sec=c.closest('.tela'),s=Seq(c.dataset.base,+c.dataset.n),cv=document.createElement('canvas');cv.width=900;cv.height=720;c.prepend(cv);
    var ctx=cv.getContext('2d'),et=c.querySelector('.mt6-et'),nomes=JSON.parse(c.dataset.et||'[]'),raf=0,fi=0,t0=0,ult=-1;
    function loop(t){raf=requestAnimationFrame(loop);if(!t0)t0=t;var dur=s.n/22+1.6,u=((t-t0)/1000)%dur,alvo=Math.min(s.n-1,Math.floor(u*22));
      var j=alvo;while(j>=0&&!s.pronto(j))j--;if(j>=0&&j!==ult){ult=j;ctx.drawImage(s.bm[j],0,0,900,720);
        var v=j/(s.n-1),nm='';nomes.forEach(function(p){if(v+1e-6>=p[1]*.9)nm=p[0];});if(et)et.textContent=nm;}}
    if(pdf)return;
    quandoAtiva(sec,function(){s.carrega();t0=0;raf=requestAnimationFrame(loop);},function(){cancelAnimationFrame(raf);});
  });
})();
/* ===== ponta, peça por peça: pontos sobre o render (componente da apresentação Sapólio, adaptado ao deck) ===== */
(function(){
  var html=document.documentElement;
  [].forEach.call(document.querySelectorAll('.tela.pp2'),function(t){
    var dados=JSON.parse(t.querySelector('script.dados-fichas').textContent);
    var quadro=t.querySelector('.pp2-quadro'),lista=t.querySelector('.pp2-lista'),box=t.querySelector('.pp2-conteudo'),zoom=t.querySelector('.pp2-zoom img'),k=-1;
    function dd(n){return (n<10?'0':'')+n;}
    dados.forEach(function(d){var im=new Image();im.src=d.zoom;});
    dados.forEach(function(d,i){
      var b=document.createElement('button');b.type='button';b.className='pto';b.textContent=i+1;b.style.left=d.x+'%';b.style.top=d.y+'%';b.setAttribute('aria-label',dd(i+1)+', '+d.tipo+': '+d.titulo);
      b.addEventListener('click',function(e){e.stopPropagation();usa(i);});quadro.appendChild(b);
      var c=document.createElement('button');c.type='button';c.innerHTML='<span>'+dd(i+1)+'</span>'+d.tipo;
      c.addEventListener('click',function(e){e.stopPropagation();usa(i);});lista.appendChild(c);
    });
    function usa(i){
      if(i===k)return;k=i;var d=dados[i];
      [].forEach.call(quadro.querySelectorAll('.pto'),function(b,j){b.classList.toggle('on',j===i);});
      [].forEach.call(lista.querySelectorAll('button'),function(b,j){b.classList.toggle('on',j===i);});
      if(zoom.getAttribute('src')!==d.zoom){zoom.classList.add('sai');setTimeout(function(){zoom.src=d.zoom;zoom.classList.remove('sai');},180);}
      box.innerHTML='<div class="conteudo"><span class="olho">'+dd(i+1)+' · '+d.tipo+'</span><h3>'+d.titulo+'</h3><p>'+d.texto+'</p><div class="mat">'+(d.mat||[]).map(function(m){return '<span>'+m+'</span>';}).join('')+'</div></div>';
    }
    usa(0);
    t.__passo=function(dir){var n=k+dir;if(n<0||n>=dados.length)return false;usa(n);return true;};
    var on=false;function chk(){var a=t.classList.contains('ativa');if(a&&!on){on=true;usa(html.dataset.dir==='-1'?dados.length-1:0);}else if(!a)on=false;}
    new MutationObserver(chk).observe(t,{attributes:true,attributeFilter:['class']});chk();
  });
})();
