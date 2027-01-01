import { useState } from 'react'
import { Card } from '../../components/ui'
import { IDEAS, QUESTIONS } from '../../config/content'

const pick = (pool: string[], not?: string) => { const p = pool.filter((x) => x !== not); return p[Math.floor(Math.random() * p.length)] }

export function Fun() {
  const now = new Date()
  const daily = QUESTIONS[Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5) % QUESTIONS.length]
  const [question, setQuestion] = useState(daily)
  const [picked, setPicked] = useState<Record<string, string>>({})
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card title="Couple's question" className="sm:col-span-2">
        <p className="mb-3 font-display text-xl" aria-live="polite">{question}</p>
        <button className="btn btn-soft" onClick={() => setQuestion(pick(QUESTIONS, question))}>Another question</button>
      </Card>
      {Object.keys(IDEAS).map((k) => <Card key={k} title={k}>
        <p className="mb-3 min-h-[3rem] font-display text-lg" aria-live="polite">{picked[k] ?? 'Let luck decide 🍀'}</p>
        <button className="btn" onClick={() => setPicked((p) => ({ ...p, [k]: pick(IDEAS[k], p[k]) }))}>Generate {k.toLowerCase()}</button>
      </Card>)}
    </div>
  )
}
