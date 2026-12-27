export async function open(p,mode='local') {
  await p.addInitScript(mode=>{
    window.log=[]
    window.nowSpeaking=null
    const remote={name:'Distante',lang:'fr-FR',voiceURI:'network',localService:false}
    const local={name:'Lou',lang:'fr-FR',voiceURI:'lou',localService:true}
    const other={name:'Sacha',lang:'fr-CA',voiceURI:'sacha',localService:true}
    const list=[remote,{...local,name:'Anglais',lang:'en-US'},{name:'Inconnue',lang:'fr'}]
    const api=new EventTarget()
    const names=mode==='local'?[...list,local,other]:[...list]
    window.install=()=>{
      names.push(local)
      api.dispatchEvent(new Event('voiceschanged'))
    }
    window.uninstall=()=>{
      names.splice(list.length)
      api.dispatchEvent(new Event('voiceschanged'))
    }
    window.finish=()=>{
      const item=window.nowSpeaking
      window.nowSpeaking=null
      item?.onend()
    }
    api.getVoices=()=>names
    api.speak=u=>{
      if (window.nowSpeaking || !names.includes(u.voice) || u.voice.localService!==true ||
          !u.lang.startsWith('fr')) window.unsafe=true
      window.nowSpeaking=u
      window.log.push({text:u.text,voice:u.voice?.name,rate:u.rate})
      u.onstart()
    }
    api.cancel=()=>{
      const old=window.nowSpeaking
      window.nowSpeaking=null
      setTimeout(()=>old?.onend(),1)
    }
    Object.defineProperty(window,'speechSynthesis',{value:mode==='missing'?undefined:api})
    Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {constructor(text){this.text=text}}})
  },mode)
  await p.goto('/')
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await p.context().setOffline(true)
}
