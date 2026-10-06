'use client';

import { useEffect, useState } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { addMyBlockedWord, deleteMyBlockedWord, listMyBlockedWords, type BlockedWord } from '@/api/moderation';

export default function InfluencerBlockedWords() {
  const [words, setWords] = useState<BlockedWord[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () =>
    listMyBlockedWords()
      .then(({ data }) => setWords(Array.isArray(data.words) ? data.words : []))
      .catch(() => setError('Could not load blocked words'))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const word = draft.trim();
    if (!word) return;
    setSaving(true);
    setError('');
    try {
      await addMyBlockedWord(word);
      setDraft('');
      await load();
    } catch {
      setError('Could not add word (maybe already blocked)');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMyBlockedWord(id);
      setWords((prev) => prev.filter((w) => w.id !== id));
    } catch {
      setError('Could not remove word');
    }
  };

  return (
    <div className="mt-8 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <h2 className="text-lg font-semibold text-gray-900">Chat moderation words</h2>
      <p className="mt-1 text-sm text-gray-600">
        Add words to block in your live chat. Spotena also filters global illegal words set by admins.
      </p>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      <form onSubmit={handleAdd} className="mt-4 flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add blocked word or phrase"
          className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm"
          maxLength={64}
        />
        <button
          type="submit"
          disabled={saving || !draft.trim()}
          className="inline-flex items-center gap-1 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Add
        </button>
      </form>
      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
        </div>
      ) : words.length === 0 ? (
        <p className="mt-4 text-sm text-gray-500">No custom blocked words yet.</p>
      ) : (
        <ul className="mt-4 flex flex-wrap gap-2">
          {words.map((w) => (
            <li key={w.id} className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-800">
              {w.word}
              <button type="button" onClick={() => handleDelete(w.id)} className="text-gray-500 hover:text-red-600" aria-label={`Remove ${w.word}`}>
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
