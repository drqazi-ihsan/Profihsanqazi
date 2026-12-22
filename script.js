document.getElementById('year').textContent=new Date().getFullYear();

const nav=document.querySelector('.top nav');
const navGroups=nav?nav.querySelectorAll('details.nav-group'):[];
const hoverNavigation=window.matchMedia('(hover: hover) and (pointer: fine)');
function closeNavigation(except=null){navGroups.forEach(group=>{if(group!==except)group.open=false;});}
navGroups.forEach(group=>{
  group.addEventListener('pointerenter',()=>{if(!hoverNavigation.matches)return;closeNavigation(group);group.open=true;});
  group.addEventListener('focusin',()=>{closeNavigation(group);group.open=true;});
  group.addEventListener('focusout',event=>{if(!nav||!nav.contains(event.relatedTarget))closeNavigation();});
  const summary=group.querySelector('summary');
  if(summary)summary.addEventListener('click',event=>{if(hoverNavigation.matches){event.preventDefault();group.open=true;}});
});
if(nav)nav.addEventListener('pointerleave',()=>{if(hoverNavigation.matches)closeNavigation();});
document.addEventListener('pointerdown',event=>{if(!hoverNavigation.matches&&nav&&!nav.contains(event.target))closeNavigation();});

if(/Android/i.test(navigator.userAgent))document.documentElement.classList.add('android-device');

document.querySelectorAll('.news-more-button').forEach(button=>{
  button.addEventListener('click',()=>{
    const block=button.closest('.news-category-block');
    if(!block)return;
    const expanded=block.classList.toggle('expanded');
    button.textContent=expanded?button.dataset.less:button.dataset.more;
    button.setAttribute('aria-expanded',String(expanded));
  });
});

// Keep university, Pakistan-wide and international items in their own feeds.
(async function loadAcademicOpportunities(){
  const targets={
    uap:{box:document.getElementById('uap-automated-news-feed'),list:document.querySelector('.news-category-block:not(.local-news-block):not(.global-news-block) .news-feed')},
    local:{box:document.getElementById('local-automated-news-feed'),list:document.querySelector('.local-news-block .news-feed')},
    global:{box:document.getElementById('global-automated-news-feed'),list:document.querySelector('.global-news-block .news-feed')}
  };
  if(Object.values(targets).some(x=>!x.box||!x.list))return;
  const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  try{
    const response=await fetch('news-feed.json?updated='+Date.now(),{cache:'no-store'});
    if(!response.ok)throw new Error('Feed unavailable');
    const data=await response.json();
    const today=new Date();today.setHours(0,0,0,0);
    const current=(Array.isArray(data.items)?data.items:[]).filter(item=>{
      if(!item.deadline)return true;
      const deadline=new Date(item.deadline+'T23:59:59');
      return !Number.isNaN(deadline.getTime())&&deadline>=today;
    });
    const category=item=>{
      const value=String(item.category||'').toLowerCase();
      const url=String(item.url||'').toLowerCase();
      if(/^(aup peshawar|university of agriculture peshawar)$/.test(value)||/aup\.edu\.pk/.test(url))return 'uap';
      if(/global|international|overseas|worldwide/.test(value))return 'global';
      return 'local';
    };
    for(const key of Object.keys(targets)){
      const {box,list}=targets[key];
      const items=current.filter(item=>category(item)===key).slice(0,3);
      if(items.length){
        list.insertAdjacentHTML('beforeend',items.map(item=>{
          const deadline=item.deadline?' · Deadline: '+esc(item.deadline):'';
          return '<li><span class="news-tag">'+esc(item.source||'ACADEMIC OPPORTUNITY')+deadline+'</span><strong>'+esc(item.title)+'</strong> · <a href="'+esc(item.url)+'" target="_blank" rel="noopener noreferrer">View ↗</a></li>';
        }).join(''));
      }
      box.innerHTML='';
    }
  }catch(error){
    Object.values(targets).forEach(({box})=>{box.innerHTML='';});
  }
})();