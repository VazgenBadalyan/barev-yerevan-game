import { missing, steady } from './steady.js'
// Keep the network busy across high-latency connections, without letting a
// burst of completed downloads start more than four decoders. The next
// request starts only after one of the twelve slots releases its input.
export async function phoneDownloads(jobs, resolve, request = fetch, wait) {
  const controller = new AbortController()
  const { signal } = controller
  const waiting = []
  let active = 0, cursor = 0, failure
  async function run() {
    try {
      while (!signal.aborted && cursor < jobs.length) {
        const job = jobs[cursor++]
        const url = resolve(job.path)
        const bytes = await steady(
          async () => {
            const response = await request(url, { signal })
            if (!response.ok) throw missing(url, response.status)
            return job.model ? await response.arrayBuffer() : await response.blob()
          },
          { signal, wait },
        )
        if (signal.aborted) return
        if (active === 4) await new Promise((resume) => waiting.push(resume))
        else active++
        if (signal.aborted) return
        try {
          await job.load(bytes)
        } finally {
          if (waiting.length) waiting.shift()()
          else active--
        }
      }
    } catch (error) {
      if (signal.aborted) return
      failure = error
      controller.abort()
      for (const resume of waiting.splice(0)) resume()
    }
  }
  await Promise.all(Array.from({ length: Math.min(12, jobs.length) }, run))
  if (signal.aborted) throw failure
}
