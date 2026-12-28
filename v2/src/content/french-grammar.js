import verbs from './verbs.json' with {type:'json'}

export function writing(prompt,answer,explanation,{type='free',...data}={}) {
  const key=data.options && type==='choice'?[prompt,[...data.options].sort()]:prompt
  return {key,prompt,answer,explanation,type,data}
}

export function choice(prompt,answer,distractors,explanation) {
  return writing(prompt,answer,explanation,{type:'choice',options:[answer,...distractors]})
}

const sentences=[
  ['Le petit chat','attrape','une balle','chat','petit','Le'],
  ['La jeune lionne','observe','un zèbre','lionne','jeune','La'],
  ['Un grand chien','rapporte','le bâton','chien','grand','Un'],
  ['Une jolie mésange','picore','des graines','mésange','jolie','Une'],
  ['Les nouveaux élèves','rangent','leurs cahiers','élèves','nouveaux','Les'],
  ['Des feuilles jaunes','couvrent','le chemin','feuilles','jaunes','Des'],
  ['Mon petit frère','dessine','un bateau','frère','petit','Mon'],
  ['Ma grande sœur','plante','des tulipes','sœur','grande','Ma'],
  ['Nos deux voisins','lavent','leurs vélos','voisins','deux','Nos'],
  ['Tes trois amis','attendent','le bus','amis','trois','Tes'],
  ['Ces jolis lapins','grignotent','des carottes','lapins','jolis','Ces'],
  ['Votre beau cheval','franchit','la barrière','cheval','beau','Votre'],
]

export function grammarBank(id,grade,level) {
  if (id==='classemot') return classes(grade,level)
  if (id==='groupesphrase') return parts(grade,level)
  if (id==='phraseordre') return permutations(grade,level)
  if (id==='formestypes') return forms(grade,level)
  if (id==='accordsnom') return agreements(grade,level)
  if (id==='accordsverbe') return subjectAgreement(grade,level)
  if (id==='tempsverbes') return conjugate(grade,level)
  if (id==='formesverbes') return verbParts(grade,level)
}

function classes(grade,level) {
  if (level===0) return sentences.map(([subject,verb,object,name],i)=>{
    const target=i%2 ? verb : name
    const answer=i%2 ? 'verbe' : grade==='CP'?'nom':'nom commun'
    return choice('Dans « '+subject+' '+verb+' '+object+'. », quelle est la classe du mot « '+target+' » ?',answer,
      [i%2?(grade==='CP'?'nom':'nom commun'):'verbe','adjectif'],
      '« '+target+' » '+(i%2?'dit ce que fait le sujet.':'désigne un être ou un objet.'))
  })
  if (level===1) return sentences.filter((_,i)=>i!==8 && i!==9).map(([subject,verb,object,,adjective,det],i)=>{
    const target=i%2?adjective:det
    return choice('Dans « '+subject+' '+verb+' '+object+'. », classe « '+target+' ».',i%2?'adjectif':'déterminant',
      [i%2?'déterminant':'adjectif','verbe'],i%2?'Le mot précise le nom du sujet.':'Le mot introduit le nom du sujet.')
  })
  const stories=[
    ['Lina','porte un sac','Elle','vite'],['Nino','remplit la boîte','Il','soigneusement'],
    ['Malo','gravit la colline','Il','lentement'],['Inès','ferme le portail','Elle','doucement'],
    ['Maya','écoute la pluie','Elle','attentivement'],['Léo','agite la main','Il','joyeusement'],
    ['Nora','termine son dessin','Elle','bientôt'],['Sami','nettoie la table','Il','rapidement'],
  ]
  return stories.map(([name,story,pronoun,adverb],i)=>{
    if (grade==='CE2' && i%2===0) {
      const [verb,...rest]=story.split(' ')
      return choice('Dans « '+name+' '+verb+' '+adverb+' '+rest.join(' ')+'. », quelle est la classe de « '+adverb+' » ?',
        'adverbe',['verbe','adjectif'],'« '+adverb+' » précise la manière ou le moment de l’action.')
    }
    if (grade!=='CP' && i%2===0) return choice('Dans « '+name+' '+story+'. », quelle est la classe de « '+name+' » ?',
      'nom propre',['nom commun','pronom personnel'],'C’est le prénom d’une personne.')
    return choice('« '+name+' '+story+'. '+pronoun+' sourit. » Quelle est la classe de « '+pronoun+' » ?',
      'pronom personnel',[grade==='CP'?'nom':'nom propre','déterminant'],'« '+pronoun+' » reprend le prénom du sujet.')
  })
}

