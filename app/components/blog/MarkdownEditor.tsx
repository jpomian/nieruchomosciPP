'use client'

import { useMemo, useRef, useState } from 'react'
import { Bold, ChevronDown, Code2, Eye, Heading1, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Minus, Quote, Redo2, Strikethrough, Underline, Undo2, UserRoundPen } from 'lucide-react'
import { createPost } from '@/lib/actions/blog'

function ToolButton({ label, onClick, children }: { label: string; onClick?: () => void; children: React.ReactNode }) {
  return <button type="button" aria-label={label} title={label} onClick={onClick} className="toolbar-button">{children}</button>
}

function MarkdownPreview({ content }: { content: string }) {
  const html = useMemo(() => {
    const escapeHtml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
    const inline = (value: string) => {
      let result = escapeHtml(value)
      result = result.replace(/!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/g, '<img src="$2" alt="$1" />')
      result = result.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
      result = result.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/__([^_]+)__/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/_([^_]+)_/g, '<em>$1</em>').replace(/~~([^~]+)~~/g, '<del>$1</del>')
      return result
    }
    return content.split('\n').map((line) => {
      const heading = line.match(/^(#{1,6})\s+(.+)$/)
      if (heading) { const level = heading[1].length; return `<h${level}>${inline(heading[2])}</h${level}>` }
      if (/^\s*---+\s*$/.test(line)) return '<hr />'
      const quote = line.match(/^>\s?(.*)$/)
      if (quote) return `<blockquote>${inline(quote[1])}</blockquote>`
      const unordered = line.match(/^\s*[-*+]\s+(.+)$/)
      if (unordered) return `<div class="preview-list">• ${inline(unordered[1])}</div>`
      const ordered = line.match(/^\s*\d+\.\s+(.+)$/)
      if (ordered) return `<div class="preview-list">${line.match(/^\s*(\d+)/)?.[1]}. ${inline(ordered[1])}</div>`
      return line.trim() ? `<p>${inline(line)}</p>` : '<div class="preview-space"></div>'
    }).join('')
  }, [content])
  return <article className="preview-content" dangerouslySetInnerHTML={{ __html: html }} />
}

const initialContent = `# Pole do testowania\n Co dzisiaj napiszesz?`
const defaultThumbnail = 'https://nieruchomoscipodparasolem.pl/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Flogo-transparent.14f859f3.png&w=96&q=75'

export function MarkdownEditor() {
  const [content, setContent] = useState(initialContent)
  const [preview, setPreview] = useState(false)
  const [thumbnail, setThumbnail] = useState(defaultThumbnail)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [imgFailed, setImgFailed] = useState(false)
  const [title, setTitle] = useState('')
  const [authorId, setAuthorId] = useState(1)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const editorRef = useRef<HTMLTextAreaElement>(null)
  const update = (next: string) => setContent(next)
  const wrapSelection = (before: string, after = before, placeholder = 'text') => {
    const editor = editorRef.current
    if (!editor) return
    const start = editor.selectionStart, end = editor.selectionEnd
    const selected = content.slice(start, end) || placeholder
    update(content.slice(0, start) + before + selected + after + content.slice(end))
    requestAnimationFrame(() => { editor.focus(); editor.setSelectionRange(start + before.length, start + before.length + selected.length) })
  }
  const addHeading = (level: number) => {
    const editor = editorRef.current
    if (!editor) return
    const start = editor.selectionStart, end = editor.selectionEnd
    const lineStart = content.lastIndexOf('\n', start - 1) + 1
    const prefix = '#'.repeat(level) + ' '
    update(content.slice(0, lineStart) + prefix + content.slice(lineStart))
    requestAnimationFrame(() => { editor.focus(); editor.setSelectionRange(start + prefix.length, end + prefix.length) })
  }
  const insertLink = () => { const url = window.prompt('Enter a URL'); if (url) wrapSelection('[', `](${url})`, 'link text') }
  const insertImage = () => { const url = window.prompt('Enter an image URL'); if (url) wrapSelection('![', `](${url})`, 'Image description') }
  const insertList = (prefix: string) => { const editor = editorRef.current; if (!editor) return; const lineStart = content.lastIndexOf('\n', editor.selectionStart - 1) + 1; update(content.slice(0, lineStart) + prefix + content.slice(lineStart)); requestAnimationFrame(() => editor.focus()) }
  const togglePreview = () => setPreview((value) => !value)
  const handleSave = async () => {
    const trimmed = title.trim()
    if (!trimmed) { setSaveError('Wpisz tytuł, zanim zapiszesz.'); return }
    setSaving(true); setSaveError(null); setSaved(false)
    try {
      await createPost({ title: trimmed, content, thumbnail, authorId })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch {
      setSaveError('Nie udało się zapisać. Spróbuj ponownie.')
    } finally {
      setSaving(false)
    }
  }
  return (
    <>
      <input className="document-title" aria-label="Document title" placeholder="Zmień tytuł bloga tutaj..." value={title} onChange={(event) => setTitle(event.target.value)} />
      <div className="thumbnail-field">
        <button type="button" className="thumbnail-eye" aria-label="Podgląd miniatury" title="Podgląd miniatury" onClick={() => { setImgFailed(false); setPreviewOpen(true) }}><Eye size={15} /></button>
        <input type="url" className="document-thumbnail" aria-label="Document thumbnail" placeholder="Adres URL obrazka (miniatura bloga)" value={thumbnail} onChange={(event) => { setThumbnail(event.target.value); setImgFailed(false) }} />
      </div>
      <div className="editor-card">
        <div className="toolbar" role="toolbar" aria-label="Text formatting">
          <div className="tool-group"><ToolButton label="Undo" onClick={() => document.execCommand('undo')}><Undo2 /></ToolButton><ToolButton label="Redo" onClick={() => document.execCommand('redo')}><Redo2 /></ToolButton></div><span className="tool-divider" />
          <button className="style-select" aria-label="Text style" onClick={() => addHeading(1)}>Paragraph <ChevronDown size={13} /></button><span className="tool-divider" />
          <div className="tool-group"><ToolButton label="Heading 1" onClick={() => addHeading(1)}><Heading1 /></ToolButton><ToolButton label="Heading 2" onClick={() => addHeading(2)}><Heading2 /></ToolButton><ToolButton label="Heading 3" onClick={() => addHeading(3)}><Heading3 /></ToolButton><button className="heading-more" aria-label="Heading 4 to 6" onClick={() => addHeading(4)}>H<sup>4–6</sup></button></div><span className="tool-divider" />
          <div className="tool-group"><ToolButton label="Bold" onClick={() => wrapSelection('**')}><Bold /></ToolButton><ToolButton label="Italic" onClick={() => wrapSelection('*')}><Italic /></ToolButton><ToolButton label="Underline" onClick={() => wrapSelection('<u>', '</u>')}><Underline /></ToolButton><ToolButton label="Strikethrough" onClick={() => wrapSelection('~~')}><Strikethrough /></ToolButton></div><span className="tool-divider" />
          <div className="tool-group"><ToolButton label="Bulleted list" onClick={() => insertList('- ')}><List /></ToolButton><ToolButton label="Numbered list" onClick={() => insertList('1. ')}><ListOrdered /></ToolButton><ToolButton label="Quote" onClick={() => insertList('> ')}><Quote /></ToolButton><ToolButton label="Code" onClick={() => wrapSelection('`')}><Code2 /></ToolButton></div><span className="tool-divider" />
          <div className="tool-group"><ToolButton label="Insert link" onClick={insertLink}><Link2 /></ToolButton><ToolButton label="Insert image" onClick={insertImage}><ImagePlus /></ToolButton><ToolButton label="Horizontal rule" onClick={() => update(content + '\n\n---\n')}><Minus /></ToolButton></div>
        </div>
        <div className="editor-body">
          <textarea ref={editorRef} aria-label="Markdown editor" className="markdown-input" spellCheck={false} value={content} onChange={(event) => update(event.target.value)} />
          {preview && <section className="preview-panel" aria-label="Rendered Markdown preview"><div className="preview-label">PREVIEW</div><MarkdownPreview content={content} /></section>}
        </div>
        <footer className="editor-footer">
          <div className="word-stats"><span className="font-semibold">{content.trim().split(/\s+/).filter(Boolean).length} wyrazów</span><span className="stats-divider" /><span className='font-semibold'>{content.length} znaków</span></div>
          <div className="footer-actions">
            {saveError && <span className="save-error">{saveError}</span>}
            <span className="author-select"><UserRoundPen size={14} /><select value={authorId} aria-label="Autor" onChange={(event) => setAuthorId(Number(event.target.value))}><option value={1}>Ela</option><option value={2}>Ola</option></select></span>
            <button className={`mode-button ${preview ? 'preview-active' : ''}`} aria-pressed={preview} onClick={togglePreview}>{preview ? <Minus size={14} /> : <Eye size={14} />}{preview ? 'Schowaj' : 'Podgląd'}</button>
            <button className='mode-button font-semibold' onClick={handleSave} disabled={saving}>{saving ? 'Zapisywanie…' : saved ? 'Zapisano ✓' : 'Zapisz i wyślij'}</button>
          </div>
        </footer>
      </div>
      <div className="bottom-hint">Blog udostępniany jest automatycznie <span className="hint-separator">·</span> Nieruchomości pod parasolem</div>
      {previewOpen && (
        <div className="thumbnail-modal-backdrop" onClick={() => setPreviewOpen(false)}>
          <div className="thumbnail-modal" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="thumbnail-modal-close" aria-label="Zamknij podgląd" onClick={() => setPreviewOpen(false)}>×</button>
            <div className="thumbnail-modal-body">
              {!thumbnail.trim() ? (
                <span className="thumbnail-modal-empty">Wpisz adres URL obrazka, aby zobaczyć podgląd.</span>
              ) : imgFailed ? (
                <span className="thumbnail-modal-empty">Nie udało się wczytać obrazka. Sprawdź adres URL.</span>
              ) : (
                <img src={thumbnail} alt="Podgląd miniatury" onError={() => setImgFailed(true)} />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
