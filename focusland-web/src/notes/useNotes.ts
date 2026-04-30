import { useEffect, useMemo, useState } from 'react';
import { ensureSinglePinned, loadNotes, saveNotes } from './noteUtils';
import type { Note } from './types';

export function useNotes(seedContent: string) {
  const [notes, setNotes] = useState<Note[]>(() => loadNotes(seedContent));
  const [selectedNoteId, setSelectedNoteId] = useState(() => notes[0]?.id ?? '');

  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  const selectedNote = useMemo(
    () => notes.find((note) => note.id === selectedNoteId) ?? notes[0],
    [notes, selectedNoteId],
  );
  const pinnedNote = useMemo(() => notes.find((note) => note.isPinned), [notes]);

  function createNote() {
    const next: Note = {
      id: `note-${Date.now()}-${Math.round(Math.random() * 9999)}`,
      title: '新记录',
      content: '',
      updatedAt: Date.now(),
      isPinned: notes.length === 0,
    };
    setNotes((current) => [next, ...current]);
    setSelectedNoteId(next.id);
    return next.id;
  }

  function updateNote(id: string, patch: Partial<Pick<Note, 'title' | 'content'>>) {
    setNotes((current) =>
      current.map((note) =>
        note.id === id
          ? {
              ...note,
              ...patch,
              updatedAt: Date.now(),
            }
          : note,
      ),
    );
  }

  function pinNote(id: string) {
    setNotes((current) => current.map((note) => ({ ...note, isPinned: note.id === id, updatedAt: note.id === id ? Date.now() : note.updatedAt })));
  }

  function deleteNote(id: string) {
    setNotes((current) => {
      const remaining = current.filter((note) => note.id !== id);
      return ensureSinglePinned(remaining);
    });
    setSelectedNoteId((current) => {
      if (current !== id) return current;
      const fallback = notes.find((note) => note.id !== id);
      return fallback?.id ?? '';
    });
  }

  return {
    notes,
    selectedNote,
    selectedNoteId,
    pinnedNote,
    setSelectedNoteId,
    createNote,
    updateNote,
    pinNote,
    deleteNote,
  };
}

