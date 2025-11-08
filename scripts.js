/* ===== TEMA PERSISTENTE ===== */
const root = document.documentElement;
const themeBtns = [document.getElementById('themeToggle'), document.getElementById('themeToggleM')];
const saved = localStorage.getItem('theme');
if (saved) root.setAttribute('data-theme', saved);
themeBtns.forEach(b=> b?.addEventListener('click', ()=>{
  const cur = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  root.setAttribute('data-theme', cur); localStorage.setItem('theme', cur);
}));

/* ===== MENU INDICATOR + SCROLLSPY ===== */
const links = [...document.querySelectorAll('.menu a')].filter(a=>!a.classList.contains('cv-link'));
const indicator = document.querySelector('.menu .indicator');
const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
const setIndicator = (el) => {
  if (!indicator || !el) return;
  const r = el.getBoundingClientRect(); const p = el.parentElement.getBoundingClientRect();
  indicator.style.transform = `translateX(${r.left - p.left}px)`; indicator.style.width = `${r.width}px`;
};
if (links[0]) setIndicator(links[0]);
const spy = () => {
  const y = scrollY + innerHeight/3;
  const current = sections.findLast(s => s.offsetTop <= y) || sections[0];
  const link = links.find(a => a.getAttribute('href') === `#${current?.id}`);
  links.forEach(a => a.classList.toggle('active', a === link)); setIndicator(link);
};
addEventListener('scroll', spy); spy();

/* ===== DRAWER (MOBILE) ===== */
const drawer = document.getElementById('drawer');
const burger = document.getElementById('burger');
const closeDrawer = document.getElementById('closeDrawer');
const toggleDrawer = (open) => {
  drawer.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
  drawer.setAttribute('aria-hidden', String(!open));
  document.body.style.overflow = open ? 'hidden' : '';
};
burger?.addEventListener('click', ()=> toggleDrawer(true));
closeDrawer?.addEventListener('click', ()=> toggleDrawer(false));
drawer?.querySelectorAll('a').forEach(a=> a.addEventListener('click', ()=> toggleDrawer(false)));

/* ===== PROGRESS BAR ===== */
const progress = document.getElementById('progress');
const onScroll = () => {
  const h = document.documentElement;
  const pct = (h.scrollTop) / (h.scrollHeight - h.clientHeight);
  progress.style.width = `${pct * 100}%`;
};
addEventListener('scroll', onScroll); onScroll();

/* ===== REVEAL (stagger) ===== */
const io = new IntersectionObserver((es)=>{
  es.forEach((e,i)=>{
    if(e.isIntersecting){
      setTimeout(()=> e.target.classList.add('reveal'), i*60);
      io.unobserve(e.target);
    }
  });
},{threshold:.14});
document.querySelectorAll('[data-reveal]').forEach(el=>io.observe(el));

/* ===== PARALLAX ===== */
addEventListener('scroll', ()=>{
  document.querySelectorAll('[data-parallax]').forEach(el=>{
    const depth = +el.dataset.parallax || 10;
    const rect = el.getBoundingClientRect(); const mid = innerHeight/2;
    const off = (rect.top + rect.height/2 - mid) / mid;
    el.style.transform = `translateY(${off * depth}px)`;
  });
});

/* ===== BOTÕES MAGNÉTICOS + RIPPLE ===== */
document.querySelectorAll('.mag').forEach(btn=>{
  let rAF;
  btn.addEventListener('mousemove', e=>{
    const r = btn.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width/2);
    const y = e.clientY - (r.top + r.height/2);
    if(!rAF) rAF = requestAnimationFrame(()=>{
      btn.style.transform = `translate(${x*0.08}px, ${y*0.08}px)`; rAF=null;
    });
  });
  btn.addEventListener('mouseleave', ()=> btn.style.transform = '');
});
document.querySelectorAll('.ripple').forEach(el=>{
  el.addEventListener('click', e=>{
    const r = el.getBoundingClientRect();
    const rx = e.clientX - r.left, ry = e.clientY - r.top;
    el.style.setProperty('--rx', rx+'px'); el.style.setProperty('--ry', ry+'px');
    el.classList.remove('active'); void el.offsetWidth; el.classList.add('active');
  });
});

