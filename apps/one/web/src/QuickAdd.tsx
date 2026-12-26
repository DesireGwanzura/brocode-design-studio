import { useEffect, useState } from 'react'
import { Badge, Modal, post, useAction, useSession } from '@kasi/ui'
import { parseQuickAdd } from '../../shared/quickadd.ts'
import { dueLabel, PRIORITY, type Task } from './lib.ts'
import { navigate } from './router.tsx'

/** Live preview of how the smart quick-add parser reads a sentence. */
export function QuickAddPreview({ text }: { text: string }) {
  const p = parseQuickAdd(text)
  if (!text.trim()) return <p className="k-fine">Try: <code>Call Thandi tomorrow 3pm #sales !high</code> or <code>Send VAT201 friday @lerato</code></p>
  return (
    <div className="one-qa-preview" aria-live="polite" data-testid="qa-preview">
      <strong className="one-qa-title">{p.title || 'Untitled task'}</strong>
      <div className="k-row k-wrap">
        {p.dueAt && <Badge tone="accent">📅 {dueLabel(p.dueAt.toISOString())}</Badge>}
        <Badge tone={PRIORITY[p.priority].tone}>⚑ {PRIORITY[p.priority].label}</Badge>
        {p.tags.map((t) => <Badge key={t}>#{t}</Badge>)}
        {p.mentions.map((m) => <Badge key={m} tone="ok">@{m}</Badge>)}
      </div>
    </div>
  )
}

export function QuickAdd({ open, onClose, projectId }: { open: boolean; onClose: () => void; projectId?: string }) {
  const [text, setText] = useState('')
  const { busy, run } = useAction()
  const { can } = useSession()
  useEffect(() => { if (!open) setText('') }, [open])
  const submit = async (again: boolean) => {
    if (!text.trim()) return
    const t = await run(() => post<Task>('/api/one/quick-add', { text, projectId }), 'Task added')
    if (!t) return
    setText('')
    if (!again) { onClose(); if (!projectId) navigate(`${location.pathname}?task=${t.id}`) }
  }
  return (
    <Modal open={open} onClose={onClose} title="⚡ Quick add"
      footer={<>
        <span className="k-fine one-qa-hint">↵ add · ⇧↵ add another</span>
        <button className="k-btn k-btn-primary" disabled={busy || !text.trim() || !can('tasks')} onClick={() => submit(false)}>Add task</button>
      </>}>
      <div className="k-stack">
        <input autoFocus value={text} onChange={(e) => setText(e.target.value)} aria-label="Describe the task" placeholder="What needs doing? e.g. Quote Ubuntu Bakery friday #sales !high"
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void submit(e.shiftKey) } }} className="one-qa-input" />
        <QuickAddPreview text={text} />
        <p className="k-fine">Dates like <em>today</em>, <em>tomorrow 9am</em>, <em>next mon</em>, <em>15 Mar</em> · <em>#tag</em> · <em>!high</em> / <em>!urgent</em> · <em>@name</em> assigns a teammate.</p>
      </div>
    </Modal>
  )
}
