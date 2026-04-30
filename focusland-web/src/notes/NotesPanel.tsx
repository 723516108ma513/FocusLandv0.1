import { Plus, Pin, Trash2, X } from 'lucide-react';
import { NoteEditor } from './NoteEditor';
import { formatNoteTime, notePreview } from './noteUtils';
import type { Note } from './types';

type Props = {
  notes: Note[];
  selectedNote?: Note;
  selectedNoteId: string;
  onClose: () => void;
  onCreate: () => void;
  onSelect: (id: string) => void;
  onChange: (id: string, patch: Partial<Pick<Note, 'title' | 'content'>>) => void;
  onDelete: (id: string) => void;
  onPin: (id: string) => void;
};

export function NotesPanel({
  notes,
  selectedNote,
  selectedNoteId,
  onClose,
  onCreate,
  onSelect,
  onChange,
  onDelete,
  onPin,
}: Props) {
  return (
    <div className="notes-overlay" role="dialog" aria-modal="true" aria-label="记录本">
      <section className="notes-panel">
        <header className="notes-panel-head">
          <div>
            <span>专注记录</span>
            <strong>记录本</strong>
          </div>
          <div className="notes-head-actions">
            <button type="button" onClick={onCreate} aria-label="新建记录">
              <Plus size={18} />
            </button>
            <button type="button" onClick={onClose} aria-label="关闭记录本">
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="notes-workspace">
          <aside className="notes-list" aria-label="记录列表">
            {notes.length === 0 && (
              <button className="note-list-empty" type="button" onClick={onCreate}>
                <strong>还没有记录</strong>
                <span>点击这里创建第一条便签。</span>
              </button>
            )}
            {notes.map((note) => (
              <article className={`note-list-item ${note.id === selectedNoteId ? 'active' : ''}`} key={note.id}>
                <button type="button" onClick={() => onSelect(note.id)}>
                  <span>
                    <strong>{note.title || '未命名记录'}</strong>
                    {note.isPinned && <Pin size={12} />}
                  </span>
                  <em>{notePreview(note.content, '空白记录')}</em>
                  <small>{formatNoteTime(note.updatedAt)}</small>
                </button>
                <button
                  className="note-list-delete"
                  type="button"
                  onClick={() => {
                    if (window.confirm('确定删除这条记录吗？')) onDelete(note.id);
                  }}
                  aria-label={`删除 ${note.title || '未命名记录'}`}
                >
                  <Trash2 size={14} />
                </button>
              </article>
            ))}
          </aside>

          <NoteEditor note={selectedNote} onChange={onChange} onDelete={onDelete} onPin={onPin} />
        </div>
      </section>
    </div>
  );
}
