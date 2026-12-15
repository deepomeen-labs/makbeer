(function(){
document.documentElement.classList.add('js');
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function stage(el){
  var imgs=[].slice.call(el.querySelectorAll('img[data-x]')),cap=el.querySelector('.cap'),chips=el.querySelector('.chips'),
      names={},played=false,timer=null;
  function show(x){imgs.forEach(function(i){i.classList.toggle('on',i.dataset.x===String(x))});
    [].forEach.call(chips.children,function(b){b.setAttribute('aria-pressed',b.dataset.x===String(x))});
    cap.textContent=x===1?el.dataset.normal:el.dataset.step.replace('{n}',x)}
  [].forEach.call(chips.children,function(b){b.addEventListener('click',function(){stop();show(+b.dataset.x)})});
  function stop(){played=true;if(timer){clearTimeout(timer);timer=null}}
  show(rm?8:1);
  if(rm||!('IntersectionObserver' in window)){show(8);return}
  var order=[1,2,4,8],n=0;
  function tick(){if(played)return;n++;if(n<order.length){show(order[n]);timer=setTimeout(tick,1300)}}
  new IntersectionObserver(function(es,o){es.forEach(function(e){if(e.isIntersecting&&e.intersectionRatio>.6&&!played){played=false;o.disconnect();timer=setTimeout(tick,900)}})},{threshold:[.6]}).observe(el);
}
[].forEach.call(document.querySelectorAll('.zstage[data-normal]'),stage);
var box=document.querySelector('.car-box');
if(!box)return;
var row=box.querySelector('.slides'),slides=[].slice.call(row.children),dots=box.querySelector('.dots'),cur=0,rtl=document.dir==='rtl'||document.documentElement.dir==='rtl';
slides.forEach(function(s,i){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',dots.dataset.slide.replace('{n}',i+1).replace('{m}',slides.length));
  b.addEventListener('click',function(){go(i)});dots.appendChild(b)});
function mark(i){cur=i;[].forEach.call(dots.children,function(b,k){if(k===i)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
  slides.forEach(function(s,k){s.setAttribute('aria-label',dots.dataset.slide.replace('{n}',k+1).replace('{m}',slides.length))})}
function go(i){i=Math.max(0,Math.min(slides.length-1,i));slides[i].scrollIntoView({behavior:rm?'auto':'smooth',inline:'center',block:'nearest'});mark(i)}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&e.intersectionRatio>=.6)mark(slides.indexOf(e.target))})},{root:row,threshold:[.6]});
slides.forEach(function(s){io.observe(s)});
box.querySelector('.prev').addEventListener('click',function(){go(cur-1)});
box.querySelector('.next').addEventListener('click',function(){go(cur+1)});
row.addEventListener('keydown',function(e){var k=e.key;if(k==='ArrowRight'){e.preventDefault();go(cur+(rtl?-1:1))}else if(k==='ArrowLeft'){e.preventDefault();go(cur+(rtl?1:-1))}});
mark(0);
})();
