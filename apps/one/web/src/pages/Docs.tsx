import { useEffect, useRef, useState } from 'react'
import { Badge, cx, del, Empty, get, patch, post, timeAgo, useAction, useAsync, useSession } from '@kasi/ui'
import { renderMarkdown } from '../../../shared/markdown.ts'
import { useLive, type Doc, type Project } from '../lib.ts'
import { Link, navigate, useLocation } from '../router.tsx'
import { Skeleton } from './Skeleton.tsx'

const ICONS = ['📄', '📝', '📌', '💡', '📊', '🧭', '🎨', '📣', '🛠️', '📚', '✅', '🚀']
const TEMPLATES: { icon: string; title: string; body: string }[] = [
  { icon: '📝', title: 'Blank doc', body: '' },
  { icon: '🤝', title: 'Meeting notes', body: `# Meeting notes\n\n**Date:** ${new Date().toLocaleDateString('en-ZA')}\n**Attendees:** @\n\n## Agenda\n1. \n\n## Decisions\n- \n\n## Action items\n- [ ] ` },
  { icon: '🧭', title: 'Project brief', body: '# Project brief\n\n## Goal\nWhat does success look like?\n\n## Scope\n- \n\n## Timeline\n- Kick-off — \n- Delivery — \n\n## Budget\nR \n\n> Keep this doc updated as the project moves.' },
  { icon: '🛠️', title: 'How-to / SOP', body: '# How to …\n\n## When to use this\n\n## Steps\n1. \n2. \n3. \n\n## Gotchas\n- ' },
]

type BosFolder = { code: string; name: string; domain: string; description: string; access: 'read' | 'edit'; driveFolderId: string | null; fileCount: number }
type BosTemplate = { key: string; label: string; category: string; documentType: string; folderCode: string; classification: string; icon: string; description: string }
type BosConfig = { provisioned: boolean; tier: string; osProvisioningProfile: string; rootFolderId: string | null; folderCount: number; driveSynced?: boolean; templates: BosTemplate[] }
type BosFile = { id: string; folder_code: string; title: string; file_name: string; doc_id: string | null; drive_web_url: string | null; classification: string; author: string | null; created_at: string }