function parts(grade,level) {
  return sentences.map(([subject,verb,object],i)=>{
    const pieces=[subject,verb,object]
    const target=grade==='CP'?level%2:level
    const instructions=grade==='CP'?['De qui ou de quoi parle-t-on ?','Quel mot dit ce que fait le sujet ?']:
      ['Quel est le groupe sujet ?','Quel est le verbe conjugué ?','Quel groupe complète le verbe ?']
      const conclusion=['Ce groupe répond à « Qui est-ce qui '+verb+' '+object+' ? ».','Ce mot change quand on change le temps de la phrase.',
      'Ce groupe complète ce qui est dit après le verbe.']
    if (grade==='CP' && level===2) {
      const plural=['Les petits chats','Les jeunes lionnes','De grands chiens','De jolies mésanges',
        'Le nouvel élève','Une feuille jaune','Mes petits frères','Mes grandes sœurs','Notre voisin','Ton ami','Ce joli lapin','Vos beaux chevaux']
      return choice('« '+subject+' '+verb+' '+object+'. » Par quel groupe peux-tu remplacer le sujet pour changer le nombre de personnes ou d’objets ?',
        plural[i],[object,verb],'On remplace tout le groupe qui désigne le sujet.')
    }
    return choice('« '+pieces.join(' ')+'. » '+instructions[target],pieces[target],pieces.filter((_,j)=>j!==target),conclusion[target])
  })
}

function permutations(grade,level) {
  return sentences.map(([subject,verb,object],index)=>{
    const statement=[subject,verb,object+'.']
    const question=['Est-ce que',subject[0].toLowerCase()+subject.slice(1),verb,object+' ?']
    const negative=[subject,'ne '+verb,'pas '+object+'.']
    if (/^[aeioué]/.test(verb)) negative[1]='n’'+verb
    const orders=[
      ['Range','tes affaires','dans le casier.'],['Place','la boîte','sur la table.'],
      ['Écris','ton prénom','sur la ligne.'],['Verse','l’eau','dans le verre.'],
    ]
    const instruction=level===2 && grade!=='CP' && index<orders.length
    const pieces=instruction?orders[index]:level===0?statement:level===1?question:negative
    const type=instruction?'un ordre qui commence par le verbe':
      ['une phrase qui raconte','une question qui commence par « Est-ce que »','une phrase négative'][level]
    const items=pieces.length===3?[pieces[1],pieces[2],pieces[0]]:[pieces[2],pieces[0],pieces[3],pieces[1]]
    return writing('Remets les groupes dans l’ordre pour écrire '+type+' : '+items.join(' / '),
      pieces.join(' ; '),'On obtient « '+pieces.join(' ')+' ».',{type:'ordering',items})
  })
}

const transformations=[
  ['Lina','arrose les fleurs','Lina n’arrose pas les fleurs.'],
  ['Malo','trace le trait','Malo ne trace pas le trait.'],
  ['Nora','aime les histoires','Nora n’aime pas les histoires.'],
  ['Sami','lave son vélo','Sami ne lave pas son vélo.'],
  ['Inès','ouvre le livre','Inès n’ouvre pas le livre.'],
  ['Léo','ferme la fenêtre','Léo ne ferme pas la fenêtre.'],
  ['Maya','observe les fourmis','Maya n’observe pas les fourmis.'],
  ['Nino','range son sac','Nino ne range pas son sac.'],
]

