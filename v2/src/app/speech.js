import { fragments } from '../engine/pronunciation.js'
import { node,button,select } from './elements.js'
import './speech.css'

const key='speech-v1'
const rates=[0.6,0.8,1,1.2,1.4]
const unavailable='Aucune voix française locale disponible. Installe une voix française hors connexion dans les réglages de ton appareil. Tu peux toujours lire le texte.'
const synth=window.speechSynthesis
let listener,settings
// Aucun texte ni identifiant ne transite entre fenêtres.
const channel=typeof BroadcastChannel==='function' ? new BroadcastChannel('cartable-v2-speech') : null
if (channel) channel.onmessage=stopReading
const voiceId=v=>JSON.stringify([v.lang,v.name,v.voiceURI])

function voices() {
  if (!synth || !window.SpeechSynthesisUtterance) return []
  try {
    return synth.getVoices().filter(v=>v.localService===true && /^fr(?:[-_]|$)/i.test(v.lang))
  } catch { return [] }
}

export const hasLocalFrenchVoice=()=>voices().length>0

export function stopReading() {
  listener?.close()
}

// Une lecture par profil à l’activation. Seuls les choix volontaires sont écrits.
// Les requêtes en vol restent rattachées au profil qui les a émises.
export function speechProfile(db,child) {
  const id=child?.id
  if (settings && settings.id===id) return
  stopReading()
  const store=id?db.forProfile(id):null
  const user={id,rate:1,voice:'',revision:0}
  settings=user
  if (!store) return
  user.pending=store.readActive(key).then(record=>{
    if (!record) return
    const {version,rate,voice}=record.value
    if (version!==1 || !rates.includes(rate) || typeof voice!=='string') throw new Error()
    Object.assign(user,{rate,voice,revision:record.revision})
  }).catch(()=>{user.temporary=true}).finally(()=>{
    user.loaded=true
    if (user===settings) listener?.options()
  })
  user.save=()=>{
    const value={version:1,rate:user.rate,voice:user.voice}
    user.pending=user.pending.then(async()=>{
      if (!user.temporary) user.revision=await store.commitActive(key,user.revision,value)
    }).catch(()=>{
      user.temporary=true
      if (user===settings) listener?.options()
    })
  }
}

function visible(element) {
  return element.isConnected && element.getClientRects().length>0 &&
    !element.closest('[hidden], [inert], [aria-hidden="true"]') &&
    getComputedStyle(element).visibility==='visible'
}

// L’appelant désigne les passages, sans lire le formulaire, les réponses
// personnelles, les attributs masqués ou le modèle interne d’une question.
export function listen(label,passages,compact=false) {
  const trigger=button(compact?'':label,()=>{
    stopReading()
    if (!visible(trigger) || !settings) return
    const queue=passages().filter(visible).flatMap(element=>{
      const text=element.innerText
      return fragments(text).map(words=>({element,text,words}))
    })
    if (queue.length) open(trigger,queue)
  },'listen')
  const icon=node('img')
  icon.src='/icons/speaker.svg'
  icon.alt=''
  trigger.prepend(icon)
  if (compact) trigger.setAttribute('aria-label',label)
  trigger.title=label
  trigger.setAttribute('aria-expanded','false')
  return trigger
}

// Le récit privé est distinct du texte de la consigne. Il ne devient
// visible que dans le corrigé, après la fin autorisée par le mode.
export function listenStory(passage,onFinish,fallback) {
  const trigger=button('Écouter le message',()=>{
    stopReading()
    if (!visible(trigger) || !settings) return
    const queue=fragments(passage).map(words=>({element:trigger,text:trigger.innerText,words}))
    if (queue.length) open(trigger,queue,onFinish,fallback)
  },'listen')
  const icon=node('img')
  icon.src='/icons/speaker.svg'
  icon.alt=''
  trigger.prepend(icon)
  trigger.setAttribute('aria-expanded','false')
  return trigger
}

