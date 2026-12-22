// Installed before the module graph. This also catches a missing bundle or WebGL context.
const loader = document.querySelector('#loading')
let failed = false
window.cityLoadFailed = () => {
  if (failed || loader.hidden) return
  failed = true
  document.getElementById('bar').hidden = true
  document.getElementById('progress').textContent =
    'The city couldn’t load. Check your connection and make sure WebGL 2 is enabled.'
  document.getElementById('again').hidden = false
}
document.getElementById('again').onclick = () => location.reload()
document.querySelector('#game').addEventListener('webglcontextcreationerror', window.cityLoadFailed)
window.addEventListener('error', (e) => {
  if (e.target?.tagName === 'SCRIPT' || e.error) window.cityLoadFailed()
}, true)
