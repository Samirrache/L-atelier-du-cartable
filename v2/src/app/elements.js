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