function forms(grade,level) {
  if (!level) {
    const examples=[
      ['Milo porte son sac.','déclarative'],['Est-ce que tu viens demain ?','interrogative'],['Range ta trousse.','impérative'],
      ['Les tomates sont mûres.','déclarative'],['Où habites-tu ?','interrogative'],['Ouvre le livre !','impérative'],
      ['Lina dessine une maison.','déclarative'],['As-tu vu le chat ?','interrogative'],['Pars à vélo.','impérative'],
    ]
    return examples.map(([phrase,answer])=>choice('Quel est le type de cette phrase ? « '+phrase+' »',answer,
      ['déclarative','interrogative','impérative'].filter(w=>w!==answer),
      'Cette phrase '+({déclarative:'donne une information.',interrogative:'pose une question.',impérative:'donne une consigne.'})[answer]))
  }
  if (level===1) {
    const phrases=[
      ['Comme tu as grandi !','!'],['Est-ce que tout est prêt ?', '?'],['Le train arrive.', '.'],
      ['Comme il fait chaud !','!'],['Qui veut jouer ?', '?'],['La nuit tombe.', '.'],
      ['Comme le jardin est beau !','!'],['Où est mon manteau ?', '?'],['Les enfants se taisent.', '.'],
    ]
    if (grade==='CE2') phrases.push(['Léo dit : « Je rentre. »','« »'],['Papa répond : « À demain ! »','« »'])
    return phrases.map(([phrase,mark])=>{
      if (mark==='« »') return choice('Quels signes encadrent les paroles rapportées dans « '+phrase+' » ?',mark,[': .','( )'],
        'Les guillemets ouvrent et ferment les paroles rapportées.')
      const description=mark==='!'?'avec une exclamation':mark==='?'?'comme une question':'en donnant une information'
      return choice('Quel point termine « '+phrase.slice(0,-mark.length).trimEnd()+' » si on le lit '+description+' ?',mark,
        ['.','?','!'].filter(s=>s!==mark),'Ici, le point '+(mark==='!'?'d’exclamation':mark==='?'?'d’interrogation':'final')+' convient.')
    })
  }
  return transformations.map(([subject,action,negative],i)=>{
    if (grade!=='CP' && i%2===1) {
      const phrase=subject+' '+action
      return writing('Récris « '+phrase+'. » avec les mêmes mots pour exprimer une exclamation. Écris toute la phrase.',
        phrase+' !','On garde la majuscule et on termine par un point d’exclamation.',{type:'correction',strictCase:true})
    }
    if (grade==='CP') return choice('Quelle phrase est à la forme négative ?',negative,
      [subject+' '+action+'.',subject+' '+action+' !'],'Les deux mots « ne » ou « n’ » et « pas » marquent la négation.')
    return writing('Mets à la forme négative avec « ne… pas ». Recopie la phrase entière : « '+subject+' '+action+'. »',
      negative,'On encadre le verbe conjugué avec « ne » ou « n’ » et « pas ». Garde la majuscule et le point.',{type:'correction',strictCase:true})
  })
}

