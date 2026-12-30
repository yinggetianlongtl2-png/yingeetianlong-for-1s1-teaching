const normalize = value => String(value).normalize('NFKC').toLowerCase().replace(/[\s，。、？！：；「」『』（）《》,.!?;()]/g,'');
export function searchFaq(data, query='', category='') {
  const q = normalize(query);
  const terms = String(query).trim().split(/[\s,，、]+/).map(normalize).filter(Boolean);
  const categories = new Map(data.categories.map(c=>[c.name,c.keywords]));
  return data.items.filter(item=>item.status==='confirmed' && item.visible && (!category||item.category===category)).map(item=>{
    if(!q) return {item,score:0};
    const question=normalize(item.question), answer=normalize(item.answer), keywords=item.keywords.map(normalize), categoryTerms=[item.category,...(categories.get(item.category)||[])].map(normalize);
    const recordScore = t => (question.includes(t)?12:0)+(keywords.some(k=>k===t)?20:keywords.some(k=>k.includes(t)||t.includes(k)&&k.length>=2)?10:0)+(answer.includes(t)?3:0)+(categoryTerms.some(k=>k===t)?5:0);
    let score=recordScore(q);
    if(terms.length>1 && terms.every(t=>recordScore(t)>0)) score+=terms.reduce((s,t)=>s+recordScore(t),0);
    if(!score && q.length>=4) {
      // Natural-language questions often contain a longer alias plus polite filler.
      score=keywords.filter(k=>k.length>=2&&q.includes(k)).reduce((s,k)=>s+k.length*2,0);
      score+=categoryTerms.filter(k=>k.length>=2&&q.includes(k)).reduce((s,k)=>s+k.length,0);
    }
    return {item,score};
  }).filter(x=>!q||x.score>0).sort((a,b)=>b.score-a.score||a.item.id-b.item.id).map(x=>x.item);
}
const ui = typeof document!=='undefined' ? document.getElementById('faq-search') : null;
if(ui){
  const input=ui.querySelector('#faq-query'), clear=ui.querySelector('#faq-clear'), tags=ui.querySelector('#faq-categories'), list=ui.querySelector('#faq-list'), count=ui.querySelector('#faq-count'), empty=ui.querySelector('#faq-empty'), output=ui.querySelector('#faq-answer-output');
  let category='', selected=null, data=null;
  const placeholder=()=>{output.replaceChildren(); const p=document.createElement('p');p.className='faq-placeholder';p.textContent='請輸入關鍵字、選擇分類，或點選相關問題，查看完整回答。';output.append(p);};
  const select=item=>{
    selected=item.id;
    for(const b of list.querySelectorAll('button'))b.setAttribute('aria-pressed',String(Number(b.dataset.id)===selected));
    output.replaceChildren();
    const tag=document.createElement('span');tag.className='faq-answer-tag';tag.textContent=item.category;
    const heading=document.createElement('h4');heading.textContent=item.question;
    const p=document.createElement('p');p.textContent=item.answer;
    output.append(tag,heading,p);
  };
  const render=()=>{
    if(!data)return;
    const matches=searchFaq(data,input.value,category);
    count.textContent=matches.length+' 筆';empty.hidden=matches.length!==0;list.replaceChildren();
    for(const b of tags.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.category===category));
    for(const item of matches){
      const li=document.createElement('li');const b=document.createElement('button');b.type='button';b.dataset.id=item.id;b.textContent=item.question;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>select(item));li.append(b);list.append(li);
    }
    const found=matches.find(i=>i.id===selected);
    if(found)select(found);
    else if((input.value.trim()||category)&&matches.length)select(matches[0]);
    else {selected=null;placeholder();}
  };
  input.addEventListener('input',()=>{selected=null;render();});
  clear.addEventListener('click',()=>{input.value='';category='';selected=null;render();input.focus();});
  fetch(new URL('./faq-data.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('FAQ data unavailable');return r.json()}).then(d=>{
    data=d;
    for(const c of [{name:'全部',value:''},...d.categories.map(c=>({name:c.name,value:c.name}))]){
      const b=document.createElement('button');b.type='button';b.textContent=c.name;b.dataset.category=c.value;b.setAttribute('aria-pressed',String(c.value===''));b.addEventListener('click',()=>{category=c.value;selected=null;render();});tags.append(b);
    }
    render();
  }).catch(()=>{count.textContent='暫時無法載入';list.replaceChildren();output.replaceChildren();const p=document.createElement('p');p.textContent='目前無法載入搜尋資料，您仍可閱讀下方常見問題。';output.append(p);});
}
