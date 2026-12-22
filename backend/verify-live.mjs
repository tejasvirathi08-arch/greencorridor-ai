import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const normalize = html => html.replace(/\r\n/g, '\n').trim()
try {
  const local = readFileSync(new URL('../dist/online/index.html', import.meta.url), 'utf8')
  const response = await fetch('https://greencorridor-ai.vercel.app/', {
    redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(20000)
  })
  console.log('Website status', response.status)
  if (response.status !== 200) throw Error('Check the production URL in Vercel.')
  const mapResponse = await fetch('https://greencorridor-ai.vercel.app/map.html?v=jaipur-2', {redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(20000)})
  const expectedMap=normalize(readFileSync(new URL('../dist/online/map.html',import.meta.url),'utf8'))
  if(!mapResponse.ok||normalize(await mapResponse.text())!==expectedMap)throw Error('Street map does not match the latest local file.')
  console.log('Verified Jaipur street map with Junctions and Fit route controls.')
  const live = normalize(await response.text())
  if(!live.includes('id="openOSM"'))throw Error('Live OSM update is missing from this deployment.')
  const expected = normalize(local)
  const hud = /<script\s+async\s+src=(["'])\/\.netlify\/scripts\/hud(?:\?[^"'<>\s]*)?\1(?:\s+data-(?:nf-variant|netlify-site-id|app-host|account-tier)=(?:"[^"<>]*"|'[^'<>]*'))+\s*><\/script>/i
  const hudTag = live.match(hud)?.[0]
  const withoutHud = hudTag ? live.replace(hud, '') : live
  if (hudTag) console.log('Recognized Netlify HUD script. Comparing the rest of the page.')
  if (withoutHud !== expected) {
    const withoutComments = s => s.replace(/<!--[^<>]*?-->/g, '').replace(/>\s+</g, '><').trim()
    if (withoutComments(withoutHud) === withoutComments(expected)) {
      console.log('Remaining differences are confined to comments or whitespace between tags.')
    }
    const scripts = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi
    const original = expected.match(scripts) ?? []
    for (const [block, attrs, body] of live.matchAll(scripts)) {
      const known = original.indexOf(block)
      if (known >= 0) {
        original.splice(known, 1)
        continue
      }
      const src = attrs.match(/\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)
      if (src) {
        try {
          const url = new URL(src[1] ?? src[2] ?? src[3], response.url || 'https://greencorridor-ai.vercel.app/')
          console.log('Extra script origin', /^https?:$/.test(url.protocol) ? url.origin : 'non-web URL')
          if (/^https?:$/.test(url.protocol)) {
            const path = url.pathname.split('/').map(part =>
              /^[a-zA-Z0-9_.-]{0,48}$/.test(part) && !/[a-f0-9]{20,}/i.test(part) ? part : '[redacted]')
            console.log('Extra script path', path.join('/').slice(0, 200))
          }
          console.log('Script attributes', [...attrs.matchAll(/\s([\w:-]+)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?/g)].map(m => m[1]).join(', '))
          console.log('Script position', live.indexOf(block) < live.search(/<meta\b[^>]*Content-Security-Policy/i) ? 'before policy' : 'after policy or policy missing')
        } catch { console.log('Extra script has an invalid URL') }
      } else {
        console.log('Extra inline script, characters', body.length)
        console.log('Inline SHA-256', createHash('sha256').update(body).digest('hex'))
      }
      const markers = [...new Set(block.match(/netlify[-_ ]?(?:rum|identity|drawer|toolbar|analytics)|netlify-rum\.vercel\.app|cloudflareinsights|googletagmanager|google-analytics|data-cfasync|email-decode/gi))]
      console.log('Recognized text clues', markers.join(', ') || 'none')
    }
    const policy = html => html.match(/<meta\b[^>]*http-equiv=["']Content-Security-Policy["'][^>]*>/gi) ?? []
    console.log('Security policy meta tag', policy(expected).length && JSON.stringify(policy(live)) === JSON.stringify(policy(expected)) ? 'matches' : 'changed or missing')
    const markup = html => html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    const tags = html => markup(html).match(/<[a-z][^>]*>/gi) ?? []
    function changes(a, b) {
      const remaining = tags(b)
      return tags(a).filter(tag => {
        const i = remaining.indexOf(tag)
        if (i < 0) return true
        remaining.splice(i, 1)
        return false
      }).map(tag => tag.match(/^<[\w-]+/)[0].slice(1)).slice(0, 15).join(', ') || 'none'
    }
    console.log('New or modified opening tags', changes(live, expected))
    console.log('Missing or replaced opening tags', changes(expected, live))
    const compact = html => markup(html).replace(/>\s+</g, '><').trim()
    console.log('HTML after ignoring spaces between tags and removing scripts and styles', compact(live) === compact(expected) ? 'matches' : 'differs')
    for (const [label, pattern] of [
      ['Dashboard and login code', /<script\b[^>]*>[\s\S]*?<\/script>/gi],
      ['Styles', /<style\b[^>]*>[\s\S]*?<\/style>/gi]
    ]) {
      const blocks = live.match(pattern) ?? []
      console.log(label, blocks.includes(expected.match(pattern)[0]) ? 'found exact block' : 'changed or missing', '- live blocks', blocks.length)
    }
    console.log('Remaining HTML', markup(live) === markup(expected) ? 'matches' : 'differs')
    for (const file of ['desktop.css', 'android.css']) {
      const css = normalize(readFileSync(new URL('../portal/' + file, import.meta.url), 'utf8'))
      console.log(file, live.includes(css) ? 'found' : 'exact text not found')
    }
    const index = await fetch('https://greencorridor-ai.vercel.app/index.html?verify=' + Date.now(), {
      redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(20000)
    })
    const page = normalize(await index.text())
    console.log('Direct index.html', index.status, page === expected ? 'matches local build' : page === live ? 'same as homepage' : 'different response')
    throw Error('Homepage does not match the local file.')
  }
  console.log(hudTag ? 'Page matches except for the Netlify HUD tag.' : 'Live page matches the local build.')
  console.log('Sign in through your browser and check your role dashboard.')
} catch (error) {
  console.error('Verification incomplete.', error.cause?.code ?? error.message)
  process.exitCode = 1
}