/* ===== TILT 3D ===== */
document.querySelectorAll('.tilt').forEach(card=>{
  let rAF;
  card.addEventListener('mousemove', e=>{
    const r = card.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width/2)) / r.width;
    const y = (e.clientY - (r.top + r.height/2)) / r.height;
    if(!rAF) rAF = requestAnimationFrame(()=>{
      card.style.transform = `rotateX(${-y*6}deg) rotateY(${x*6}deg)`;
      rAF=null;
    });
  });
  card.addEventListener('mouseleave', ()=> card.style.transform = '');
});

/* ===== FORM + MÁSCARA TEL + MODAL ===== */
const tel = document.getElementById('ftel');
tel?.addEventListener('input', e=>{
  let v = e.target.value.replace(/\D/g,'').slice(0,11);
  if (v.length > 6) v = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
  else if (v.length > 2) v = `(${v.slice(0,2)}) ${v.slice(2)}`;
  e.target.value = v;
});
document.getElementById('formContato')?.addEventListener('submit', e=>{
  e.preventDefault(); document.querySelector('#okModal').showModal();
});
document.querySelectorAll('[data-close]').forEach(b=>{
  b.addEventListener('click', ()=> document.querySelector(b.dataset.close).close());
});
document.querySelectorAll('[data-open]').forEach(b=>{
  b.addEventListener('click', ()=> document.querySelector(b.dataset.open).showModal());
});

/* ===== CANVAS PARTICLES ===== */
(()=> {
  const c = document.getElementById('bg');
  const ctx = c.getContext('2d'); let w,h,parts=[];
  const resize = ()=>{ w= c.width = innerWidth; h = c.height = document.documentElement.scrollHeight; };
  const rnd = (a,b)=> a + Math.random()*(b-a);
  const reset = p => { p.x = rnd(0,w); p.y = rnd(0,h); p.r = rnd(0.6,1.8); p.sx = rnd(-0.4,0.4); p.sy = rnd(0.2,0.8); p.a = rnd(0.12,0.28); };
  const init = ()=>{ parts = Array.from({length:160}, ()=>{ const p={}; reset(p); return p; }); };
  const draw = ()=>{
    ctx.clearRect(0,0,w,h);
    parts.forEach(p=>{
      p.x += p.sx; p.y += p.sy;
      if(p.x<0||p.x>w||p.y<0||p.y>h) reset(p);
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle = `rgba(0,234,255,${p.a})`; ctx.fill();
    });
    requestAnimationFrame(draw);
  };
  addEventListener('resize', resize); resize(); init(); draw();
})();

/* ===== HERO X EXTRAS ===== */
(()=> {
  const box = document.querySelector('.heroX__title .flip');
  if(!box) return;
  const items = [...box.querySelectorAll('b')];
  let i = 0;
  const show = idx => items.forEach((el, k)=> el.style.display = k===idx ? 'inline' : 'none');
  show(0);
  setInterval(()=>{ i = (i+1)%items.length; show(i); }, 2200);
})();
(()=> {
  const obs = new IntersectionObserver(es=>{
    es.forEach(e=> e.isIntersecting && e.target.classList.add('on'));
  },{threshold:.28});
  document.querySelectorAll('#inicio [data-reveal]').forEach(n=>obs.observe(n));
})();
(()=> {
  const el = document.querySelector('.stat i');
  if(!el) return;
  const goal = +el.dataset.count || 0;
  const io2 = new IntersectionObserver(es=>{
    if(!es[0].isIntersecting) return;
    let start;
    const step = t => {
      if(!start) start = t;
      const p = Math.min(1, (t - start)/900);
      el.textContent = Math.floor(goal * p);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = goal;
    };
    requestAnimationFrame(step);
    io2.disconnect();
  },{threshold:.5});
  io2.observe(el);
})();