function open(trigger,queue,onFinish,fallback) {
  const panel=node('div',null,'speech-panel')
  panel.setAttribute('role','group')
  panel.setAttribute('aria-label','Lecture vocale')
  const status=node('div',null,'speech-status')
  status.setAttribute('role','status')
  const actions=node('div',null,'speech-actions')
  const play=button('Lire',()=>{
    if (current) {
      halt()
      play.textContent='Reprendre'
      status.textContent='Lecture en pause.'
    } else read()
  },'listen')
  const stop=button('Arrêter',()=>{
    close()
    trigger.focus()
  },'listen')
  actions.append(play,stop)
  const fields=node('div',null,'speech-fields')
  const rate=select(fields,'Vitesse','')
  for (const speed of rates) rate.add(new Option(String(speed).replace('.',',')+' ×',speed))
  const choice=select(fields,'Voix française','')
  const warning=node('div')
  warning.setAttribute('role','status')
  panel.append(actions,fields,status,warning)
  const alternative=fallback?button(fallback.label,fallback.run,'cancel'):null
  if (alternative) {
    alternative.hidden=true
    panel.append(alternative)
  }
  panel.oninput=event=>event.stopPropagation()
  panel.onchange=event=>{
    event.stopPropagation()
    const speaking=!!current
    halt()
    if (event.target===choice) settings.voice=choice.value
    else settings.rate=Number(rate.value)
    settings.save?.()
    if (speaking) read()
  }
  trigger.after(panel)
  trigger.setAttribute('aria-expanded','true')
  let index=0, offset=0, current, timer
  const observer=new MutationObserver(()=>{
    if (!available()) close()
  })
  function available() {
    const {element,text}=queue[index]
    return visible(trigger) && visible(element) && element.innerText===text
  }
  function halt() {
    clearTimeout(timer)
    queue[index].element.classList.remove('speaking')
    if (!current) return
    current=null
    synth.cancel()
  }
  function close() {
    if (listener?.trigger!==trigger) return
    observer.disconnect()
    halt()
    panel.remove()
    trigger.setAttribute('aria-expanded','false')
    listener=null
  }
  function options() {
    const list=voices()
    choice.replaceChildren()
    for (const voice of list) choice.add(new Option(voice.name+' · '+voice.lang,voiceId(voice)))
    const chosen=list.find(v=>voiceId(v)===settings.voice) ?? list[0]
    if (chosen) choice.value=voiceId(chosen)
    rate.value=String(settings.rate)
    const waiting=!!settings.id && !settings.loaded
    play.disabled=choice.disabled=rate.disabled=waiting || !chosen
    fields.hidden=!chosen
    warning.textContent=settings.temporary?'Réglages temporaires. Rouvre l’application pour relire les préférences.':''
    if (!chosen || (current && (!current.voice || voiceId(current.voice)!==choice.value))) halt()
    if (!current) {
      play.textContent='Lire'
      const fallback=onFinish ? 'Aucune voix française locale disponible. Installe une voix française hors connexion ou fais une pause. Sur papier, un adulte peut lire le message du corrigé sans le montrer. Aucun résultat oral ne sera enregistré sur papier.' : unavailable
      status.textContent=!chosen?fallback:waiting?'Préparation…':'Choisis Lire pour écouter.'
      if (alternative) alternative.hidden=Boolean(chosen)
    }
  }
  function failed() {
    halt()
    play.textContent='Réessayer'
    status.textContent='Lecture indisponible. Vérifie la voix française installée hors connexion.'
    if (alternative) alternative.hidden=false
  }
  function read() {
    if (!available()) return close()
    // Revérifier la voix à chaque fragment. Aucun repli sur la voix système.
    const voice=voices().find(v=>voiceId(v)===choice.value)
    if (!voice) return options()
    const {element,words}=queue[index]
    const start=offset
    let speech
    try {
      speech=new SpeechSynthesisUtterance(words.slice(start))
      speech.lang=voice.lang
      speech.voice=voice
      speech.rate=settings.rate
      if (!speech.voice?.localService || voiceId(speech.voice)!==voiceId(voice)) return failed()
    } catch { return failed() }
    channel?.postMessage(1)
    if (alternative) alternative.hidden=true
    current=speech
    play.textContent='Pause'
    status.textContent='Lecture en cours.'
    // Pause par annulation et reprise au mot si disponible, sinon au début
    // du fragment. Certains moteurs Android ignorent pause() et resume().
    speech.onboundary=e=>{
      if (current===speech && e.name==='word' && e.charIndex>=0 && start+e.charIndex<words.length)
        offset=start+e.charIndex
    }
    let started=false
    speech.onstart=()=>{
      if (current!==speech) return
      if (!available()) return close()
      started=true
      element.classList.add('speaking')
    }
    speech.onerror=()=>{if (current===speech) failed()}
    speech.onend=()=>{
      if (current!==speech) return
      if (onFinish && (!started || !available() || document.hidden)) return failed()
      clearTimeout(timer)
      current=null
      element.classList.remove('speaking')
      offset=0
      if (index+1<queue.length) {
        index++
        read()
      } else {
        index=0
        play.textContent='Réécouter'
        status.textContent='Lecture terminée.'
        onFinish?.()
      }
    }
    timer=setTimeout(()=>{if (current===speech) failed()},60000)
    try { synth.speak(speech) } catch { failed() }
  }
  listener={trigger,close,options}
  observer.observe(document.querySelector('main'),{subtree:true,childList:true,attributes:true,
    attributeFilter:['open','hidden','inert','aria-hidden']})
  options()
  if (!play.disabled) read()
  const focus=play.disabled?stop:play
  focus.focus({preventScroll:true})
  panel.scrollIntoView({block:'nearest'})
}

synth?.addEventListener?.('voiceschanged',()=>listener?.options())
window.addEventListener('hashchange',stopReading)
window.addEventListener('pagehide',stopReading)
document.addEventListener('visibilitychange',()=>{if (document.hidden) stopReading()})
