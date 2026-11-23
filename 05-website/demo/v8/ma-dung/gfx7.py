# -*- coding: utf-8 -*-
"""Lớp v7: logo gốc (PNG) thay bản vector bị cắt đỉnh chữ, thanh menu nổi kiểu hiện đại
có bảng lĩnh vực, và lớp chuyển động công nghệ (xung dữ liệu, lưới hạt, hiện dần khi cuộn)."""
import re, base64, io

CY, TEAL, GREEN, AM = '#35C2F0', '#2DD4BF', '#6EE7A8', '#FFC21A'


def logo_data_uri(png_path, height=200):
    from PIL import Image
    im = Image.open(png_path).convert('RGBA')
    im = im.crop(im.getbbox())
    w = round(im.width * height / im.height)
    im = im.resize((w, height), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode(), w, height


CHEV = '<svg class="chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
ARROW = '<svg class="arw" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'

CSS7 = """
/* ===== v7: menu nổi, chuyển động ===== */
.logo{display:block;width:auto}
.top{position:sticky;top:0;z-index:60;background:none;border:0;padding:12px 0 0;margin-bottom:-80px;pointer-events:none}
.top .bar{pointer-events:auto;position:relative;background:#fff;border-radius:18px;min-height:68px;max-width:1180px;width:calc(100% - 28px);margin:0 auto;padding:0 12px 0 22px;box-shadow:0 12px 36px rgba(5,13,32,.30),0 0 0 1px rgba(255,255,255,.7);transition:box-shadow .25s,min-height .25s}
.top.scr .bar{box-shadow:0 8px 26px rgba(11,27,63,.16),0 0 0 1px #DFE5F0}
.top .bar::after{content:'';position:absolute;left:20px;right:20px;bottom:0;height:2px;border-radius:2px;background:linear-gradient(90deg,#1668D6,#35C2F0,#2DD4BF);transform:scaleX(var(--sp,0));transform-origin:left;transition:transform .1s linear}
.hero .hgrid{padding-top:150px}
.phead{padding-top:140px}
.chev{width:14px;height:14px;margin-left:4px;vertical-align:-2px;transition:transform .25s}
.arw{width:15px;height:15px;transition:transform .25s}
@media(min-width:981px){
 nav{gap:2px;flex-wrap:nowrap}
 nav>a,nav .dd>a{position:relative;padding:10px 14px;border-radius:10px;font-weight:500;font-size:15px;color:#1B2233;transition:color .2s,background .2s;white-space:nowrap}
 nav>a:hover,nav>a.act,nav .dd>a:hover,nav .dd>a.act{box-shadow:none;background:none;color:#1B3FA0}
 nav>a.act,nav .dd>a.act{background:linear-gradient(120deg,#EEF4FF,#E4FBF5);font-weight:600}
 nav>a:not(.btn)::after,nav .dd>a::after{content:'';position:absolute;left:14px;right:14px;bottom:4px;height:2px;border-radius:2px;background:linear-gradient(90deg,#1668D6,#2DD4BF);transform:scaleX(0);transform-origin:left;transition:transform .28s cubic-bezier(.2,.7,.2,1)}
 nav>a:not(.btn):hover::after,nav .dd:hover>a::after,nav .dd:focus-within>a::after{transform:scaleX(1)}
 .dd:hover .chev,.dd:focus-within .chev{transform:rotate(180deg)}
 nav a.btn.blue,nav a.btn.blue.act{margin-left:10px;border-radius:12px;padding:11px 18px;color:#fff;font-weight:600;background:linear-gradient(120deg,#1B3FA0,#1668D6 55%,#17A3B8);position:relative;overflow:hidden;display:inline-flex;gap:8px;align-items:center;box-shadow:0 6px 18px rgba(22,104,214,.35)}
 nav a.btn.blue:hover{color:#fff;background:linear-gradient(120deg,#1668D6,#1FA7D8 60%,#2DD4BF)}
 nav a.btn.blue:hover .arw{transform:translateX(3px)}
 nav a.btn.blue::before{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 32%,rgba(255,255,255,.38) 50%,transparent 68%);transform:translateX(-120%);animation:sheen 4.5s ease-in-out infinite}
 .ddm,.dd:hover .ddm,.dd:focus-within .ddm{display:grid}
 .ddm{grid-template-columns:1fr 1fr;gap:6px;left:50%;margin-left:-340px;width:680px;min-width:0;top:calc(100% + 16px);padding:14px;border-radius:18px;border:1px solid #E3E7EE;box-shadow:0 26px 64px rgba(11,27,63,.24);visibility:hidden;opacity:0;transform:translateY(10px);transition:opacity .22s,transform .22s,visibility .22s}
 .ddm::before{content:'';position:absolute;left:0;right:0;top:-18px;height:18px}
 .dd:hover .ddm,.dd:focus-within .ddm{visibility:visible;opacity:1;transform:none}
}
.ddm a.mm{display:grid;grid-template-columns:48px 1fr;gap:12px;align-items:center;padding:12px;border-radius:12px;white-space:normal;box-shadow:none;transition:background .2s,transform .2s}
.ddm a.mm:hover{background:linear-gradient(120deg,#EEF4FF,#E4FBF5);transform:translateX(3px)}
.mm b{display:block;font-weight:600;color:#0B1B3F;font-size:15px;line-height:1.3}
.mm i{display:block;font-size:12.5px;color:#55607A;margin-top:2px}
.ddm a.mmall{grid-column:1/-1;display:flex;align-items:center;gap:8px;border-top:1px solid #E3E7EE;border-radius:0;margin-top:6px;padding:14px 12px 6px;font-weight:600;color:#1B3FA0;box-shadow:none}
.ddm a.mmall:hover{background:none}.ddm a.mmall:hover .arw{transform:translateX(4px)}
@keyframes sheen{0%,55%{transform:translateX(-120%)}85%,100%{transform:translateX(120%)}}
@media(max-width:980px){
 .top{position:sticky}
 .top nav{left:14px;right:14px;top:calc(100% + 8px);border-radius:16px;border:1px solid #E3E7EE;pointer-events:auto}
 .ddm a.mm{grid-template-columns:36px 1fr;padding:8px 6px}.mm .hx{width:36px;height:36px}
 .ddm a.mmall{display:none}
 .hero .hgrid{padding-top:128px}.phead{padding-top:124px}
 .burger{border-radius:12px}
}
/* đầu trang: lưới hạt, quầng sáng theo con trỏ, chữ chuyển sắc */
.hero>.hnet{position:absolute;inset:0;width:100%;height:100%;z-index:0;-webkit-mask-image:linear-gradient(90deg,transparent 18%,#000 62%);mask-image:linear-gradient(90deg,transparent 18%,#000 62%);opacity:.75}
.hero>.hglow{position:absolute;inset:0;z-index:0;pointer-events:none;background:radial-gradient(420px circle at var(--mx,72%) var(--my,42%),rgba(53,194,240,.18),transparent 62%);transition:background .2s}
.hero h1 em{background-size:220% 100%;animation:shim 7s ease-in-out infinite alternate}
@keyframes shim{from{background-position:0 0}to{background-position:100% 0}}
.hero .eyebrow,.hero h1,.hero .hgrid p,.hero .btns{animation:rise .8s cubic-bezier(.2,.7,.2,1) both}
.hero h1{animation-delay:.08s}.hero .hgrid p{animation-delay:.18s}.hero .btns{animation-delay:.28s}
.hart{animation:pop 1.1s cubic-bezier(.2,.7,.2,1) .15s both}
@keyframes rise{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
@keyframes pop{from{opacity:0;transform:translateY(26px) scale(.96)}to{opacity:1;transform:none}}
.hero::after,.phead::after{content:''}
.scanl{position:absolute;left:0;right:0;bottom:0;height:2px;z-index:2;background:linear-gradient(90deg,transparent,#35C2F0,#2DD4BF,transparent) no-repeat;background-size:40% 100%;animation:scan 5.5s linear infinite}
@keyframes scan{from{background-position:-70% 0}to{background-position:170% 0}}
/* chuyển động trong hình */
.gz{animation:gz 4.2s ease-in-out infinite alternate}
@keyframes gz{from{stroke-dasharray:20 100}to{stroke-dasharray:80 100}}
.pl{animation:pl 2.4s ease-in-out infinite}
@keyframes pl{0%,100%{opacity:.35}50%{opacity:1}}
.trc{animation:trc 2.6s linear infinite}
@keyframes trc{to{stroke-dashoffset:-64}}
/* hiện dần khi cuộn, chuyển trang */
.view.on{animation:vin .5s ease both}
@keyframes vin{from{opacity:0}to{opacity:1}}
.js .rv{opacity:0;transform:translateY(24px);transition:opacity .7s cubic-bezier(.2,.7,.2,1),transform .7s cubic-bezier(.2,.7,.2,1);transition-delay:var(--d,0ms)}
.js .rv.in{opacity:1;transform:none}
.js .step.rv::before{transform:scaleX(0);transform-origin:left;transition:transform .9s cubic-bezier(.2,.7,.2,1);transition-delay:calc(var(--d,0ms) + .15s)}
.js .step.rv.in::before{transform:scaleX(1)}
/* quầng sáng theo con trỏ chỉ nằm trên phần hình nền tối, không phủ lên chữ nền trắng */
.gart{position:relative}
.gart::after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(220px circle at var(--gx,50%) var(--gy,50%),rgba(53,194,240,.22),transparent 62%);opacity:0;transition:opacity .25s}
.gcard:hover .gart::after{opacity:1}
.gask{position:relative}
.gask::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(280px circle at var(--gx,50%) var(--gy,50%),rgba(53,194,240,.18),transparent 62%);opacity:0;transition:opacity .25s}
.gask:hover::after{opacity:1}
.gcard{transition:transform .25s cubic-bezier(.2,.7,.2,1),box-shadow .25s,border-color .25s}
.gcard:hover{transform:translateY(-4px)}
.js .gcard.rv.in{transition:transform .25s cubic-bezier(.2,.7,.2,1),box-shadow .25s,border-color .25s,opacity .7s;transition-delay:0s,0s,0s,var(--d,0ms)}
.js .gcard.rv.in:hover{transform:translateY(-4px)}
.gcard .gart svg{transition:transform .6s cubic-bezier(.2,.7,.2,1)}.gcard:hover .gart svg{transform:scale(1.06)}
.gart{overflow:hidden}
.cta::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.07) 50%,transparent 60%) no-repeat;background-size:60% 100%;animation:scan 7s linear infinite}
.btn.amber{position:relative;overflow:hidden}
.btn.amber::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 32%,rgba(255,255,255,.5) 50%,transparent 68%);transform:translateX(-120%);animation:sheen 5s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){
 .js .rv{opacity:1;transform:none;transition:none}.js .step.rv::before{transform:none}
 .gz,.pl,.trc,.scanl,.cta::after,.btn.amber::after,nav a.btn.blue::before,.hero h1 em,.hero .eyebrow,.hero h1,.hero .hgrid p,.hero .btns,.hart,.view.on{animation:none}
}
"""

JS7 = r"""<script>
(function(){
 var d=document,root=d.documentElement;root.classList.add('js');
 var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 var top=d.querySelector('.top');
 function onScroll(){var y=window.scrollY||0,h=d.documentElement.scrollHeight-innerHeight;top.classList.toggle('scr',y>40);top.style.setProperty('--sp',h>0?Math.min(1,y/h):0)}
 addEventListener('scroll',onScroll,{passive:true});addEventListener('hashchange',function(){setTimeout(onScroll,30)});onScroll();
 // hiện dần khi cuộn
 var sel='.shead,.gcard,.ben>div,.step,.arch,.ncard,.pcard,.svc,.split>*,.ctag,.ovl,.banner,details,.three>div,.abgrid>*,.facts>*,.tagx>*,.dlist>*,.form,.cinfo,.caps';
 var els=[].slice.call(d.querySelectorAll(sel));
 els.forEach(function(e){e.classList.add('rv');var i=[].indexOf.call(e.parentNode.children,e);e.style.setProperty('--d',Math.min(i,6)*70+'ms')});
 if('IntersectionObserver' in window&&!reduce){
  var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.06});
  els.forEach(function(e){io.observe(e)});
 }else els.forEach(function(e){e.classList.add('in')});
 // quầng sáng theo con trỏ trên phần hình của thẻ
 if(!reduce&&matchMedia('(hover:hover)').matches)[].forEach.call(d.querySelectorAll('.gcard'),function(c){
  var a=c.querySelector('.gart')||c;
  c.addEventListener('pointermove',function(e){var r=a.getBoundingClientRect();
   a.style.setProperty('--gx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');a.style.setProperty('--gy',((e.clientY-r.top)/r.height*100).toFixed(1)+'%')});
 });
 // đầu trang: quầng sáng theo con trỏ và lưới hạt
 var hero=d.querySelector('.hero'),cv=d.querySelector('.hnet');
 if(hero&&!reduce)hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect(),g=hero.querySelector('.hglow');
  g.style.setProperty('--mx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');g.style.setProperty('--my',((e.clientY-r.top)/r.height*100).toFixed(1)+'%')});
 if(hero&&cv&&cv.getContext){
  var cx=cv.getContext('2d'),W=0,H=0,P=[],run=false,raf=0;
  function size(){var r=hero.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);
   var n=Math.round(Math.min(64,Math.max(18,W*H/26000)));P=[];for(var i=0;i<n;i++)P.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.28,vy:(Math.random()-.5)*.28,r:Math.random()*1.6+.6})}
  function draw(){cx.clearRect(0,0,W,H);for(var i=0;i<P.length;i++){var p=P[i];p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
    for(var j=i+1;j<P.length;j++){var q=P[j],dx=p.x-q.x,dy=p.y-q.y,dd=dx*dx+dy*dy;if(dd<19600){cx.strokeStyle='rgba(120,215,255,'+(.26*(1-dd/19600)).toFixed(3)+')';cx.lineWidth=1;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(q.x,q.y);cx.stroke()}}
    cx.fillStyle='rgba(170,240,255,.75)';cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.283);cx.fill()}
   if(run)raf=requestAnimationFrame(draw)}
  function start(){if(run||reduce)return;run=true;raf=requestAnimationFrame(draw)}function stop(){run=false;cancelAnimationFrame(raf)}
  size();draw();addEventListener('resize',function(){size();if(!run)draw()});
  if('IntersectionObserver' in window)new IntersectionObserver(function(en){en[0].isIntersecting&&!d.hidden?start():stop()}).observe(hero);else start();
  d.addEventListener('visibilitychange',function(){d.hidden?stop():(hero.getBoundingClientRect().bottom>0&&hero.offsetParent&&start())});
 }
})();
</script>"""


def pulses(cx=450, w=176, h=88, t=18, ys=(176, 338, 500)):
    """Xung dữ liệu chạy từ tầng dưới lên tầng trên dọc các cạnh khối sáng."""
    o = []
    k = 0
    for up, low in ((ys[1], ys[2]), (ys[0], ys[1])):
        for x, y0, y1 in ((cx - w, low, up + t), (cx + w, low, up + t), (cx, low + h, up + h + t)):
            for ph in (0, 1.3):
                b = (k * .37 + ph) % 2.6
                o.append('<circle cx="%d" cy="%d" r="3.2" fill="#E4FFF8" filter="url(#glow-s)" opacity="0">'
                         '<animate attributeName="cy" values="%d;%d" dur="2.6s" begin="%.2fs" repeatCount="indefinite"/>'
                         '<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.8;1" dur="2.6s" begin="%.2fs" repeatCount="indefinite"/></circle>'
                         % (x, y0, y0, y1, b, b))
            k += 1
    # vòng lan tỏa quanh nút trung tâm của tầng Giải pháp
    hx, hy = cx + (.12 - .02) * w / 2, ys[0] + (.12 + .02) * h / 2
    for b in (0, 1.4):
        o.append('<ellipse cx="%.1f" cy="%.1f" rx="6" ry="3" fill="none" stroke="%s" stroke-width="1.6" opacity="0">'
                 '<animate attributeName="rx" values="6;60" dur="2.8s" begin="%.1fs" repeatCount="indefinite"/>'
                 '<animate attributeName="ry" values="3;30" dur="2.8s" begin="%.1fs" repeatCount="indefinite"/>'
                 '<animate attributeName="opacity" values="0;.9;0" dur="2.8s" begin="%.1fs" repeatCount="indefinite"/></ellipse>' % (hx, hy, AM, b, b, b))
    return ''.join(o)


def apply(t, fields, hexicon, logo_png):
    # 1. logo gốc
    uri, lw, lh = logo_data_uri(logo_png)
    n_logo = [0]

    def lg(m):
        n_logo[0] += 1
        return '<img class="logo" style="height:%s" src="%s" width="%d" height="%d" alt="DTS Industrial Digital">' % (m.group(1), uri, lw, lh)
    t = re.sub(r'<svg class="logo" style="height:(\d+px)"[^>]*>(?:(?!</svg>).)*</svg>', lg, t, flags=re.S)
    assert n_logo[0] == 2, n_logo[0]
    t = t.replace('style="height:46px" src=', 'style="height:44px" src=', 1)
    # 2. menu: bảng lĩnh vực, mũi tên
    mm = ''.join('<a class="mm" href="#%s">%s<span><b>%s</b><i>%s</i></span></a>' % (f['id'], hexicon(f['ic'], 48), f['vi'], f['en']) for f in fields)
    mm += '<a class="mmall" href="#giai-phap">Tất cả lĩnh vực %s</a>' % ARROW
    t, n = re.subn(r'(<div class="ddm">).*?(</div>)', lambda m: m.group(1) + mm + m.group(2), t, count=1, flags=re.S)
    assert n == 1
    old = 'Giải pháp và sản phẩm <span aria-hidden="true">▾</span>'
    assert old in t
    t = t.replace(old, 'Giải pháp và sản phẩm' + CHEV, 1)
    old = '<a class="btn blue sm" href="#lien-he" data-nav="lien-he">Liên hệ</a>'
    assert old in t
    t = t.replace(old, '<a class="btn blue sm" href="#lien-he" data-nav="lien-he">Liên hệ' + ARROW + '</a>', 1)
    # 3. đầu trang: lưới hạt, quầng sáng, vạch quét; xung dữ liệu trong hình ba tầng
    assert '<div class="hero">' in t
    t = t.replace('<div class="hero">', '<div class="hero"><canvas class="hnet" aria-hidden="true"></canvas><div class="hglow"></div><div class="scanl"></div>', 1)
    m = re.search(r'<svg viewBox="0 0 760 650"(?:(?!</svg>).)*', t, re.S)
    assert m
    t = t[:m.end()] + pulses() + t[m.end():]
    t, n = re.subn(r'(<div class="phead">)', r'\1<div class="scanl"></div>', t)
    assert n >= 8, n
    # 4. chuyển động trong hình: vòng đo, quầng vi mạch, dòng chạy trên đường mạch, gói tin trên sơ đồ
    t = t.replace('pathLength="100" stroke-dasharray="68 100"', 'class="gz" pathLength="100" stroke-dasharray="68 100"')
    t = re.sub(r'(<polygon points="[^"]*" fill="none" stroke="#2DD4BF" stroke-width="[\d.]+" filter="url\(#glow-s\)")', r'\1 class="pl"', t)

    def trace(m):
        return m.group(0) + m.group(0).replace('stroke="#7FD8FF"', 'stroke="#E4FFF8" class="trc" stroke-dasharray="7 25"').replace('stroke-opacity=".85"', '')
    t = re.sub(r'<polyline points="[^"]*" fill="none" stroke="#7FD8FF"[^>]*/>', trace, t)

    k = [0]

    def packet(m):
        x1, y, x2 = int(m.group(1)), int(m.group(2)), int(m.group(3))
        k[0] += 1
        b = (k[0] % 3) * .6
        return m.group(0) + ('<circle cy="%d" r="4.2" fill="#E4FFF8" filter="url(#glow-s)"><animate attributeName="cx" values="%d;%d" dur="1.8s" begin="%.1fs" repeatCount="indefinite"/></circle>' % (y, x1, x2, b))
    t = re.sub(r'<line x1="(\d+)" y1="(\d+)" x2="(\d+)" y2="\d+" stroke="#2DD4BF" stroke-width="2.6"[^>]*class="flow"/>', packet, t)
    assert k[0] >= 3, k[0]
    t = t.replace('</style>', CSS7 + '</style>', 1)
    assert t.count('</body>') == 1
    t = t.replace('</body>', JS7 + '</body>')
    return t
