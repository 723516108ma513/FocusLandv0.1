import { Check, Pin, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { formatNoteTime } from './noteUtils';
import type { Note } from './types';

type Props = {
  note?: Note;
  onChange: (id: string, patch: Partial<Pick<Note, 'title' | 'content'>>) => void;
  onDelete: (id: string) => void;
  onPin: (id: string) => void;
};

export function NoteEditor({ note, onChange, onDelete, onPin }: Props) {
  const [titleDraft, setTitleDraft] = useState(note?.title ?? '');
  const [contentDraft, setContentDraft] = useState(note?.content ?? '');
  const [saveState, setSaveState] = useState('已保存');
  const titleRef = useRef<HTMLInputElement | null>(null);
  const contentRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setTitleDraft(note?.title ?? '');
    setContentDraft(note?.content ?? '');
    setSaveState('已保存');
    window.setTimeout(() => titleRef.current?.focus(), 60);
  }, [note?.id]);

  useEffect(() => {
    if (!note) return;
    if (titleDraft === note.title && contentDraft === note.content) return;
    setSaveState('正在保存...');
    // Keep typing fluid by committing edits after the user pauses briefly.
    const timer = window.setTimeout(() => {
      onChange(note.id, {
        title: titleDraft.trim() || '未命名记录',
        content: contentDraft,
      });
      setSaveState('已自动保存');
    }, 420);
    return () => window.clearTimeout(timer);
  }, [contentDraft, note, onChange, titleDraft]);

  function addBulletLine() {
    const prefix = contentDraft.trim() ? '\n• ' : '• ';
    setContentDraft((current) => `${current}${prefix}`);
    window.setTimeout(() => contentRef.current?.focus(), 20);
  }

  if (!note) {
    return (
      <div className="note-editor empty">
        <strong>还没有记录</strong>
        <p>点击左上角的加号，创建第一条属于你的专注记录。</p>
      </div>
    );
  }

  return (
    <article className="note-editor">
      <div className="note-editor-actions">
        <span>
          <Check size={14} />
          {saveState}
        </span>
        <button className={note.isPinned ? 'active' : ''} type="button" onClick={() => onPin(note.id)}>
          <Pin size={15} />
          {note.isPinned ? '首页展示中' : '设为首页'}
        </button>
        <button
          className="danger"
          type="button"
          onClick={() => {
            if (window.confirm('确定删除这条记录吗？')) onDelete(note.id);
          }}
        >
          <Trash2 size={15} />
          删除
        </button>
      </div>

      <input
        ref={titleRef}
        className="note-title-input"
        value={titleDraft}
        onChange={(event) => setTitleDraft(event.target.value)}
        placeholder="记录标题"
      />
      <span className="note-edited-time">上次编辑：{formatNoteTime(note.updatedAt)}</span>
      <textarea
        ref={contentRef}
        className="note-body-input"
        value={contentDraft}
        onChange={(event) => setContentDraft(event.target.value)}
        placeholder="写下今天的想法、复盘、灵感或待整理的线索..."
      />
      <div className="note-format-bar">
        <button type="button" onClick={addBulletLine}>添加项目符号</button>
      </div>
    </article>
  );
}
