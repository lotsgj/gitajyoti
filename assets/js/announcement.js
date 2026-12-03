(() => {
  const banner=document.querySelector('.announcement-banner');
  if(!(banner instanceof HTMLElement))return;
  const startsAt=banner.dataset.startsAt?Date.parse(banner.dataset.startsAt):null;
  const expiresAt=banner.dataset.expiresAt?Date.parse(banner.dataset.expiresAt):null;
  const update=()=>{
    const now=Date.now();
    banner.hidden=(startsAt!=null&&now<startsAt)||(expiresAt!=null&&now>=expiresAt);
  };
  update();
  for(const boundary of [startsAt,expiresAt]){
    if(boundary!=null&&boundary>Date.now())setTimeout(update,Math.min(boundary-Date.now()+50,2147483647));
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});
})();
