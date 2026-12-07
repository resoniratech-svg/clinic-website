import { useState, useEffect } from 'react'
import { X, MessageCircle, Phone } from 'lucide-react'

const WHATSAPP_NUMBER = '918688662767'

const TIME_SLOTS = [
  'Morning (10:00 AM - 1:00 PM)',
  'Afternoon (1:00 PM - 4:00 PM)',
  'Evening (4:00 PM - 8:00 PM)',
  'Flexible / Any Time',
]

const CONSULTATION_TYPES = ['In-Clinic Visit', 'Online Consultation']

function getTodayString() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatDisplayDate(dateStr) {
  if (!dateStr || !dateStr.includes('-')) return dateStr
  const [year, month, day] = dateStr.split('-')
  return `${day}-${month}-${year}`
}

function buildWhatsAppUrl(form) {
  const lines = [
    '*New Appointment Request - We Care Homeopathy*',
    '',
    `*Patient Name:* ${form.name.trim()}`,
    `*Phone:* ${form.phone.trim()}`,
    `*Consultation Type:* ${form.consultationType}`,
    `*Preferred Date:* ${formatDisplayDate(form.preferredDate)}`,
    `*Preferred Time:* ${form.preferredTime}`,
  ]

  if (form.email.trim()) {
    lines.push(`*Email:* ${form.email.trim()}`)
  }
  if (form.reason.trim()) {
    lines.push(`*Reason / Symptoms:* ${form.reason.trim()}`)
  }

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`
}

const createInitialForm = () => ({
  name: '',
  phone: '',
  consultationType: CONSULTATION_TYPES[0],
  preferredDate: getTodayString(),
  preferredTime: TIME_SLOTS[0],
  email: '',
  reason: '',
})

export default function AppointmentModal({ open, onClose }) {
  const [submitted, setSubmitted] = useState(false)
  const [submittedUrl, setSubmittedUrl] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState(createInitialForm)

  const handleClose = () => {
    setSubmitted(false)
    setSubmittedUrl('')
    setError('')
    setForm(createInitialForm())
    onClose()
  }

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') handleClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open])

  if (!open) return null

  const today = getTodayString()

  const handleChange = (e) => {
    if (error) setError('')
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const trimmedName = form.name.trim()
    const digitsOnly = form.phone.replace(/\D/g, '')

    if (!trimmedName) {
      setError('Please enter your full name.')
      return
    }
    if (digitsOnly.length < 10) {
      setError('Please enter a valid 10-digit phone number.')
      return
    }
    if (!form.preferredDate || form.preferredDate < today) {
      setError('Please select today or a future date.')
      return
    }

    const whatsappUrl = buildWhatsAppUrl(form)
    setSubmittedUrl(whatsappUrl)
    setSubmitted(true)

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-ink/50 p-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-xl2 bg-white shadow-cardHover"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-brand-border bg-white px-6 py-4">
          <h3 className="font-heading text-lg font-bold text-brand-blueDeep">Book an Appointment</h3>
          <button onClick={handleClose} aria-label="Close" className="rounded-full p-1 text-brand-slate hover:bg-brand-bg">
            <X size={20} />
          </button>
        </div>

        {submitted ? (
          <div className="px-6 py-8 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366]/15 text-[#25D366]">
              <MessageCircle size={26} />
            </div>
            <p className="font-heading text-xl font-bold text-brand-blue">Ready to Send on WhatsApp</p>
            <p className="mt-2 text-sm text-brand-slate">
              Please tap <strong>Send</strong> in WhatsApp so our clinic team can confirm your{' '}
              {formatDisplayDate(form.preferredDate)} slot.
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <a
                href={submittedUrl}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white hover:brightness-95 transition-all"
              >
                <MessageCircle size={18} />
                Send via WhatsApp
              </a>
              <a
                href={`tel:+${WHATSAPP_NUMBER}`}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-brand-border px-6 py-2.5 text-sm font-semibold text-brand-blue hover:bg-brand-bg"
              >
                <Phone size={16} />
                Or Call +91 86886 62767
              </a>
              <button
                type="button"
                onClick={handleClose}
                className="mt-1 text-sm font-semibold text-brand-slate hover:text-brand-ink"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
            {error && (
              <div className="rounded-lg border border-brand-red/30 bg-brand-redLight px-3 py-2 text-xs font-medium text-brand-red">
                {error}
              </div>
            )}

            <Field label="Full Name *" name="name" value={form.name} onChange={handleChange} required placeholder="Enter your full name" />
            <Field label="Phone Number *" name="phone" type="tel" value={form.phone} onChange={handleChange} required placeholder="e.g. 9876543210" />

            <div>
              <label className="mb-1.5 block text-sm font-medium text-brand-ink">Consultation Type *</label>
              <div className="grid grid-cols-2 gap-2">
                {CONSULTATION_TYPES.map((type) => {
                  const selected = form.consultationType === type
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setForm({ ...form, consultationType: type })}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        selected
                          ? 'border-brand-blue bg-brand-blueLight text-brand-blue'
                          : 'border-brand-border bg-white text-brand-slate hover:bg-brand-bg'
                      }`}
                    >
                      {type}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-brand-ink">Preferred Date *</label>
                <input
                  type="date"
                  name="preferredDate"
                  min={today}
                  value={form.preferredDate}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-brand-border px-3 py-2 text-sm outline-none focus:border-brand-blue"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-brand-ink">Preferred Time *</label>
                <select
                  name="preferredTime"
                  value={form.preferredTime}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm outline-none focus:border-brand-blue"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Field label="Email Address (Optional)" name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" />

            <div>
              <label className="mb-1 block text-sm font-medium text-brand-ink">Reason for visit</label>
              <textarea
                name="reason"
                value={form.reason}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-lg border border-brand-border px-3 py-2 text-sm outline-none focus:border-brand-blue"
                placeholder="e.g. Skin allergy, migraine, thyroid..."
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-red px-6 py-3 text-sm font-semibold text-white hover:bg-brand-redDeep transition-colors"
            >
              <MessageCircle size={18} />
              Continue to WhatsApp
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

function Field({ label, name, value, onChange, type = 'text', required, placeholder }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-brand-ink">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="w-full rounded-lg border border-brand-border px-3 py-2 text-sm outline-none focus:border-brand-blue"
      />
    </div>
  )
}
