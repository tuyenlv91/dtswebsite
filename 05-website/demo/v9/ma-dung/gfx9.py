# -*- coding: utf-8 -*-
"""Lớp v9: hiệu ứng rê chuột cho mọi nút và liên kết; đầu các trang con có chuyển động
(lưới hạt, quầng sáng trôi, tiểu cảnh nổi riêng từng trang, chữ hiện dần); chân trang rõ tiêu đề."""
import re
import build_v2 as v2
import build_v3 as v3
from gfx6 import scene, mk_iso, box, rect, line
from gfx7 import ARROW
from gfx8 import obj
from build_v2 import P

CY, TEAL, GREEN, AM = '#35C2F0', '#2DD4BF', '#6EE7A8', '#FFC21A'


def rising(cx, y0, spread=70):
    o = []
    for k, dx in enumerate((-.8, -.35, .1, .5, .85)):
        x = cx + dx * spread
        b = k * .7
        o.append('<circle cx="%.0f" cy="%d" r="2.4" fill="#E4FFF8" opacity="0"><animate attributeName="cy" values="%d;%d" dur="3.6s" begin="%.1fs" repeatCount="indefinite"/>'
                 '<animate attributeName="opacity" values="0;.9;0" dur="3.6s" begin="%.1fs" repeatCount="indefinite"/></circle>' % (x, y0, y0, y0 - 120, b, b))
    return ''.join(o)


def face_l(iso, v, u0, z0, u1, z1, fill, extra=''):
    return P([iso(u0, v, z1), iso(u1, v, z1), iso(u1, v, z0), iso(u0, v, z0)], fill, extra)


def face_r(iso, u, v0, z0, v1, z1, fill, extra=''):
    return P([iso(u, v0, z1), iso(u, v1, z1), iso(u, v1, z0), iso(u, v0, z0)], fill, extra)


def bob(body, dur=2.6, dy=6):
    return ('<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -%d;0 0" dur="%.1fs" repeatCount="indefinite"/>%s</g>' % (dy, dur, body))


