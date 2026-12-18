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
