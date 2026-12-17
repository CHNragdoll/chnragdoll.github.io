const player=document.querySelector('video'), tabs=document.querySelectorAll('[data-film]')
const revisions={trailer:'85f9edb3e73f',tour:'8cd3ef41fe69'}
function show(film,time=0){
 const version=revisions[film]?'?v='+revisions[film]:''
 for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.film===film))
 if(player.getAttribute('src')!==film+'.mp4'+version){
   player.poster=film+'.jpg'
   const track=player.querySelector('track')
   if(film==='teaser')track.removeAttribute('src') // Captions are burned in.
   else track.src=film+'.vtt'+version
   player.src=film+'.mp4'+version
 }
 player.setAttribute('aria-label','研习室'+({tour:'完整演示',trailer:'产品短片',teaser:'预告短片'})[film])
 player.currentTime=time
 player.play().catch(()=>player.focus())
}
for(const tab of tabs){
 const [title,time]=tab.textContent.split('　')
 const duration=document.createElement('span')
 duration.textContent=time
 tab.replaceChildren(title,' ',duration)
}
for(const tab of tabs)tab.onclick=()=>show(tab.dataset.film)
for(const button of document.querySelectorAll('[data-time]'))button.onclick=()=>{
 show('tour',Number(button.dataset.time))
 player.scrollIntoView({block:'center'})
}

const copyCommand=document.querySelector('#copy-command')
let resetCopy
if(copyCommand) copyCommand.onclick=async()=>{
 const command=document.querySelector('#command')
 try{
  await navigator.clipboard.writeText(command.textContent)
  copyCommand.textContent='已复制'
 }catch{
  window.getSelection().selectAllChildren(command)
  copyCommand.textContent='请手动复制'
 }
 clearTimeout(resetCopy)
 resetCopy=setTimeout(()=>copyCommand.textContent='复制命令',3000)
}

for (const link of document.querySelectorAll('.repos a')) {
  const starCount = link.querySelector('span')
  fetch('https://img.shields.io/github/stars' + link.pathname + '.json', {
    credentials: 'omit', referrerPolicy: 'no-referrer'
  }).then(response => response.ok ? response.json() : null).then(badge => {
    const count = badge?.message
    if (!/^\d[\d,.]*[kKmM]?$/.test(count)) return
    starCount.textContent = count
    starCount.hidden = false
  }).catch(() => { /* Each repository link also works without the count. */ })
}
