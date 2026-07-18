import { BookOpen, Pin } from 'lucide-react';
import { formatNoteTime, notePreview } from './noteUtils';
import type { Note } from './types';

type Props = {
  note?: Note;
  onOpen: () => void;
  compact?: boolean;
};

export function PinnedNoteWidget({ note, onOpen, compact = false }: Props) {
  return (
    <button className={`pinned-note-widget ${compact ? 'compact' : ''}`} type="button" onClick={onOpen}>
      <span className="pinned-note-icon">{note ? <Pin size={15} /> : <BookOpen size={15} />}</span>
      <span>
        <small>{note ? `置顶记录 · ${formatNoteTime(note.updatedAt)}` : '记录本'}</small>
        <strong>{note?.title || '还没有置顶记录'}</strong>
        <em>{note ? notePreview(note.content) : '创建一条记录并设置为首页展示。'}</em>
      </span>
    </button>
  );
}
