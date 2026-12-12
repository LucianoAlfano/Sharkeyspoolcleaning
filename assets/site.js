(function(){
  var d=document,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))};
  d.documentElement.classList.add('js');

  /* nav */
  var nav=$('#nav'),burger=$('#burger'),links=$('#links'),inner=d.body.classList.contains('inner');
  function onScroll(){
    nav.classList.toggle('solid',inner||window.scrollY>40);
    var mb=$('.mbar');if(mb)mb.classList.toggle('show',window.scrollY>260);
    var bg=$('#heroBg');
    if(bg&&window.scrollY<window.innerHeight*1.2){bg.style.transform='translateY('+(window.scrollY*0.18)+'px)';var wc=$('#heroWater');if(wc)wc.style.transform=bg.style.transform}
  }
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  function closeMenu(){links.classList.remove('open');nav.classList.remove('menu');burger.setAttribute('aria-expanded','false')}
  burger.addEventListener('click',function(){
    var o=links.classList.toggle('open');nav.classList.toggle('menu',o);nav.classList.add('solid');burger.setAttribute('aria-expanded',o)
  });
  $$('a',links).forEach(function(a){a.addEventListener('click',closeMenu)});

  /* reveal */
  var rv=$$('.rv');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1,rootMargin:'0px 0px -40px 0px'});
    rv.forEach(function(el){io.observe(el)});
  }else{rv.forEach(function(el){el.classList.add('in')})}

  /* gallery filter */
  var chips=$$('.chip');
  chips.forEach(function(c){c.addEventListener('click',function(){
    chips.forEach(function(x){x.classList.toggle('on',x===c)});
    var cat=c.getAttribute('data-cat');
    $$('.grid figure').forEach(function(f){f.classList.toggle('hide',cat!=='all'&&f.getAttribute('data-cat')!==cat)});
  })});

  /* lightbox */
  var lb=$('#lb');
  if(lb){
    var lbi=$('#lbi'),lbc=$('#lbc'),idx=0,list=[];
    var visible=function(){return $$('.grid figure').filter(function(f){return !f.classList.contains('hide')})};
    function show(i){
      idx=(i+list.length)%list.length;
      var im=$('img',list[idx]);
      lbi.src=im.getAttribute('src');lbi.alt=im.alt;lbc.textContent=($('figcaption',list[idx])||{}).textContent||'';
    }
    function open(f){list=visible();show(list.indexOf(f));lb.classList.add('on');$('#lbx').focus()}
    function close(){lb.classList.remove('on')}
    $$('.grid figure').forEach(function(f){
      f.addEventListener('click',function(){open(f)});
      f.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(f)}});
    });
    $('#lbx').onclick=close;$('#lbp').onclick=function(){show(idx-1)};$('#lbn').onclick=function(){show(idx+1)};
    lb.addEventListener('click',function(e){if(e.target===lb)close()});
    d.addEventListener('keydown',function(e){
      if(!lb.classList.contains('on'))return;
      if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(idx-1);if(e.key==='ArrowRight')show(idx+1);
    });
  }

  /* estimate form -> email / text / copy */
  var form=$('#form');
  if(form){
    var EMAIL='sharkeyspoolcleaningllc@gmail.com',PHONE='+18435167512';
    var q=new URLSearchParams(location.search),svc=q.get('service');
    var map={regular:'Regular pool cleaning',weekly:'Regular pool cleaning',biweekly:'Regular pool cleaning',onetime:'One-time cleaning',repairs:'Pool repairs or equipment'};
    if(svc&&map[svc]){$('#sv').value=map[svc];if(svc==='biweekly'&&!$('#nt').value)$('#nt').value='Interested in bi-weekly service.';if(svc==='weekly'&&!$('#nt').value)$('#nt').value='Interested in weekly service.'}
    var msg=function(){
      var v=function(id){return $('#'+id).value.trim()};
      var L=['Hi Kevin, I\'d like a free estimate from Sharkey\'s Pool Cleaning.'];
      if(v('nm'))L.push('Name: '+v('nm'));
      if(v('ph'))L.push('Phone: '+v('ph'));
      L.push('Pool: '+v('pt'));
      L.push('Looking for: '+v('sv'));
      if(v('nt'))L.push('Notes: '+v('nt'));
      return L.join('\n');
    };
    var sync=function(){
      var m=msg();
      $('#mailBtn').href='mailto:'+EMAIL+'?subject='+encodeURIComponent('Free estimate request')+'&body='+encodeURIComponent(m);
      $('#smsBtn').href='sms:'+PHONE+'?&body='+encodeURIComponent(m);
    };
    $$('#form input,#form select,#form textarea').forEach(function(el){el.addEventListener('input',sync);el.addEventListener('change',sync)});
    form.addEventListener('submit',function(e){e.preventDefault()});
    sync();
    var cb=$('#copyBtn'),hint=$('#hint'),orig=hint.textContent;
    cb.addEventListener('click',function(){
      var m=msg();
      function done(ok){
        cb.classList.toggle('ok',ok);cb.textContent=ok?'Copied!':'Copy message';
        hint.textContent=ok?'Copied. Paste it into an email or text to 843-516-7512.':'Copying was blocked here. Please call or text 843-516-7512, or email '+EMAIL+'.';
        setTimeout(function(){cb.classList.remove('ok');cb.textContent='Copy message';hint.textContent=orig},3500);
      }
      try{navigator.clipboard.writeText(m).then(function(){done(true)},function(){done(false)})}catch(err){done(false)}
    });
  }
})();
