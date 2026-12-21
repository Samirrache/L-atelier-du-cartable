export function node(tag, text, className) {
  const item = document.createElement(tag)
  if (text) item.textContent = text
  if (className) item.className = className
  return item
}

export function button(label, click, style='action') {
  const item = node('button',label,style)
  item.type = 'button'
  item.onclick = click
  return item
}

export function select(box,label,key) {
  const field=node('label',label)
  const choice=node('select')
  choice.name=key
  field.append(choice)
  box.append(field)
  return choice
}

export function options(select,items,all='Toutes') {
  const previous=select.value
  select.replaceChildren(new Option(all,''))
  for (const [id,label] of items) select.add(new Option(label,id))
  if ([...select.options].some(o=>o.value===previous)) select.value=previous
}
