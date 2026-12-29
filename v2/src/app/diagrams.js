import { drawing,drawingDescription } from '../engine/figures.js'
import { node } from './elements.js'

function vector(tag,attrs,parent,text) {
  const shape = document.createElementNS('http://www.w3.org/2000/svg',tag)
  for (const [key,value] of Object.entries(attrs)) shape.setAttribute(key,value)
  if (text) shape.textContent = text
  parent?.append(shape)
  return shape
}

function diagram(width,height,label) {
  return vector('svg',{viewBox:'0 0 '+width+' '+height,role:'img','aria-label':label,class:'diagram'})
}

export function spaceFigure(spec) {
  const {items,alt:original}=drawing(spec)
  const alt=drawingDescription(spec,original)
  const svg=diagram(300,134,alt)
  svg.style.backgroundColor='white'
  svg.style.color='#193a63'
  for (const {x,y,x2,y2,weight,value,size} of items) {
    if (value) vector('text',{x,y,fill:'currentColor','font-size':size},svg,value)
    else vector('line',{x1:x,y1:y,x2,y2,stroke:'currentColor','stroke-width':weight},svg)
  }
  return svg
}

export function fraction({parts,filled}) {
  const svg = diagram(320,86,filled+' sur '+parts+' parts égales en bleu')
  const width = 300/parts
  for (let i=0;i<parts;i++) {
    vector('rect',{x:10+i*width,y:14,width,height:58,
      stroke:'#1e3a8a',fill:i<filled?'#2563eb':'white','stroke-width':2},svg)
    if (i<filled) vector('circle',{cx:10+(i+.5)*width,cy:43,r:5,fill:'white'},svg)
  }
  return svg
}

export function geometry({width,length,a,b}) {
  const triangle = !!a
  const svg = diagram(330,206,triangle?'Triangle ABC rectangle en A, AB vertical et AC horizontal':'Rectangle, grand côté horizontal')
  const x = 86, y = 158
  const w = Math.min(202,122*(triangle?b/a:length/width))
  const h = w*(triangle?a/b:width/length)
  const outline = {stroke:'#1e40af','stroke-width':3,fill:'#e0f2fe'}
  const label = (x,y,text)=>vector('text',{x,y,'text-anchor':'middle',fill:'#1e3a8a'},svg,text)
  if (triangle) {
    vector('polygon',{points:[x,y,x,y-h,x+w,y].join(' '),...outline},svg)
    vector('path',{d:'M86 144 h14 v14',stroke:'#1e40af',fill:'none','stroke-width':2},svg)
    label(x-10,y+19,'A')
    label(x-6,y-h-10,'B')
    label(x+w+14,y+3,'C')
    label(x+w/2+15,y-h/2-9,'?')
  } else vector('rect',{x,y:y-h,width:w,height:h,...outline},svg)
  label(40,y-h/2+6,(a ?? width)+' cm')
  label(x+w/2,y+26,(b ?? length)+' cm')
  return svg
}

function clockFace(label) {
  const dial = diagram(260,260,label)
  dial.classList.add('dial')
  vector('circle',{cx:130,cy:130,r:123,fill:'white',stroke:'#1e3a8a','stroke-width':5},dial)
  const rotate = angle=>'rotate('+angle+' 130 130)'
  for (let i=0;i<60;i++) {
    const hour = !(i%5)
    vector('line',{x1:130,x2:130,y1:12,y2:hour?23:17,transform:rotate(i*6),
      stroke:hour?'#1e3a8a':'#64748b','stroke-width':hour?3:1.5},dial)
    if (hour) {
      const angle = i*Math.PI/30
      vector('text',{x:130+89*Math.sin(angle),y:137-89*Math.cos(angle),
        'text-anchor':'middle',fill:'#24364b'},dial,i/5 || 12)
    }
  }
  const hand = (length,color,width)=>vector('line',{x1:130,x2:130,y1:134,y2:130-length,
    'stroke-linecap':'round',stroke:color,'stroke-width':width},dial)
  const small = hand(62,'#1e3a8a',10)
  const large = hand(75,'#b45309',6)
  vector('circle',{cx:130,cy:130,r:7,fill:'#24364b'},dial)
  function point(hour,minutes) {
    small.setAttribute('transform',rotate(hour*30+minutes/2))
    large.setAttribute('transform',rotate(minutes*6))
  }
  return {dial,point}
}

export function clockPicture({hour,minutes}) {
  const {dial,point}=clockFace('Horloge réglée sur '+hour+' h '+String(minutes).padStart(2,'0'))
  point(hour,minutes)
  return dial
}

export function clock(box,{tick},select) {
  const {dial,point}=clockFace('Cadran à douze heures. Les listes sous le cadran permettent de régler les aiguilles.')
  box.append(dial,node('p',tick===60?'Touche le cadran ou choisis la position de la petite aiguille.':
    'Touche près du centre pour la petite aiguille, près du bord pour la grande, ou utilise les listes.'))
  const fields = node('div',null,'hand-fields')
  box.append(fields)
  const hours = select(fields,'Petite · heure',Array.from({length:12},(_,i)=>[i+1,i+1]))
  const minutes = select(fields,'Grande · repère',Array.from({length:60/tick},(_,i)=>{
    const m = i*tick, extra = m%5
    return [m,String(Math.floor(m/5)||12)+(extra?' + '+extra+' trait'+(extra>1?'s':''):'')]
  }))
  if (tick===60) {
    minutes.value = '0'
    minutes.parentElement.hidden = true
  }
  function draw() {
    point(Number(hours.value),Number(minutes.value))
  }
  draw()
  box.addEventListener('input',draw)
  let active
  function move(event) {
    if (hours.disabled) return
    const rect = dial.getBoundingClientRect()
    const dx = event.clientX-rect.left-rect.width/2
    const dy = event.clientY-rect.top-rect.height/2
    if (event.type==='pointerdown') {
      active = (tick===60 || Math.hypot(dx,dy)<rect.width*.29) ? hours : minutes
      dial.setPointerCapture(event.pointerId)
    }
    const turn = Math.atan2(dx,-dy)/(2*Math.PI)+1
    const next = active===hours ? Math.round(turn*12)%12 || 12 : Math.round(turn*60/tick)*tick%60
    if (String(next)===active.value) return
    active.value = String(next)
    active.dispatchEvent(new Event('input',{bubbles:true}))
  }
  dial.onpointerdown = e=>{ if (e.isPrimary && e.button===0) move(e) }
  dial.onpointermove = e=>{ if (dial.hasPointerCapture(e.pointerId)) move(e) }
}