def part(pid):
    """Hình nổi ở góc phải đầu trang, vẽ theo đúng nghĩa của từng trang."""
    W, H = 300, 250
    cx, cy, w, h, t = 150, 178, 108, 54, 12
    iso = mk_iso(cx, cy, w, h)
    o = ['<svg viewBox="0 0 %d %d" aria-hidden="true">' % (W, H),
         '<ellipse cx="150" cy="200" rx="140" ry="50" fill="url(#g-halo)"/>',
         '<ellipse cx="150" cy="120" rx="150" ry="100" fill="url(#g-halo2)" opacity=".6"/>']
    single = {'phan-mem': 'software', 'he-thong-nhung': 'hardware', 'an-toan-thong-tin': 'security', 'nang-luong': 'energy'}
    if pid in single:
        dy = 28 if pid == 'an-toan-thong-tin' else 0
        o.append(scene(single[pid], cx, cy - 14 + dy, w, h, t))
    elif pid == 'giai-phap':       # bốn lĩnh vực
        ww, hh, tt = 54, 27, 8
        o.append(scene('software', cx, 92, ww, hh, tt))
        o.append(scene('hardware', cx - 62, 136, ww, hh, tt))
        o.append(scene('security', cx + 62, 136, ww, hh, tt))
        o.append(scene('energy', cx, 180, ww, hh, tt))
    elif pid == 'gioi-thieu':      # trụ sở công ty: tòa nhà có cửa sổ sáng đèn
        o.append(v3.tile3(cx, cy, w, h, t, 'soft', None))
        o.append(box(iso, -.78, -.4, -.08, .46, 36, '#2B8AF0'))
        for r in range(2):
            for c in range(4):
                u = -.7 + c * .155
                o.append(face_l(iso, .46, u, 8 + r * 13, u + .09, 16 + r * 13, AM if (r + c) % 4 == 1 else '#C9EEFF'))
        o.append(box(iso, -.04, -.52, .62, .3, 96, '#1E6FD9'))
        for r in range(6):
            for c in range(4):
                u = .03 + c * .145
                o.append(face_l(iso, .3, u, 16 + r * 13, u + .09, 24 + r * 13, AM if (r * 3 + c) % 7 == 2 else '#C9EEFF'))
            for c in range(4):
                v = -.44 + c * .18
                o.append(face_r(iso, .62, v, 16 + r * 13, v + .11, 24 + r * 13, '#8FD0F5' if (r + c) % 5 else AM))
        o.append(face_l(iso, .3, .2, 0, .38, 11, '#0B1B3F', 'stroke="#9FE8FF" stroke-width=".8"'))
        o.append(box(iso, .14, -.3, .42, 0, 104, CY, z0=96))
        (x0, y0), (x1, y1) = iso(.28, -.15, 104), iso(.28, -.15, 128)
        o.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#D7E5FA" stroke-width="2.4" stroke-linecap="round"/><circle class="pl" cx="%.1f" cy="%.1f" r="3.6" fill="%s"/>' % (x0, y0, x1, y1, x1, y1, TEAL))
        for (u, v), col, big in (((-.62, .78), '#9FE8FF', 0), ((-.3, .86), AM, 1), ((.02, .78), '#9FF5E6', 0), ((.3, .9), '#E4FFF8', 0)):
            px, py = iso(u, v)
            k = 1.15 if big else 1
            o.append('<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="#050D20" opacity=".45"/>' % (px, py, 9 * k, 3.5 * k))
            o.append('<path d="M%.1f %.1f v%.1f a%.1f %.1f 0 0 1 %.1f 0 v%.1f z" fill="%s" stroke="#0B1B3F" stroke-width="1"/>' % (px - 7.5 * k, py, -11 * k, 7.5 * k, 7.5 * k, 15 * k, 11 * k, col))
            o.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s" stroke="#0B1B3F" stroke-width="1"/>' % (px, py - 24.5 * k, 6 * k, col))
    elif pid == 'du-an':           # công trình: nhà xưởng mái răng cưa, ống khói, ghim vị trí
        o.append(v3.tile3(cx, cy, w, h, t, 'sol', None))
        o.append(box(iso, .5, -.6, .68, -.42, 74, '#9FB4D8'))
        o.append(face_l(iso, -.42, .5, 58, .68, 66, '#E0483A'))
        o.append(box(iso, -.72, -.5, .36, .42, 30, '#2B8AF0'))
        for k in range(3):
            u0 = -.72 + k * .36
            u1 = u0 + .36
            o.append(P([iso(u0, -.5, 48), iso(u0, .42, 48), iso(u1, .42, 30), iso(u1, -.5, 30)], '#7CC6FF', 'stroke="#fff" stroke-opacity=".4" stroke-width=".8"'))
            o.append(P([iso(u0, .42, 30), iso(u0, .42, 48), iso(u1, .42, 30)], '#1B5FC0'))
        for c in range(4):
            u = -.62 + c * .25
            o.append(face_l(iso, .42, u, 8, u + .14, 20, AM if c == 2 else '#C9EEFF'))
        px, py = iso(-.18, -.04, 48)
        pin = ('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#fff" stroke-opacity=".6" stroke-dasharray="2 4"/>' % (px, py, px, py - 20)
               + bob('<path d="M%.1f %.1f c-13 -17 -21 -27 -21 -39 a21 21 0 1 1 42 0 c0 12 -8 22 -21 39z" fill="%s" stroke="#fff" stroke-width="1.5"/><circle cx="%.1f" cy="%.1f" r="8" fill="#0B1B3F"/>'
                     % (px, py - 22, AM, px, py - 62)))
        o.append(pin)
    elif pid == 'tai-lieu':        # tài liệu: chồng hồ sơ, mũi tên tải về
        o.append(v3.tile3(cx, cy, w, h, t, 'soft', None))
        for k, col in enumerate(('#AFC4E8', '#C7D8F3', '#EAF2FF')):
            o.append(box(iso, -.56 + k * .06, -.66 + k * .06, .38 + k * .06, .46 + k * .06, k * 10 + 6, col, z0=k * 10))
        zi = mk_iso(cx, cy - 26, w, h)
        o.append(rect(zi, -.36, -.46, .14, -.34, '#1B3FA0'))
        for k, ue in enumerate((.36, .24, .4, .14, .32)):
            vv = -.2 + k * .13
            o.append(line(zi, [(-.36, vv), (ue, vv)], '#5B79B8', 2.2))
        ax, ay = iso(.62, .4, 0)
        o.append(bob('<circle cx="%.1f" cy="%.1f" r="19" fill="#0B1B3F" stroke="%s" stroke-width="2"/><path d="M%.1f %.1fv16m-7 -7l7 7l7 -7M%.1f %.1fh16" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
                     % (ax, ay - 40, TEAL, ax, ay - 50, ax - 8, ay - 30), 2.2, 5))
    elif pid == 'tin-tuc':         # tin tức và sự kiện: tờ tin và tấm lịch
        o.append(v3.tile3(cx, cy, w, h, t, 'soft', None))
        o.append(box(iso, -.82, -.34, .2, .7, 5, '#EAF2FF'))
        zi = mk_iso(cx, cy - 5, w, h)
        o.append(rect(zi, -.74, -.26, .12, -.1, '#1B3FA0'))
        o.append(rect(zi, -.74, -.02, -.32, .36, CY))
        for k in range(4):
            vv = .02 + k * .1
            o.append(line(zi, [(-.22, vv), (.12 if k % 2 == 0 else 0, vv)], '#5B79B8', 2))
        for k in range(2):
            vv = .47 + k * .11
            o.append(line(zi, [(-.74, vv), (.12 - k * .3, vv)], '#5B79B8', 2))
        kx, ky, kw, kh = cx + 22, 30, 92, 96
        cal = ['<rect x="%d" y="%d" width="%d" height="%d" rx="12" fill="#F4F8FF" stroke="#9FF5E6" stroke-width="1.6"/>' % (kx, ky, kw, kh),
               '<path d="M%d %d a12 12 0 0 1 12 -12 h%d a12 12 0 0 1 12 12 v14 h-%d z" fill="#E0483A"/>' % (kx, ky + 12, kw - 24, kw)]
        for rx_ in (kx + 24, kx + kw - 24):
            cal.append('<rect x="%d" y="%d" width="7" height="18" rx="3.5" fill="#0B1B3F" stroke="#F4F8FF" stroke-width="1.5"/>' % (rx_ - 3, ky - 8))
        for r in range(3):
            for c in range(4):
                hot = (r, c) == (1, 2)
                cal.append('<rect x="%d" y="%d" width="15" height="14" rx="3" fill="%s"/>' % (kx + 9 + c * 19.5, ky + 36 + r * 19, TEAL if hot else '#C3D2EC'))
        hx_, hy_ = kx + 9 + 2 * 19.5 + 7.5, ky + 36 + 19 + 7
        cal.append('<circle cx="%.1f" cy="%.1f" r="13" fill="none" stroke="%s" stroke-width="2"><animate attributeName="r" values="9;17;9" dur="2.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0;1" dur="2.2s" repeatCount="indefinite"/></circle>' % (hx_, hy_, TEAL))
        o.append(bob(''.join(cal), 3.0, 6))
    else:                          # liên hệ: phong thư, điện thoại, bong bóng trò chuyện
        o.append(v3.tile3(cx, cy, w, h, t, 'hard', None))
        o.append(box(iso, -.76, -.56, .36, .46, 9, '#EAF2FF'))
        zi = mk_iso(cx, cy - 9, w, h)
        o.append(line(zi, [(-.76, -.56), (-.2, 0), (.36, -.56)], '#1B3FA0', 2.6))
        o.append(line(zi, [(-.76, .46), (-.42, .14)], '#8EA6CC', 2))
        o.append(line(zi, [(.36, .46), (.02, .14)], '#8EA6CC', 2))
        o.append(rect(zi, -.28, -.08, -.12, .08, TEAL))
        o.append(box(iso, .54, .26, .82, .34, 50, '#0B1B3F'))
        o.append(face_l(iso, .34, .58, 6, .78, 45, CY, 'stroke="#E4FFF8" stroke-width=".8"'))
        bx, by = cx - 66, 44
        dots = ''.join('<circle cx="%d" cy="%d" r="4.6" fill="%s"><animate attributeName="opacity" values=".25;1;.25" dur="1.4s" begin="%.2fs" repeatCount="indefinite"/></circle>'
                       % (bx + 28 + k * 22, by + 27, TEAL, k * .25) for k in range(3))
        o.append(bob('<path d="M%d %d h74 a14 14 0 0 1 14 14 v26 a14 14 0 0 1 -14 14 h-40 l-14 14 v-14 h-20 a14 14 0 0 1 -14 -14 v-26 a14 14 0 0 1 14 -14z" fill="#0B1B3F" fill-opacity=".8" stroke="#9FF5E6" stroke-width="1.8"/>%s'
                     % (bx + 14, by, dots), 3.0, 6))
    o.append(rising(cx, 150))
    o.append('</svg>')
    return ''.join(o)