function BusinessOsBrowser() {
  const { me } = useSession()
  const cfg = useAsync(() => get<BosConfig>('/api/one/business-os/config'), [])
  const folders = useAsync(() => get<{ role: string; standard: string; rootFolderId: string | null; folders: BosFolder[] }>('/api/one/business-os/folders'), [])
  const [selectedCode, setSelectedCode] = useState<string>('')
  const files = useAsync(
    () => (selectedCode ? get<{ folder: BosFolder; access: string; files: BosFile[] }>(`/api/one/business-os/folders/${selectedCode}/files`) : Promise.resolve(null)),
    [selectedCode],
  )
  const [genOpen, setGenOpen] = useState(false)
  const [gen, setGen] = useState({ templateKey: 'branded_02_quote_proposal', title: '', clientName: '', projectName: '', amount: '', summary: '' })
  const { busy, run } = useAction()

  const activeFolder = folders.data?.folders.find((f) => f.code === selectedCode) ?? folders.data?.folders[0]
  useEffect(() => { if (!selectedCode && folders.data?.folders.length) setSelectedCode(folders.data.folders[0].code) }, [folders.data, selectedCode])

  const generateDoc = async () => {
    const r = await run(() => post<{ docId: string; folderCode: string; folderName: string }>('/api/one/business-os/generate', gen), 'Document generated & auto-routed')
    if (r) {
      setGen({ ...gen, title: '', clientName: '', projectName: '', amount: '', summary: '' })
      setGenOpen(false)
      setSelectedCode(r.folderCode)
      files.reload()
      folders.reload()
    }
  }

  return (
    <div className="k-stack">
      <div className="k-card k-row-between k-wrap">
        <div className="k-stack" style={{ gap: '0.25rem' }}>
          <strong>Business OS Drive Tree ({cfg.data?.folderCount ?? 0}/27 folders)</strong>
          <span className="k-fine">
            Role: <Badge tone="accent">{folders.data?.role ?? me?.accountRole}</Badge> · Standard: <code>STD-SEC-001</code> · Profile: <code>{cfg.data?.osProvisioningProfile ?? 'full_27'}</code> · {cfg.data?.driveSynced ? 'Live Google Drive' : 'Virtual / local sync'}
          </span>
        </div>
        <div className="k-row k-wrap">
          {!cfg.data?.provisioned && me?.accountRole === 'admin' && (
            <button className="k-btn k-btn-soft" disabled={busy} onClick={() => run(() => post('/api/one/business-os/provision', { tier: 'enterprise' }), '27-folder Business OS provisioned').then(() => { cfg.reload(); folders.reload() })}>Provision 27 folders</button>
          )}
          <button className="k-btn k-btn-primary" onClick={() => setGenOpen((v) => !v)}>{genOpen ? 'Close generator' : '＋ Generate & Auto-Route Doc'}</button>
        </div>
      </div>

      {genOpen && (
        <section className="k-card k-stack">
          <h3>Auto-Formatted Business OS Document</h3>
          <p className="k-fine">Branded templates &amp; governance docs automatically receive YAML frontmatter and route to their matching Business OS folder.</p>
          <div className="k-grid-2">
            <label className="k-field"><span className="k-field-label">Template</span>
              <select value={gen.templateKey} onChange={(e) => setGen({ ...gen, templateKey: e.target.value })}>
                {(cfg.data?.templates ?? []).map((t) => (
                  <option key={t.key} value={t.key}>{t.icon} {t.label} (→ Folder {t.folderCode})</option>
                ))}
              </select>
            </label>
            <label className="k-field"><span className="k-field-label">Document Title</span>
              <input value={gen.title} onChange={(e) => setGen({ ...gen, title: e.target.value })} placeholder="e.g. Q1 Client Platform Proposal" />
            </label>
            <label className="k-field"><span className="k-field-label">Client / Recipient (optional)</span>
              <input value={gen.clientName} onChange={(e) => setGen({ ...gen, clientName: e.target.value })} placeholder="Acme Holdings" />
            </label>
            <label className="k-field"><span className="k-field-label">Project / Reference (optional)</span>
              <input value={gen.projectName} onChange={(e) => setGen({ ...gen, projectName: e.target.value })} placeholder="BUS-001" />
            </label>
            <label className="k-field"><span className="k-field-label">Amount (optional)</span>
              <input value={gen.amount} onChange={(e) => setGen({ ...gen, amount: e.target.value })} placeholder="R 45,000.00" />
            </label>
          </div>
          <label className="k-field"><span className="k-field-label">Summary / Notes</span>
            <textarea rows={3} value={gen.summary} onChange={(e) => setGen({ ...gen, summary: e.target.value })} placeholder="Key scope, policy intent, or deliverables…" />
          </label>
          <div>
            <button className="k-btn k-btn-primary" disabled={busy || gen.title.trim().length < 2} onClick={generateDoc}>Generate &amp; Route to Drive</button>
          </div>
        </section>
      )}

      <div className="k-grid-2" style={{ alignItems: 'start' }}>
        <section className="k-card k-stack">
          <h3>Accessible Folders ({folders.data?.folders.length ?? 0})</h3>
          <ul className="k-list">
            {(folders.data?.folders ?? []).map((f) => (
              <li key={f.code}>
                <button
                  type="button"
                  className={cx('k-btn k-btn-ghost k-btn-block', selectedCode === f.code && 'k-btn-soft')}
                  style={{ justifyContent: 'space-between', textAlign: 'left' }}
                  onClick={() => setSelectedCode(f.code)}
                >
                  <span className="k-ellipsis">{f.name}</span>
                  <span className="k-row" style={{ gap: '0.35rem' }}>
                    <Badge tone={f.access === 'edit' ? 'ok' : 'warn'}>{f.access}</Badge>
                    <small className="k-muted">{f.fileCount}</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="k-card k-stack">
          <div className="k-row-between">
            <h3>{activeFolder?.name ?? 'Select a folder'}</h3>
            {activeFolder && <Badge tone={activeFolder.access === 'edit' ? 'ok' : 'warn'}>{activeFolder.access}</Badge>}
          </div>
          {activeFolder && <p className="k-muted">{activeFolder.description}</p>}
          {!files.data?.files.length ? (
            <Empty icon="📁" title="No files in this folder yet">Generate a formatted document to route it directly here.</Empty>
          ) : (
            <ul className="k-list">
              {files.data.files.map((file) => (
                <li key={file.id} className="k-row-between k-wrap" style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--k-border)' }}>
                  <div className="k-stack" style={{ gap: '0.15rem' }}>
                    <strong>{file.title}</strong>
                    <span className="k-fine">{file.file_name} · {file.classification} · {file.author ?? '—'} · {timeAgo(file.created_at)}</span>
                  </div>
                  <div className="k-row" style={{ gap: '0.35rem' }}>
                    {file.doc_id && <Link className="k-btn k-btn-sm k-btn-soft" to={`/docs/${file.doc_id}`}>Open in ONE</Link>}
                    {file.drive_web_url && <a className="k-btn k-btn-sm k-btn-ghost" href={file.drive_web_url} target="_blank" rel="noreferrer">Open in Drive</a>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

export function DocsPage() {
  const { query } = useLocation()
  const [tab, setTab] = useState<'workspace' | 'business-os'>(query.get('tab') === 'business-os' ? 'business-os' : 'workspace')
  const [q, setQ] = useState('')
  const [dq, setDq] = useState('')
  useEffect(() => { const t = setTimeout(() => setDq(q), 200); return () => clearTimeout(t) }, [q])
  const { data, loading, reload } = useAsync(() => get<Doc[]>(`/api/one/docs?q=${encodeURIComponent(dq)}`), [dq])
  const [picking, setPicking] = useState(false)
  const { busy, run } = useAction()
  useLive(reload, ['doc'])
  useEffect(() => { if (query.get('new')) setPicking(true) }, [query])
  const create = async (t: (typeof TEMPLATES)[number]) => {
    const d = await run(() => post<Doc>('/api/one/docs', { title: t.title === 'Blank doc' ? 'Untitled' : t.title, body: t.body, icon: t.icon }))
    if (d) navigate(`/docs/${d.id}?edit=1`)
  }
  const pinned = (data ?? []).filter((d) => d.pinned)
  const rest = (data ?? []).filter((d) => !d.pinned)
  const card = (d: Doc) => (
    <Link key={d.id} to={`/docs/${d.id}`} className="one-doc-card">
      <span className="one-doc-icon" aria-hidden>{d.icon}</span>
      <strong className="k-ellipsis">{d.title}</strong>
      <p className="k-muted one-clamp">{d.body.replace(/[#*`>\-[\]]/g, '').slice(0, 160) || 'Empty doc'}</p>
      <div className="k-row k-wrap k-fine">
        {d.visibility === 'private' && <Badge>🔒 Private</Badge>}
        {d.project_name && <Badge tone="accent">{d.project_name}</Badge>}
        <span>{d.editor ?? d.author ?? 'Someone'} · {timeAgo(d.updated_at)}</span>
      </div>
    </Link>
  )
  return (
    <div className="k-page one-wide">
      <div className="k-page-head">
        <div><h1>Docs</h1><p className="k-muted">Proposals, SOPs and Business OS governance docs — filtered by role per STD-SEC-001.</p></div>
        <div className="k-row k-wrap">
          <div className="k-seg k-seg-sm" role="tablist" aria-label="Docs view">
            <button role="tab" aria-selected={tab === 'workspace'} className={cx(tab === 'workspace' && 'is-active')} onClick={() => setTab('workspace')}>Workspace docs</button>
            <button role="tab" aria-selected={tab === 'business-os'} className={cx(tab === 'business-os' && 'is-active')} onClick={() => setTab('business-os')}>Business OS Drive</button>
          </div>
          {tab === 'workspace' && (
            <>
              <input type="search" placeholder="Search docs…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search docs" className="one-search-input" />
              <button className="k-btn k-btn-primary" onClick={() => setPicking((p) => !p)} aria-expanded={picking}>＋ New doc</button>
            </>
          )}
        </div>
      </div>
      {tab === 'business-os' ? (
        <BusinessOsBrowser />
      ) : (
        <>
          {picking && (
            <div className="one-templates" role="group" aria-label="Start from a template">
              {TEMPLATES.map((t) => <button key={t.title} className="one-template" disabled={busy} onClick={() => create(t)}><span aria-hidden>{t.icon}</span>{t.title}</button>)}
            </div>
          )}
          {loading && !data ? <Skeleton cards={6} /> : !data?.length ? (
            <Empty icon="📝" title={dq ? 'No docs match' : 'No docs yet'}>{!dq && <button className="k-btn k-btn-primary" onClick={() => setPicking(true)}>Write your first doc</button>}</Empty>
          ) : (
            <>
              {!!pinned.length && <><h3 className="one-section-title">📌 Pinned</h3><div className="one-doc-grid">{pinned.map(card)}</div></>}
              {!!rest.length && <><h3 className="one-section-title">All docs</h3><div className="one-doc-grid">{rest.map(card)}</div></>}
            </>
          )}
        </>
      )}
    </div>
  )
}

type Full = Doc & { canEdit?: boolean }

export function DocPage({ id }: { id: string }) {
  const { me } = useSession()
  const { query } = useLocation()
  const { data: doc, error, setData } = useAsync(() => get<Full>(`/api/one/docs/${id}`), [id])
  const { data: projects } = useAsync(() => get<Project[]>('/api/one/projects'), [])
  const [mode, setMode] = useState<'edit' | 'split' | 'read'>(query.get('edit') ? 'split' : 'read')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [saved, setSaved] = useState<'saved' | 'saving' | 'dirty'>('saved')
  const [iconOpen, setIconOpen] = useState(false)
  const ta = useRef<HTMLTextAreaElement>(null)
  const loaded = useRef<string | null>(null)
  const [ready, setReady] = useState(false)
  const { run } = useAction()

  useEffect(() => { if (doc && loaded.current !== doc.id) { loaded.current = doc.id; setTitle(doc.title); setBody(doc.body); setReady(true) } }, [doc])
  // Autosave shortly after typing stops.
  useEffect(() => {
    if (!doc || !ready || (title === doc.title && body === doc.body)) return
    setSaved('dirty')
    const t = setTimeout(async () => {
      setSaved('saving')
      const r = await run(() => patch<Doc>(`/api/one/docs/${id}`, { title: title.trim() || 'Untitled', body }))
      if (r) setData({ ...doc, ...r })
      setSaved(r ? 'saved' : 'dirty')
    }, 700)
    return () => clearTimeout(t)
  }, [title, body, doc, ready, id, run, setData])
  useLive((e) => {
    // Someone else edited: refresh only if we have no unsaved changes.
    if (e.type === 'changed' && e.id === id && saved === 'saved') get<Doc>(`/api/one/docs/${id}`).then((d) => { setData(d); setTitle(d.title); setBody(d.body) }).catch(() => {})
  }, ['doc'])

  if (error) return <div className="k-page"><Empty icon="🔍" title="Doc not found or private"><Link to="/docs" className="k-btn">Back to docs</Link></Empty></div>
  if (!doc) return <div className="k-page"><Skeleton rows={8} /></div>

  const update = (b: Record<string, unknown>) => run(() => patch<Doc>(`/api/one/docs/${id}`, b)).then((r) => r && setData({ ...doc, ...r }))
  const wrap = (before: string, after = before, placeholder = 'text') => {
    const el = ta.current
    if (!el) return
    const { selectionStart: s, selectionEnd: e } = el
    const sel = body.slice(s, e) || placeholder
    const next = body.slice(0, s) + before + sel + after + body.slice(e)
    setBody(next)
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + before.length, s + before.length + sel.length) })
  }
  const linePrefix = (prefix: string) => {
    const el = ta.current
    if (!el) return
    const s = body.lastIndexOf('\n', el.selectionStart - 1) + 1
    setBody(body.slice(0, s) + prefix + body.slice(s))
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(el.selectionStart + prefix.length, el.selectionStart + prefix.length) })
  }
  const mine = doc.created_by === me?.id

  return (
    <div className="k-page one-doc-page">
      <div className="k-row-between k-wrap one-doc-bar">
        <Link to="/docs" className="k-fine one-back">← Docs</Link>
        <div className="k-row k-wrap">
          <span className={cx('one-save', `is-${saved}`)} aria-live="polite">{saved === 'saved' ? '✓ Saved' : saved === 'saving' ? 'Saving…' : 'Unsaved'}</span>
          <div className="k-seg k-seg-sm" role="tablist" aria-label="Editor mode">
            {(['read', 'split', 'edit'] as const).map((m) => <button key={m} role="tab" aria-selected={mode === m} className={cx(mode === m && 'is-active')} onClick={() => setMode(m)}>{m === 'read' ? 'Read' : m === 'split' ? 'Split' : 'Write'}</button>)}
          </div>
          <select aria-label="Project" value={doc.project_id ?? ''} onChange={(e) => update({ projectId: e.target.value || null })} className="one-compact-select">
            <option value="">No project</option>{projects?.filter((p) => !p.system).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          {mine && <button className="k-btn k-btn-sm k-btn-ghost" onClick={() => update({ visibility: doc.visibility === 'private' ? 'workspace' : 'private' })}>{doc.visibility === 'private' ? '🔒 Private' : '👥 Shared'}</button>}
          <button className="k-icon-btn" aria-label={doc.pinned ? 'Unpin' : 'Pin'} aria-pressed={!!doc.pinned} onClick={() => update({ pinned: !doc.pinned })}>{doc.pinned ? '📌' : '📍'}</button>
          <button className="k-icon-btn" aria-label="Delete doc" onClick={() => confirm('Delete this doc?') && run(() => del(`/api/one/docs/${id}`), 'Doc deleted').then((r) => r && navigate('/docs'))}>🗑</button>
        </div>
      </div>
      <div className="one-doc-title">
        <div className="one-menu-wrap">
          <button className="one-doc-icon-btn" aria-label="Change icon" aria-expanded={iconOpen} onClick={() => setIconOpen((o) => !o)}>{doc.icon}</button>
          {iconOpen && <><div className="one-menu-scrim" onClick={() => setIconOpen(false)} /><div className="one-menu one-icon-grid">{ICONS.map((i) => <button key={i} aria-label={`Icon ${i}`} onClick={() => { setIconOpen(false); void update({ icon: i }) }}>{i}</button>)}</div></>}
        </div>
        <input value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Doc title" className="one-title-input" placeholder="Untitled" />
      </div>
      <p className="k-fine">By {doc.author ?? '—'} · edited {timeAgo(doc.updated_at)}{doc.editor ? ` by ${doc.editor}` : ''}</p>
      <div className={cx('one-editor', `is-${mode}`)}>
        {mode !== 'read' && (
          <div className="one-editor-pane">
            <div className="one-toolbar" role="toolbar" aria-label="Formatting">
              <button onClick={() => linePrefix('# ')} aria-label="Heading">H1</button>
              <button onClick={() => linePrefix('## ')} aria-label="Subheading">H2</button>
              <button onClick={() => wrap('**')} aria-label="Bold"><b>B</b></button>
              <button onClick={() => wrap('*')} aria-label="Italic"><i>I</i></button>
              <button onClick={() => wrap('~~')} aria-label="Strikethrough"><s>S</s></button>
              <button onClick={() => wrap('`')} aria-label="Code">{'</>'}</button>
              <button onClick={() => wrap('[', '](https://)', 'link')} aria-label="Link">🔗</button>
              <button onClick={() => linePrefix('- ')} aria-label="Bullet list">•</button>
              <button onClick={() => linePrefix('- [ ] ')} aria-label="Checklist">☑</button>
              <button onClick={() => linePrefix('> ')} aria-label="Quote">❝</button>
            </div>
            <textarea ref={ta} value={body} onChange={(e) => setBody(e.target.value)} aria-label="Doc body (markdown)" placeholder="Start writing… markdown works: # heading, **bold**, - lists, - [ ] checklists"
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'b') { e.preventDefault(); wrap('**') }
                if ((e.metaKey || e.ctrlKey) && e.key === 'i') { e.preventDefault(); wrap('*') }
              }} />
          </div>
        )}
        {mode !== 'edit' && (
          <div className="one-editor-preview one-md" onDoubleClick={() => mode === 'read' && setMode('split')}
            dangerouslySetInnerHTML={{ __html: renderMarkdown(body) || '<p class="k-muted">Nothing here yet — switch to Write to start.</p>' }} />
        )}
      </div>
    </div>
  )
}
