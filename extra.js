/* ISANO KIGALI NEWS: umwanditsi, ibitekerezo ahakurikira inkuru, links za WhatsApp */
(() => {
const API='https://vnsgstwbsdqnyeqzuhyn.supabase.co/rest/v1/news';
const KEY='sb_publishable_dkFWi_PDhKCxOXTsoaV_9w_T3oAoUvw';
const box=document.getElementById('articleContent');
const currentId=()=>new URLSearchParams(location.search).get('id');
let longLink='', pageLink='';

/* canonical: updateSEO() iyuzuza */
if(!document.querySelector('link[rel="canonical"]')){
  const c=document.createElement('link'); c.rel='canonical';
  c.href=location.origin+location.pathname+(currentId()?'?id='+encodeURIComponent(currentId()):'');
  document.head.appendChild(c);
}
const swap=s=>pageLink&&typeof s==='string'?s.split(longLink).join(pageLink):s;
if(navigator.share){ const share=navigator.share.bind(navigator); navigator.share=d=>share({...d,url:swap(d.url)}); }
if(navigator.clipboard){ const write=navigator.clipboard.writeText.bind(navigator.clipboard); navigator.clipboard.writeText=s=>write(swap(s)); }

/* amafoto y'inyongera y'inkuru (admin iyabika muri news_images) */
async function gallery(id){
  try{
    const r=await fetch(API+'_images?select=image_url&news_id=eq.'+encodeURIComponent(id)+'&order=sort_order.asc',{headers:{apikey:KEY}});
    if(!r.ok){ console.warn('news_images',r.status); return; }
    const main=box.querySelector(':scope > img');
    const urls=(await r.json()).map(x=>x.image_url).filter(u=>/^https?:/.test(u||'')&&(!main||u!==main.src));
    if(!urls.length||!main||currentId()!==id||box.querySelector('.story-photos')) return;
    const grid=document.createElement('div'); grid.className='story-photos';
    grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin:0 0 16px';
    urls.forEach(u=>{
      const a=document.createElement('a'), img=document.createElement('img');
      a.href=u; a.target='_blank'; a.rel='noopener';
      img.src=u; img.alt=box.querySelector('h1')?.textContent||''; img.loading='lazy';
      img.style.cssText='width:100%;height:130px;object-fit:cover;margin:0';
      a.append(img); grid.append(a);
    });
    main.after(grid);
  }catch(e){ console.warn(e); }
}
/* isura inoze y'inkuru */
const style=document.createElement('style');
style.textContent=`
#articleContent .byline{display:flex;flex-wrap:wrap;align-items:center;gap:4px 14px;margin:6px 0 14px;padding-bottom:12px;border-bottom:1px solid var(--line);color:var(--muted);font-size:13px}
#articleContent .byline>*{margin:0;font-size:13px}
#articleContent .byline b{color:var(--text)}
#articleContent .font-tools{display:flex;justify-content:flex-end;gap:6px;margin:0 0 8px}
#articleContent .font-tools button{width:38px;height:32px;border:1px solid var(--line);border-radius:6px;background:var(--soft);font-weight:bold}
#articleContent .article-body{margin-top:18px}
#articleContent .reader-tools{justify-content:center;margin:24px 0 8px}
#articleContent .reader-tools button{border:1px solid var(--line);border-radius:999px;background:var(--page);padding:9px 18px;font-size:14px}
#articleContent .article-stats{justify-content:center;margin:0 0 16px;font-size:12px}
#articleContent .article-actions{justify-content:center;gap:4px;border-block:1px solid var(--line);margin:0;padding:16px 0}
#articleContent .article-actions>*{display:flex;flex-direction:column;align-items:center;gap:6px;width:64px;padding:0;border:0;background:none;color:var(--text);font-size:12px;font-weight:normal;cursor:pointer}
#articleContent .article-actions span{display:flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:50%;color:#fff}
#articleContent .article-actions svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}`;
document.head.appendChild(style);
const ICON={
  share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/>',
  chat:'<path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5z"/>',
  fb:'<path d="M15 3h-2a4 4 0 0 0-4 4v3H7v4h2v7h4v-7h2.5l.5-4h-3V7a1 1 0 0 1 1-1h2z"/>',
  x:'<path d="M4 4l16 16M20 4L4 20"/>',
  copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'};
function tidy(){
  const lang=(window.ISANO&&window.ISANO.lang)||'rw';
  const icon=(el,name,color,label)=>{
    if(!el) return;
    const c=document.createElement('span'); c.style.background=color;
    c.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[name]+'</svg>';
    el.replaceChildren(c,label);
  };
  const actions=box.querySelector('.article-actions');
  if(actions){
    icon(actions.querySelector('.share-whatsapp'),'chat','#1faa53','WhatsApp');
    icon(actions.querySelector('.share-facebook'),'fb','#1877f2','Facebook');
    icon(actions.querySelector('.share-x'),'x','#111827','X');
    icon(actions.querySelector('#copyArticleLink'),'copy','#6b7280',{rw:'Koporora',en:'Copy link',fr:'Copier'}[lang]);
    icon(actions.querySelector('#nativeShareButton'),'share','#0b1f36',{rw:'Ibindi',en:'More',fr:'Plus'}[lang]);
  }
  /* A−/A+ hejuru; Kunda, Bika n'imibare bijya nyuma y'inkuru */
  const tools=box.querySelector('.reader-tools'), stats=box.querySelector('#articleStats');
  if(tools&&actions){
    const font=document.createElement('div'); font.className='font-tools';
    font.append(...tools.querySelectorAll('#fontDecrease,#fontIncrease'));
    tools.before(font); actions.before(tools); if(stats) actions.before(stats);
  }
}
async function enhance(){
  const id=currentId(), h1=box.querySelector('h1');
  if(!id||!h1||h1.dataset.done) return;
  h1.dataset.done='1'; pageLink='';
  gallery(id);
  const comments=box.querySelector('#commentsSection'), actions=box.querySelector('.article-actions');
  if(comments&&actions) actions.after(comments);
  const line=document.createElement('b'), byline=document.createElement('div'); byline.className='byline';
  byline.append(line,...box.querySelectorAll(':scope > .meta, :scope > .reading-time'));
  h1.after(byline);
  tidy();
  try{
    const r=await fetch(API+'?select=author&id=eq.'+encodeURIComponent(id),{headers:{apikey:KEY}});
    const rows=r.ok?await r.json():[];
    line.textContent='✍️ Yanditswe na '+(rows[0]?.author||'ISANO KIGALI NEWS');
  }catch(e){ console.warn(e); }
  try{
    const page=new URL('p/'+encodeURIComponent(id)+'.html',location.origin+'/').href;
    if(!(await fetch(page,{method:'HEAD'})).ok || currentId()!==id) return;
    const u=new URL(location.origin+location.pathname); u.searchParams.set('id',id);
    longLink=u.href; pageLink=page;
    box.querySelectorAll('.article-actions a').forEach(a=>{
      a.href=a.href.split(encodeURIComponent(longLink)).join(encodeURIComponent(pageLink));
    });
  }catch(e){ console.warn(e); }
}
new MutationObserver(enhance).observe(box,{childList:true});
enhance();
})();