CSS9 = """
/* ===== v9 ===== */
/* 1. nút và liên kết: nhận biết khi rê chuột */
.btn{transition:transform .2s cubic-bezier(.2,.7,.2,1),box-shadow .2s,background .2s,color .2s,border-color .2s}
.btn:hover{transform:translateY(-3px)}
.btn:active{transform:translateY(0) scale(.97);transition-duration:.08s}
.btn:focus-visible,.more:focus-visible,.foot a:focus-visible{outline:3px solid #35C2F0;outline-offset:3px}
.btn.amber:hover{background:#FFD34F;box-shadow:0 14px 34px rgba(255,194,26,.5),0 0 0 4px rgba(255,194,26,.28)}
.btn.blue:hover,nav a.btn.blue:hover{box-shadow:0 14px 30px rgba(22,104,214,.45),0 0 0 4px rgba(53,194,240,.28)}
.btn.ghost:hover,.hero .btn.ghost:hover{box-shadow:0 12px 28px rgba(5,13,32,.35),0 0 0 4px rgba(255,255,255,.22)}
.btn .arw{margin-left:9px;flex:none}
.btn:hover .arw{transform:translateX(5px)}
a.more,.three a,.shead a{position:relative;display:inline-block;transition:transform .25s,color .2s}
a.more::after,.more::after,.three a::after{content:'';position:absolute;left:0;right:0;bottom:-3px;height:2px;border-radius:2px;background:currentColor;transform:scaleX(0);transform-origin:left;transition:transform .28s cubic-bezier(.2,.7,.2,1)}
a.more:hover,.three a:hover{transform:translateX(5px)}
a.more:hover::after,.gcard:hover .more::after,.three a:hover::after{transform:scaleX(1)}
.crumb a{transition:color .2s;text-underline-offset:3px}.crumb a:hover{color:#2DD4BF}
.ncard,.pcard{transition:transform .25s cubic-bezier(.2,.7,.2,1),box-shadow .25s,border-color .25s}
.ncard:hover,.pcard:hover{transform:translateY(-6px);border-color:#8FD3F4;box-shadow:0 18px 42px rgba(22,104,214,.18)}
details{transition:border-color .2s,box-shadow .2s,background .2s}
details:hover{border-color:#8FD3F4;box-shadow:0 8px 22px rgba(22,104,214,.12)}
summary{transition:color .2s}summary:hover{color:#1668D6}
.burger{transition:background .2s,border-color .2s,transform .2s}.burger:hover{background:#EEF4FF;border-color:#8FD3F4;transform:scale(1.05)}
input,select,textarea{transition:border-color .2s,box-shadow .2s}
input:hover,select:hover,textarea:hover{border-color:#1668D6}
input:focus,select:focus,textarea:focus{outline:0;border-color:#1668D6;box-shadow:0 0 0 4px rgba(53,194,240,.28)}
.svc{transition:background .25s,box-shadow .25s}.svc:hover .sic .hx{transform:scale(1.1)}.sic .hx{transition:transform .3s}
/* 3. chân trang */
.foot{position:relative}
.foot::before{content:'';position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,#1668D6,#35C2F0,#2DD4BF,#1668D6)}
.foot h4{display:flex;align-items:center;gap:11px;position:relative;font-size:18.5px;font-weight:700;color:#fff;letter-spacing:0;margin-bottom:16px;padding-bottom:13px;border-bottom:1px solid rgba(255,255,255,.16)}
.foot h4::before{content:'';flex:none;width:11px;height:11px;border-radius:2.5px;transform:rotate(45deg);background:linear-gradient(135deg,#35C2F0,#2DD4BF);box-shadow:0 0 12px rgba(53,194,240,.8)}
.foot h4::after{content:'';position:absolute;left:0;bottom:-2px;width:64px;height:3px;border-radius:2px;background:linear-gradient(90deg,#35C2F0,#2DD4BF)}
.foot .fgrid a{position:relative;padding:6px 0 6px 20px;color:#C3D3F0;transition:color .2s,transform .2s}
.foot .fgrid a::before{content:'';position:absolute;left:2px;top:50%;width:6px;height:6px;border-right:1.6px solid #6C8CCB;border-top:1.6px solid #6C8CCB;transform:translateY(-50%) rotate(45deg);transition:border-color .2s}
.foot .fgrid a:hover{color:#fff;transform:translateX(5px)}
.foot .fgrid a:hover::before{border-color:#2DD4BF}
/* 2. đầu các trang con */
.phead{padding-bottom:72px;min-height:300px}
.phead .pbg{opacity:.3}
.phead .wrap{z-index:2}
.pnet{position:absolute;inset:0;width:100%;height:100%;opacity:.7;-webkit-mask-image:linear-gradient(90deg,transparent 22%,#000 68%);mask-image:linear-gradient(90deg,transparent 22%,#000 68%)}
.pblob{position:absolute;border-radius:50%;filter:blur(54px);pointer-events:none}
.pblob.b1{width:440px;height:300px;right:6%;top:-90px;background:rgba(53,194,240,.36);animation:drift1 14s ease-in-out infinite alternate}
.pblob.b2{width:360px;height:260px;right:36%;bottom:-150px;background:rgba(45,212,191,.26);animation:drift2 19s ease-in-out infinite alternate}
@keyframes drift1{to{transform:translate(-110px,60px) scale(1.18)}}
@keyframes drift2{to{transform:translate(140px,-50px) scale(.88)}}
.part{position:absolute;z-index:1;right:max(28px,calc((100% - 1140px)/2));bottom:8px;width:290px;transform:translate(var(--px,0px),var(--py,0px));transition:transform .35s ease-out}
.part svg{display:block;width:100%;height:auto;overflow:visible;animation:pfl 7s ease-in-out infinite}
@keyframes pfl{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
.view.on .part{animation:pop 1s cubic-bezier(.2,.7,.2,1) .1s both}
.view.on .phead .crumb{animation:rise .6s cubic-bezier(.2,.7,.2,1) both}
.view.on .phead h1{animation:rise .7s cubic-bezier(.2,.7,.2,1) .08s both}
.view.on .phead .en{animation:rise .7s cubic-bezier(.2,.7,.2,1) .18s both}
.phead h1{display:inline-block;position:relative;padding-bottom:14px}
.phead h1::after{content:'';position:absolute;left:0;bottom:0;width:100%;height:4px;border-radius:2px;background:linear-gradient(90deg,#35C2F0,#2DD4BF 60%,transparent);transform:scaleX(0);transform-origin:left}
.view.on .phead h1::after{animation:grow .9s cubic-bezier(.2,.7,.2,1) .4s both}
@keyframes grow{to{transform:scaleX(1)}}
@media(max-width:980px){.part{width:200px;right:6px;opacity:.75}.phead{min-height:0}}
@media(max-width:640px){.part{width:150px;bottom:2px;opacity:.5}}
@media(prefers-reduced-motion:reduce){
 .pblob,.part svg,.view.on .part,.view.on .phead .crumb,.view.on .phead h1,.view.on .phead .en,.view.on .phead h1::after{animation:none}
 .phead h1::after{transform:none}.btn,.ncard,.pcard{transition:none}
}
"""

