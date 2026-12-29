import { useEffect, useRef, useState } from 'react'
import { content, whatsApp } from '../content/content.js'

const field = 'mt-1 block w-full rounded-lg border border-[#cfc4b6] bg-white px-3 py-2.5 text-base text-[#2c2621] focus-visible:outline-2 focus-visible:outline-[#a8552b]'
const submit = 'min-h-11 rounded-full bg-[#a8552b] px-5 font-medium text-white hover:bg-[#8a4321] disabled:opacity-60'

function Field({ label, name, as: As = 'input', children, ...rest }) {
  return <label className="block text-sm font-semibold">{label}{rest.required && ' *'}<As name={name} className={field} {...rest}>{children}</As></label>
}
const serviceNames = () => ['General enquiry', ...content.rooms.filter((r) => !['about', 'contact'].includes(r.id)).map((r) => r.name), ...content.additional.map((s) => s.title)]
function Service({ value }) {
  const list = serviceNames()
  return (
    <Field label="Required service" name="service" as="select" defaultValue={value ?? list[0]}>
      {[...new Set([...list, ...(value ? [value] : [])])].map((n) => <option key={n}>{n}</option>)}
    </Field>
  )
}
/** Sends to the website's server. A page without that server answers with something that is not JSON. */
async function post(url, options) {
  let r, data
  try { r = await fetch(url, { method: 'POST', ...options }); data = await r.json() } catch { throw Error('The studio server cannot be reached from this page. Please contact us on WhatsApp.') }
  if (!r.ok) throw Error(data.error || 'Something went wrong. Please try again.')
  return data
}
const json = (body) => ({ headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

/** Form that is sent to the server, with its three states: ready, sending, sent. */
function ServerForm({ send, done, label, children }) {
  const [state, setState] = useState('ready'), [error, setError] = useState('')
  if (state === 'sent') return <p role="status" className="mt-4 rounded-lg bg-[#e6eddd] p-4 font-semibold">{done}</p>
  return (
    <form className="mt-4 space-y-3" onSubmit={async (e) => {
      e.preventDefault()
      if (state !== 'ready') return
      setError(''); setState('sending')
      try { await send(new FormData(e.currentTarget)); setState('sent') } catch (x) { setError(x.message); setState('ready') }
    }}>
      {children}
      {error && <p role="alert" className="font-semibold text-[#a32a1c]">{error} <a className="underline" href={whatsApp()} target="_blank" rel="noreferrer">WhatsApp</a></p>}
      <button className={submit} disabled={state !== 'ready'}>{state === 'sending' ? 'Sending…' : label}</button>
    </form>
  )
}

/** Form that opens WhatsApp with the message written. */
function WhatsAppForm({ service, tv }) {
  const send = (e) => {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const text = `Hello Sivan Films!\nName: ${d.get('name')}\nCompany: ${d.get('company')}\n${tv ? 'Channel / service' : 'Service'}: ${d.get('service')}\nLocation: ${d.get('city')}\nRequirement: ${d.get('details')}`
    // a link also opens in frames where window.open is refused
    Object.assign(document.createElement('a'), { href: whatsApp(text), target: '_blank', rel: 'noopener noreferrer' }).click()
  }
  return (
    <form className="mt-4 space-y-3" onSubmit={send}>
      <Field label="Your name" name="name" required maxLength={100} autoComplete="name" />
      <Field label="Company / organisation" name="company" maxLength={140} autoComplete="organization" />
      {tv ? <Field label="Channel / service" name="service" maxLength={100} defaultValue={service} /> : <Service value={service} />}
      <Field label="City / location" name="city" maxLength={100} />
      <Field label={tv ? 'Your requirement' : 'Project requirements'} name="details" as="textarea" rows={4} required maxLength={2000} placeholder="Include your preferred timeline." />
      <button className={submit}>Continue to WhatsApp</button>
      <p className="text-sm">You can review the message before sending.</p>
    </form>
  )
}

const ProjectForm = () => (
  <ServerForm label="Submit enquiry" done="Thank you! Your enquiry has been received. Our team will contact you." send={(d) => post('/api/clients', json(Object.fromEntries(d)))}>
    <Field label="Your name" name="name" required maxLength={100} autoComplete="name" />
    <Field label="Company / organisation" name="company" maxLength={140} autoComplete="organization" />
    <Field label="Phone or email" name="reply" required maxLength={160} autoComplete="email" />
    <Service />
    <Field label="Tell us about your project" name="details" as="textarea" rows={4} required maxLength={2000} />
  </ServerForm>
)

const ROLES = ['Film production', '3D / animation', 'Video editing', 'Creative / design', 'Marketing / media', 'Software / immersive experiences', 'Other']
const sendCareer = (d) => {
  const pdf = d.get('resume')
  if (!pdf?.size || pdf.size > 5 * 1024 * 1024 || pdf.type !== 'application/pdf') throw Error('Choose a PDF resume up to 5 MB.')
  return post('/api/careers', { body: d })
}
const CareersForm = () => (
  <ServerForm label="Submit application" done="Application received. Thank you for your interest in Sivan Films. Our team will review your details." send={async (d) => sendCareer(d)}>
    <Field label="Role or area of interest" name="role" as="select" required defaultValue=""><option value="" disabled>Choose an area</option>{ROLES.map((r) => <option key={r}>{r}</option>)}</Field>
    <Field label="Full name" name="name" required maxLength={100} autoComplete="name" />
    <Field label="Email" name="email" type="email" required maxLength={160} autoComplete="email" />
    <Field label="Phone" name="phone" type="tel" required maxLength={30} autoComplete="tel" />
    <Field label="Location" name="location" required maxLength={120} />
    <Field label="Experience" name="experience" required maxLength={120} placeholder="e.g. 2 years, recent graduate" />
    <Field label="Portfolio or previous work link" name="portfolio" type="url" maxLength={500} placeholder="https://" />
    <Field label="Why do you want to join Sivan Films?" name="motivation" as="textarea" rows={4} required maxLength={2000} />
    <Field label="When could you join?" name="availability" required maxLength={120} placeholder="e.g. Immediately, 30 days" />
    <Field label="Which software or tools are your strengths? (optional)" name="software" as="textarea" rows={2} maxLength={1000} />
    <Field label="What did you personally contribute to a past project? (optional)" name="contribution" as="textarea" rows={3} maxLength={2000} />
    <Field label="Resume (PDF, up to 5 MB)" name="resume" type="file" accept=".pdf,application/pdf" required />
    <p className="text-sm">We use your application to assess opportunities and contact you. Your details and resume are available only to authorised Sivan Films administrators.</p>
  </ServerForm>
)

function Chat() {
  const [messages, setMessages] = useState([{ text: 'Vanakkam! Take a seat. Ask me about Sivan Films, our services, locations or contact details.' }])
  const [busy, setBusy] = useState(false)
  const end = useRef()
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [messages])
  const ask = async (e) => {
    e.preventDefault()
    const form = e.currentTarget, question = form.question.value.trim()
    if (!question || busy) return
    form.reset(); setBusy(true)
    setMessages((m) => [...m, { mine: true, text: question }])
    let answer
    try { answer = await post('/api/enquiry-chat', { ...json({ question }), signal: AbortSignal.timeout(15000) }) } catch (x) { answer = { answer: x.message } }
    setMessages((m) => [...m, { text: answer.answer, source: answer.source }]); setBusy(false)
  }
  return (
    <div className="mt-4">
      <div role="log" aria-live="polite" className="max-h-72 space-y-2 overflow-y-auto">
        {messages.map((m, i) => (
          <div key={i} className={`whitespace-pre-line rounded-xl p-3 ${m.mine ? 'ml-10 bg-[#a8552b] text-white' : 'mr-10 bg-white'}`}>{m.text}{m.source && <small className="mt-1 block opacity-75">From: {m.source}</small>}</div>
        ))}
        <div ref={end} />
      </div>
      <form onSubmit={ask} className="mt-3 flex items-end gap-2">
        <label className="flex-1"><span className="sr-only">Your question</span><input name="question" required maxLength={1000} autoComplete="off" placeholder="Ask your question" className={field} /></label>
        <button className={submit} disabled={busy}>{busy ? 'Wait…' : 'Send'}</button>
      </form>
    </div>
  )
}

export default function Form({ kind, service }) {
  if (kind === 'project') return <ProjectForm />
  if (kind === 'careers') return <CareersForm />
  if (kind === 'chat') return <Chat />
  return <WhatsAppForm service={service} tv={kind === 'tv'} />
}
