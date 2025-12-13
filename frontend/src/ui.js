export function toast(msg, ms = 2200) {
  let box = document.querySelector('.toast')
  if (!box) {
    box = document.createElement('div')
    box.className = 'toast'
    document.body.appendChild(box)
  }
  const t = document.createElement('div')
  t.className = 'toast-item'
  t.textContent = msg
  box.appendChild(t)

  setTimeout(() => {
    t.style.opacity = '0'
    t.style.transform = 'translateY(6px)'
    setTimeout(() => t.remove(), 300)
  }, ms)
}

export function copy(text) {
  navigator.clipboard.writeText(text).then(() => toast('Copied to clipboard'))
}

export function cn(...xs) {
  return xs.filter(Boolean).join(' ')
}