JS9 = r"""<script>
(function(){
 var d=document,reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 function net(host,cv){
  var cx=cv.getContext('2d'),W=0,H=0,P=[],run=false,raf=0;
  function size(){var r=host.getBoundingClientRect();if(!r.width)return false;var dpr=Math.min(2,window.devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);
   var n=Math.round(Math.min(46,Math.max(14,W*H/15000)));P=[];for(var i=0;i<n;i++)P.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.3,vy:(Math.random()-.5)*.3,r:Math.random()*1.5+.6});return true}
  function draw(){cx.clearRect(0,0,W,H);for(var i=0;i<P.length;i++){var p=P[i];p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
    for(var j=i+1;j<P.length;j++){var q=P[j],dx=p.x-q.x,dy=p.y-q.y,dd=dx*dx+dy*dy;if(dd<16900){cx.strokeStyle='rgba(120,215,255,'+(.3*(1-dd/16900)).toFixed(3)+')';cx.lineWidth=1;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(q.x,q.y);cx.stroke()}}
    cx.fillStyle='rgba(170,240,255,.8)';cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.283);cx.fill()}
   if(run)raf=requestAnimationFrame(draw)}
  function start(){if(!size())return;if(reduce){draw();return}if(!run){run=true;raf=requestAnimationFrame(draw)}}
  function stop(){run=false;cancelAnimationFrame(raf)}
  if('IntersectionObserver' in window)new IntersectionObserver(function(en){en[0].isIntersecting&&!d.hidden?start():stop()}).observe(host);else start();
  addEventListener('resize',function(){if(host.offsetParent){size();if(!run)draw()}});
  d.addEventListener('visibilitychange',function(){if(d.hidden)stop()});
 }
 [].forEach.call(d.querySelectorAll('.phead'),function(h){
  var cv=h.querySelector('.pnet');if(cv&&cv.getContext)net(h,cv);
  var pt=h.querySelector('.part');
  if(pt&&!reduce)h.addEventListener('pointermove',function(e){var r=h.getBoundingClientRect();pt.style.setProperty('--px',(((e.clientX-r.left)/r.width-.5)*-22).toFixed(1)+'px');pt.style.setProperty('--py',(((e.clientY-r.top)/r.height-.5)*-12).toFixed(1)+'px')});
 });
})();
</script>"""


def apply(t):
    # đầu các trang con: lưới hạt, quầng sáng, tiểu cảnh
    n = [0]

    def ph(m):
        n[0] += 1
        return (m.group(0) + '<canvas class="pnet" aria-hidden="true"></canvas><div class="pblob b1"></div><div class="pblob b2"></div><div class="part">%s</div>' % part(m.group(1)))
    t = re.sub(r'<section class="view" id="([^"]+)"><div class="phead"><div class="scanl"></div>', ph, t)
    assert n[0] == 10, n[0]
    # mũi tên trong nút
    k = [0]

    def btn(m):
        k[0] += 1
        return m.group(1) + m.group(2) + ARROW + m.group(3)
    t = re.sub(r'(<a class="btn (?:amber|blue|ghost)" href="[^"]*">)([^<]+)(</a>)', btn, t)
    t, c = re.subn(r'(<button class="btn blue" type="submit">)([^<]+)', lambda m: m.group(1) + m.group(2) + ARROW, t)
    assert k[0] >= 10 and c == 1, (k[0], c)
    t = t.replace('</style>', CSS9 + '</style>', 1)
    assert t.count('</body>') == 1
    return t.replace('</body>', JS9 + '</body>')
