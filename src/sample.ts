import samplePdfUrl from '../samples/example/pdf.pdf?inline'

const decodeDataUrl = (dataUrl: string) => {
  const comma = dataUrl.indexOf(',')
  const header = dataUrl.slice(0, comma)
  const payload = dataUrl.slice(comma + 1)
  if (!header.includes(';base64')) return new TextEncoder().encode(decodeURIComponent(payload))
  const binary = atob(payload)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}

export const SAMPLE_FILE = new File([decodeDataUrl(samplePdfUrl)], '示例.pdf', {
  type: 'application/pdf',
  lastModified: 1735689600000
})
