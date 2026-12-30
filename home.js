const scene = document.querySelector('.scene')
const slider = document.querySelector('.seasons')
const buttons = [...slider.querySelectorAll('button')]
const species = {
  桃树:['Prunus persica','https://altnature.com/herb-pictures/pages/peaches7841.html'],
  石榴:['Punica granatum','https://tidenews.com.cn/news.html?id=3142650'],
  乌桕:['Triadica sebifera','species-tallow.html'],
  虞美人:['Papaver rhoeas','https://acorral.es/malpiweb/florayfauna/amapola.html'],
  白山茶:['Camellia japonica','https://www.gardeningexpress.co.uk/camellia-japonica-alba-simplex'],
  芒:['Miscanthus sinensis','https://www.furusato-tanegashima.net/sk/name-sa/susuki.html'],
  肾蕨:['Nephrolepis cordifolia','https://future.url.tw/plant/view/152'],
  马兰:['Kalimeris indica','https://www.innerpath.com.au/matmed/herbs/Kalimeris~indica.htm'],
  凤尾竹:['Bambusa multiplex ‘Fernleaf’','https://mayagardensinc.com/products/bambusa-multiplex-fern-leaf']
}
const scenes = [
  ['春日山林新绿，薄雾飘过桃花和田野','桃树','虞美人','肾蕨'],
  ['夏日石榴花开，夕阳映在河面','石榴','虞美人','马兰'],
  ['秋日乌桕红叶，金色稻田与银白芒穗','乌桕',null,'马兰'],
  ['冬日山头薄雪，乌桕枝头留着白色种子','乌桕','白山茶',null]
]
const month = Number(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Shanghai',month:'numeric'}).format(new Date()))
const initial = Math.floor(((month + 9) % 12) / 3)
const images = scenes.map(([alt],i)=>{
  const image = new Image(2172,724)
  image.alt = t(alt)
  image.fetchPriority = i===initial ? 'high' : 'low'
  image.src = 'assets/home/season-'+i+'.webp?v=4'
  scene.prepend(image)
  return image
})
const plants = Array.from({length:5},(_,i)=>{
  const plant = document.createElement('div')
  plant.className = 'plant p'+i
  plant.innerHTML = '<button aria-expanded="false"></button><a hidden></a>'
  scene.append(plant)
  return plant
})
function reveal(active) {
  for (const plant of plants) {
    plant.querySelector('a').hidden = plant !== active
    plant.querySelector('button').setAttribute('aria-expanded', String(plant === active))
  }
}
for (const plant of plants) {
  plant.onpointerenter = e => { if (e.pointerType === 'mouse') reveal(plant) }
  plant.onpointerleave = e => { if (e.pointerType === 'mouse') reveal() }
  plant.onfocusin = () => reveal(plant)
  plant.onfocusout = e => { if (!plant.contains(e.relatedTarget)) reveal() }
  plant.querySelector('button').onclick = () => reveal(plant)
}
document.addEventListener('pointerdown', e => { if (!e.target.closest('.plant')) reveal() })
document.addEventListener('keydown', e => { if (e.key === 'Escape') reveal() })

let selected
function selectSeason(i){
  selected=i
  reveal()
  slider.style.setProperty('--pos',i)
  buttons.forEach((button,j)=>button.setAttribute('aria-pressed',j===i))
  const [,tree,left,right] = scenes[i]
  plants[2].style.left = left ? '' : '0'
  plants[2].style.width = left ? '' : '30%'
  ;[tree,left,'芒',right,'凤尾竹'].forEach((name,j)=>{
    const plant = plants[j]
    plant.hidden = !name
    if(!name) return
    const [latin,url] = species[name]
    plant.querySelector('button').setAttribute('aria-label',t(name))
    const link = plant.querySelector('a')
    link.href=url
    link.innerHTML=t(name)+'<i>'+latin+'</i><small>'+t(name==='乌桕'?'查看图鉴 →':'查看资料 ↗')+'</small>'
  })
  function display(){
    if(selected!==i) return
    images.forEach((image,j)=>{
      image.classList.toggle('current',i===j)
      image.setAttribute('aria-hidden',i!==j)
    })
  }
  if(images[i].complete) display()
  else images[i].onload=display
}
selectSeason(initial)
slider.hidden=false
buttons.forEach((b,i)=>b.onclick=()=>selectSeason(i))
let startX
slider.onpointerdown=e=>{
  startX=e.clientX
  slider.setPointerCapture(e.pointerId)
}
function atPosition(x){
  const first=buttons[0].getBoundingClientRect()
  return Math.max(0,Math.min(3,Math.floor((x-first.left)/first.width)))
}
slider.onpointermove=e=>{
  if(e.pointerType!=='mouse' && (startX===undefined || Math.abs(e.clientX-startX)<4))return
  const i=atPosition(e.clientX)
  if(i!==selected)selectSeason(i)
}
slider.onpointerup=e=>{
  if(startX!==undefined)selectSeason(atPosition(e.clientX))
  startX=undefined
}
slider.onpointercancel=()=>{startX=undefined}
slider.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  selectSeason((selected+(e.key==='ArrowRight'?1:3))%4)
  buttons[selected].focus()
}

const dialog = document.querySelector('dialog')
const input = dialog.querySelector('input')
const results = document.querySelector('#results')
function searchSpecies() {
  const term = input.value.trim().toLowerCase()
  results.replaceChildren()
  for (const item of homeSpecies) {
    if (![item.name,item.latin,item.category,item.summary,t(item.name),t(item.category),t(item.summary)].join(' ').toLowerCase().includes(term)) continue
    const link = document.createElement('a')
    link.href = item.href
    link.textContent = t(item.name) + ' · ' + t(item.category)
    const note = document.createElement('small')
    note.textContent = item.latin + '　' + t(item.summary)
    link.append(note)
    results.append(link)
  }
  if (!results.childElementCount) results.textContent = t('没有找到匹配的物种')
}
input.oninput = searchSpecies
document.querySelector('#search').onclick = () => {
  input.value = ''
  searchSpecies()
  dialog.showModal()
}
document.addEventListener('languagechange',()=>{
  images.forEach((image,i)=>image.alt=t(scenes[i][0]))
  selectSeason(selected)
  if(dialog.open) searchSpecies()
})