const nounModels=[
  ['le','petit','chat','la','petite','chatte','les','petits','chats','les','petites','chattes'],
  ['un','grand','chien','une','grande','chienne','de','grands','chiens','de','grandes','chiennes'],
  ['un','jeune','lapin','une','jeune','lapine','de','jeunes','lapins','de','jeunes','lapines'],
  ['un','gentil','voisin','une','gentille','voisine','de','gentils','voisins','de','gentilles','voisines'],
  ['le','petit','renard','la','petite','renarde','les','petits','renards','les','petites','renardes'],
  ['un','petit','lion','une','petite','lionne','de','petits','lions','de','petites','lionnes'],
  ['le','grand','cousin','la','grande','cousine','les','grands','cousins','les','grandes','cousines'],
  ['un','petit','ours','une','petite','ourse','des','petits','ours','des','petites','ourses'],
]
function agreements(grade,level) {
  const regular=nounModels.map((row,i)=>{
    const phrases=[0,3,6,9].map(offset=>row.slice(offset,offset+3).join(' '))
    if (grade==='CP' && level<2) {
      const answer=i%2===0
      return level===0 ? choice('Le groupe « '+phrases[+answer]+' » est-il masculin ou féminin ?',answer?'féminin':'masculin',
        [answer?'masculin':'féminin'],'Observe le déterminant « '+row[answer?3:0]+' ».') :
        choice('Le groupe « '+phrases[answer?3:1]+' » est-il au singulier ou au pluriel ?',answer?'pluriel':'singulier',
          [answer?'singulier':'pluriel'],'Le déterminant indique si le groupe désigne un ou plusieurs êtres.')
    }
    const target=level===0?1:level===1?2:3
    const instruction=level===0?'au féminin singulier':level===1?'au pluriel':'au pluriel'
    const answer=phrases[target]
    const prompt='Récris tout le groupe '+instruction+' : « '+phrases[level===2?1:0]+' ».'
    return grade==='CP'?choice(prompt,answer,[phrases[0],phrases[2]],'Le nom et l’adjectif s’accordent avec le déterminant.') :
      writing(prompt,answer,'Le déterminant, le nom et l’adjectif forment une chaîne d’accords. On écrit « '+answer+' ».',
        {type:'correction'})
  })
  if (grade!=='CE2' || !level) return regular
  const irregular=[
    ['un beau cheval','de beaux chevaux'],['un petit journal','de petits journaux'],
    ['un grand château','de grands châteaux'],['un vieux bateau','de vieux bateaux'],
    ['un lecteur attentif','une lectrice attentive'],['un acteur joyeux','une actrice joyeuse'],
    ['un chanteur heureux','une chanteuse heureuse'],['un sportif fier','une sportive fière'],
  ]
  return [...regular,...irregular.slice(level===1?0:4,level===1?4:8).map(([from,to])=>
    writing('Récris « '+from+' » '+(level===1?'au pluriel':'au féminin')+'.',to,
      'Vérifie les marques d’accord des trois mots. On écrit « '+to+' ».',{type:'correction'}))]
}

function subjectAgreement(grade,level) {
  const corpus=[
    ['Le chat','Les chats','miaule','miaulent'],['Le chien','Les chiens','aboie','aboient'],
    ['La mésange','Les mésanges','chante','chantent'],['Le lapin','Les lapins','saute','sautent'],
    ['Ma sœur','Mes sœurs','danse','dansent'],['Mon cousin','Mes cousins','joue','jouent'],
    ['La fille','Les filles','écoute','écoutent'],['Mon ami','Mes amis','dessine','dessinent'],
    ['La tortue','Les tortues','avance','avancent'],['Le bébé','Les bébés','pleure','pleurent'],
  ]
  return corpus.map(([one,many,singular,plural],i)=>{
    const askPlural=level===1 || level===0 && i%2===0
    const answer=askPlural?plural:singular
    const subject=askPlural?many:one
    const prompt=level===0?'Complète avec le verbe au présent : « '+subject+' … . »':
      'Change le sujet de « '+(askPlural?one+' '+singular:many+' '+plural)+'. » Écris seulement le verbe : « '+subject+' … . »'
    const why='« '+subject+' » correspond à « '+(askPlural?'ils ou elles':'il ou elle')+' ». Écris « '+answer+' ».'
    return grade==='CP'?choice(prompt,answer,[askPlural?singular:plural],why):writing(prompt,answer,why,{type:'gap'})
  })
}

const people=['je','tu','elle','nous','vous','ils']
const auxiliary=['ai','as','a','avons','avez','ont']
const etre=['suis','es','est','sommes','êtes','sont']
const participles={être:'été',avoir:'eu',chanter:'chanté',jouer:'joué',manger:'mangé',lancer:'lancé',
  faire:'fait',aller:'allé',dire:'dit',venir:'venu',pouvoir:'pu',voir:'vu',vouloir:'voulu',prendre:'pris'}
