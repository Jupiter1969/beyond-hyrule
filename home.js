const plants = document.querySelectorAll('.plant')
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

const dialog = document.querySelector('dialog')
const input = dialog.querySelector('input')
const results = document.querySelector('#results')
function searchSpecies() {
  const term = input.value.trim().toLowerCase()
  results.replaceChildren()
  for (const item of homeSpecies) {
    if (![item.name,item.latin,item.category,item.summary].join(' ').toLowerCase().includes(term)) continue
    const link = document.createElement('a')
    link.href = item.href
    link.textContent = item.name + ' · ' + item.category
    const note = document.createElement('small')
    note.textContent = item.latin + '　' + item.summary
    link.append(note)
    results.append(link)
  }
  if (!results.childElementCount) results.textContent = '没有找到匹配的物种'
}
input.oninput = searchSpecies
document.querySelector('#search').onclick = () => {
  input.value = ''
  searchSpecies()
  dialog.showModal()
}
