// The panels for the year's highlights: one opened card, and everything found.
import { drawStory } from './storyPicture.js'
import { storyLink, storyYear } from './cityCards.js'
import { licenseLink } from './photoLicense.js'
import { local, online, shareButtons, shareMenu } from './shareButtons.js'
import { cardTitle } from './wishShelf.js'
import { tally } from './counting.js'

const pointer = () => !matchMedia('(pointer: coarse)').matches
const site = (link) => {
  try {
    return new URL(link).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

const starIcon =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 2.6 6.9L22 9.3l-5.7 4.6 1.9 7.1L12 17l-6.2 4 1.9-7.1L2 9.3l7.4-.4z"/></svg>'
const link = (href, text) => {
  const a = document.createElement('a')
  a.href = href
  a.target = '_blank'
  a.rel = 'noopener noreferrer'
  a.textContent = text
  return a
}

// The picture is a free photo that ships with the game, or the publisher's own
// one, loaded from their site and linked to their page. Nothing is copied. A
// card whose picture is missing or does not load shows only its words.
function picture(card, story) {
  const figure = card.querySelector('figure'),
    box = figure.querySelector('div'),
    credit = figure.querySelector('figcaption')
  const { photo, press, video } = story
  const shown = press || (!window.bundleFiles && photo)
  const plain = () => {
    figure.hidden = true
    card.classList.add('plain')
  }
  if (!shown) return plain()
  const img = new Image()
  img.decoding = 'async'
  img.width = shown.size[0]
  img.height = shown.size[1]
  img.alt = shown.about
  box.style.setProperty('--shape', img.width / img.height)
  img.onerror = plain
  img.src = press ? press.src : './photos/' + story.id + '.jpg'
  credit.append(shown.about + '. Photo: ', link(shown.link, shown.by))
  if (!press) {
    const license = licenseLink(photo.license)
    credit.append(', ', license ? link(license, photo.license) : photo.license)
  }
  box.prepend(img)
  if (!video) return
  // YouTube's player loads only when somebody presses play.
  const play = document.createElement('button')
  play.className = 'watch'
  play.textContent = video.play || 'Play the video'
  play.onclick = () => {
    const player = document.createElement('iframe')
    player.src = `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0`
    player.title = story.title
    player.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'
    player.referrerPolicy = 'strict-origin-when-cross-origin'
    box.style.setProperty('--shape', 16 / 9)
    box.replaceChildren(player)
    // YouTube sometimes asks for a sign-in first, so its own page stays one press away.
    credit.replaceChildren(`Video by ${video.by}. Not playing? `, link('https://www.youtube.com/watch?v=' + video.id, 'Watch it on YouTube'))
  }
  box.append(play)
}

export function showStory(panel, close, { story, frame, fresh, found, total, address, next }) {
  panel.innerHTML = `<article role="dialog" aria-modal="true" aria-labelledby="storyTitle" class="wishCard reading story">
    <figure><div><span class="badge">${starIcon}${storyYear} highlight</span></div><figcaption></figcaption></figure>
    <section>
      <small></small>
      <h1 id="storyTitle"></h1>
      <p data-when></p>
      <p data-about></p>
      <p data-more></p>
      <div class="actions">
        <button data-share hidden>Share</button>
        <button data-link hidden>Copy link</button>
      </div>
      <div class="actions">
        <button data-next>Find the next highlight</button>
        <button data-return>Back to the city</button>
      </div>
      <p role="status"></p>
    </section>
  </article>`
  const find = (s) => panel.querySelector(s)
  const message = find('[role=status]'),
    onward = find('[data-next]')
  find('small').textContent = (fresh ? 'YOU FOUND A HIGHLIGHT' : 'YOU FOUND THIS ONE') + `  ·  ${found} OF ${total}`
  find('h1').textContent = story.title
  find('[data-when]').textContent = [story.place, story.when].filter(Boolean).join('  ·  ')
  find('[data-about]').textContent = story.text
  picture(find('article'), story)
  // Which highlights people read on about. The credit under the picture is no story.
  find('[data-more]').addEventListener('click', (e) => e.target.closest('a') && tally('highlight article opened', { highlight: story.id }))
  // The first source opens as a button. It says where it leads.
  const [first, ...others] = story.sources
  const more = link(first, (story.more || 'Explore more') + ' ↗'),
    from = document.createElement('span')
  from.append('at ' + site(first) + (story.language ? `, in ${story.language}` : ''))
  for (const href of others) from.append(', or ', link(href, site(href)))
  find('[data-more]').append(more, from)

  const filename = `Yerevan-${story.id}.jpg`
  // The picture that goes with Share always shows the game, so it is free to send.
  const keep = () => drawStory(document.createElement('canvas'), frame, story, address).toDataURL('image/jpeg', 0.93)
  const page = () => storyLink(location.href, story.id)
  // The link shows this card's picture in the chat. Without one, send the picture.
  function file() {
    const raw = atob(keep().split(',')[1])
    return new File([Uint8Array.from(raw, (b) => b.charCodeAt(0))], filename, { type: 'image/jpeg' })
  }
  const linked = online() && !local()
  const blank = () => ({ files: [new File([''], filename, { type: 'image/jpeg' })] })
  const menu = shareMenu() && (linked || navigator.canShare?.(blank()))
  const main = shareButtons(find, {
    menu:
      menu &&
      (() =>
        navigator.share(
          linked ? { title: story.title, text: story.title, url: page() } : { files: [file()], title: story.title, text: story.text },
        )),
    what: 'highlight',
    text: page,
    copied: 'Link copied. Paste it in a chat. It opens this highlight for anyone.',
  })
  onward.hidden = !next
  onward.onclick = () => {
    close()
    next()
  }
  if (!next) message.textContent = `That was the last one. You found all ${total}. Շնորհակալություն!`
  find('[data-return]').onclick = close
  // A saved copy of the game has nothing to share, so the next step comes first.
  const lead = main || (next ? onward : find('[data-return]'))
  lead.classList.add('primary')
  if (pointer()) lead.focus()
}

export function showAlbum(panel, close, { cards, wishes, book, found, total, next, nearest, wish, leaveWish, read }) {
  panel.innerHTML = `<article role="dialog" aria-modal="true" aria-labelledby="albumTitle" class="cardAlbum">
    <small>ԵՐԵՎԱՆ</small>
    <h1 id="albumTitle">${storyYear} highlights</h1>
    <p data-about></p>
    <progress></progress>
    <div class="actions">
      <button class="primary" data-next>Find the nearest highlight</button>
      <button data-message>Find the nearest message</button>
      <button data-wish>${leaveWish}</button>
      <button data-return>Back to the city</button>
    </div>
    <ul data-cards></ul>
    <h2 hidden>Messages</h2>
    <ul data-wishes></ul>
  </article>`
  const find = (s) => panel.querySelector(s)
  find('[data-about]').textContent = !found
    ? `${total} things that happened in Yerevan in ${storyYear}, each hidden where it happened. Walk up to a gold star to open one.`
    : found < total
      ? `You found ${found} of ${total}. Open any of them again below.`
      : `You found all ${total}. Շնորհակալություն!`
  const bar = find('progress')
  bar.max = total
  bar.value = found
  bar.setAttribute('aria-label', `${found} of ${total} highlights found`)
  const go = (selector, act) => {
    const b = find(selector)
    b.hidden = !act
    b.onclick = () => {
      close()
      act()
    }
  }
  go('[data-next]', next)
  go('[data-message]', nearest)
  go('[data-wish]', wish)
  find('[data-return]').onclick = close
  const row = (q) => {
    const saved = book.get(q.id)
    const item = document.createElement('li')
    const b = document.createElement('button')
    const name = document.createElement('b'),
      place = document.createElement('span')
    name.textContent = q.from === 'story' ? saved?.title || 'Highlight' : q.wish
    if (q.from !== 'story') name.dataset.own = ''
    place.textContent = q.from === 'story' ? saved?.place || '' : (q.from === 'mine' ? 'Yours · ' : 'Sent to you · ') + cardTitle(q)
    b.append(name, place)
    b.onclick = () => {
      close()
      read(q)
    }
    item.append(b)
    return item
  }
  find('[data-cards]').append(...cards.map(row))
  find('[data-wishes]').append(...wishes.map(row))
  find('h2').hidden = !wishes.length
  if (pointer()) (next ? find('[data-next]') : find('[data-return]')).focus()
}