const irregular=['faire','aller','dire','venir','pouvoir','voir','vouloir','prendre']
const timeNames={present:'au présent',imparfait:'à l’imparfait',futur:'au futur',compose:'au passé composé'}
function prefix(pronoun,answer) {
  return pronoun==='je' && /^[aeiouéêè]/.test(answer)?'j’':pronoun+' '
}
function conjugate(grade,level) {
  const core=['être','avoir']
  if (grade==='CP') return core.flatMap(verb=>verbs[verb].present.map((answer,i)=>{
    const name=people[i]
    const subject=prefix(name,answer)
    const variants=[...new Set(verbs[verb].present)].filter(form=>form!==answer)
    const prompt=level===0?'Quel mot complète « '+subject+'… » au présent avec « '+verb+' » ?':
      level===1?'Écris seulement le verbe « '+verb+' » au présent, avec « '+name+' ».':
      'Conjugue « '+verb+' » au présent. Écris le pronom (« '+name+' ») puis le verbe.'
    const why='Au présent, on écrit « '+subject+answer+' ».'
    if (level===0) return choice(prompt,answer,variants.slice(i%3,i%3+2),why)
    return writing(prompt,level===2?subject+answer:answer,why,{type:'gap',variants:level===1?[subject+answer]:[]})
  }))
  const pool=[...core,'chanter','jouer','manger','lancer',...(grade==='CE2'?irregular:[])]
  const tenses=level===0?['present']:level===1?['imparfait','futur']:['compose']
  return pool.flatMap(verb=>tenses.flatMap(tense=>people.map((p,i)=>{
    const usesEtre=verb==='aller'||verb==='venir'
    const ending=usesEtre?['','', 'e','','','s'][i]:''
    const subject=usesEtre && tense==='compose' && [0,1,3,4].includes(i)?['je (un garçon)','tu (un garçon)','','nous (des garçons)','vous (des garçons)'][i]:p
    const answer=tense==='compose' ? (usesEtre?etre:auxiliary)[i]+' '+participles[verb]+ending : verbs[verb][tense][i]
    const pronoun=prefix(p,answer)
    const variants=[pronoun+answer,...(verb==='pouvoir' && tense==='present' && !i?['puis','je puis']:[])]
    const why='Avec « '+p+' », '+timeNames[tense]+', on écrit « '+pronoun+answer+' ».'+
      (tense==='compose'?(usesEtre?' On utilise être et on accorde le participe avec le sujet.':' On utilise avoir suivi du participe passé.'):'')+
      (variants.includes('puis')?' « Je puis » est également correct.':'')
    return writing('Conjugue « '+verb+' » '+timeNames[tense]+' avec « '+subject+' ». Écris la forme verbale.',answer,why,
      {type:'gap',variants,verb,tense,person:i})
  })))
}

function verbParts(grade,level) {
  const regular=['chanter','jouer','manger','lancer']
  const pool=grade==='CE2' && level===2?[...regular,...irregular,'être','avoir']:regular
  return pool.flatMap(verb=>[1,2,4,5].map(i=>{
    const tense=level===2?'futur':'present'
    const form=verbs[verb][tense][i]
    const sample=prefix(people[i],form)+form
    if (level!==1) return writing('Quel est l’infinitif du verbe de « '+sample+' » ?',verb,
      'On peut dire « va '+verb+' ». Le verbe à l’infinitif est « '+verb+' ».',{verb,tense,person:i})
    const suffix=['e','es','e','ons','ez','ent'][i]
    const stem=form.slice(0,-suffix.length)
    return writing('Dans « '+sample+' », écris le radical puis la terminaison du verbe. Sépare-les par un point-virgule.',
      stem+' ; '+suffix,'La partie « '+stem+' » est le radical. La partie « '+suffix+' » indique la personne au présent.',
      {type:'matching',sequence:true,verb,tense,person:i})
  }))
}
