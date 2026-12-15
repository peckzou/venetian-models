import lagoon from './lagoon.mp3'
import canal from './canal.mp3'
import oars from './oars.mp3'
import voices from './voices.mp3'
import steps from './steps.mp3'
import porcelain from './porcelain.mp3'
import guitar from './guitar.mp3'
import bells from './bells.mp3'

const recordings = {lagoon, canal, oars, voices, steps, porcelain, guitar, bells}

export function installSound(listener, places) {
  const button = document.querySelector('#sound')
  const pause = document.querySelector('#pause')
  const AudioEngine = window.AudioContext || window.webkitAudioContext
  if (!AudioEngine) {
    button.hidden = true
    return
  }
  const volume = document.createElement('input')
  volume.type = 'range'
  volume.min = 0
  volume.max = 100
  volume.value = 75
  volume.setAttribute('aria-label','环境音量')
  const panel = document.createElement('label')
  panel.className = 'volume'
  panel.append('音量',volume)
  button.after(panel)
  let context, master, loading, timer
  function adjustVolume(){
    if (master && enabled) master.gain.setTargetAtTime(Number(volume.value)/100,context.currentTime,.084)
  }
  volume.oninput = adjustVolume
  let enabled = false
  const tracks = {}
  const point = index => [places[index][2], places[index][4]]
  const square = point(1)
  const cafe = point(4)
  const bridge = point(2)
  const church = point(3)
  const modern = places.length > 6
  const boat = modern ? [-121, 436] : [4,-5]
  const crowd = [square, cafe, bridge, church, point(5)]
  if (modern) crowd.push(point(7))

  function mix() {
    const {position:{x,y,z},yaw,day,riding} = listener()
    const distance = ([sx,sz]) => Math.hypot(sx-x,sz-z,y-2)
    const nearest = points => points.reduce((a,b) => distance(a)<distance(b)?a:b)
    const proximity = (source,radius) => 1/(1+(distance(source)/radius)**2)
    const street = nearest(crowd)
    const water = nearest([boat,bridge,church])
    const bell = nearest([square,church])
    const activity = pause?.classList.contains('paused') ? 0 : 1
    const height = 1/(1+y/82)
    const time = context.currentTime
    function set(name, level, source) {
      const track = tracks[name]
      const pan = source ? ((source[0]-x)*Math.cos(yaw)-(source[1]-z)*Math.sin(yaw))/Math.max(5,distance(source)) : 0
      track.volume.gain.setTargetAtTime(level,time,.32)
      track.pan.pan.setTargetAtTime(.67*pan,time,.22)
    }
    set('lagoon', .17+.09*day+.08*(1-height))
    set('canal', height*(.31+.49*proximity(water,66))*(1-.75*proximity(square,51)))
    set('oars', activity*(riding?.66:.48*proximity(water,45)),riding?null:water)
    set('voices', (.43+.19*day)*proximity(street,61),street)
    set('steps', riding?0:.26*activity*proximity(street,36),street)
    set('porcelain', .19*proximity(cafe,10),cafe)
    set('guitar', .53*activity*proximity(square,22),square)
    set('bells', .072+.14*proximity(bell,135),bell)
  }

  async function prepare() {
    const limiter = context.createDynamicsCompressor()
    limiter.threshold.value = -12
    limiter.ratio.value = 6
    master = context.createGain()
    master.gain.value = 0
    master.connect(limiter).connect(context.destination)
    await Promise.all(Object.entries(recordings).map(async ([name,url])=>{
      const bytes = Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0))
      const source = context.createBufferSource()
      source.buffer = await context.decodeAudioData(bytes.buffer)
      source.loop = true
      const volume = context.createGain()
      volume.gain.value = 0
      const pan = context.createStereoPanner()
      source.connect(volume).connect(pan).connect(master)
      tracks[name] = {source,volume,pan}
    }))
    for (const {source} of Object.values(tracks)) source.start()
  }

  function label() {
    button.setAttribute('aria-pressed',String(enabled))
    button.title = enabled ? '关闭环境音' : '开启环境音'
    button.setAttribute('aria-label',button.title)
  }
  function sync() {
    clearInterval(timer)
    label()
    if (!context) return
    if (enabled && !document.hidden) {
      context.resume().then(async ()=>{
        await loading
        if (!enabled || document.hidden) return
        clearInterval(timer)
        mix()
        timer = setInterval(mix,120)
        adjustVolume()
      }).catch(()=>{
        enabled = false
        clearInterval(timer)
        context.close()
        context = null
        label()
        button.title = '声音加载失败，点击重试'
      })
    } else {
      master.gain.setTargetAtTime(0,context.currentTime,.025)
      if (document.hidden) context.suspend()
      else setTimeout(()=>{ if (context && !enabled) context.suspend() },170)
    }
  }
  button.onclick = ()=>{
    if (!context) {
      context = new AudioEngine()
      loading = prepare()
    }
    enabled = !enabled
    sync()
  }
  document.addEventListener('visibilitychange',sync)
  label()
}
