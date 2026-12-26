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
async function enhance(){
  const id=currentId(), h1=box.querySelector('h1');
  if(!id||!h1||h1.dataset.done) return;
  h1.dataset.done='1'; pageLink='';
  gallery(id);
  const comments=box.querySelector('#commentsSection'), actions=box.querySelector('.article-actions');
  if(comments&&actions) actions.after(comments);
  const line=document.createElement('p'); line.style.cssText='margin:4px 0;font-weight:bold';
  h1.after(line);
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
