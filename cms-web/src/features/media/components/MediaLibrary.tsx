import { useCallback, useEffect, useState, type FormEvent } from 'react';

import type { MediaGateway, MediaItem } from '../api/media.api.js';
import './media-library.css';

export type MediaLibraryProps = { accessToken: string; gateway: MediaGateway };

export function MediaLibrary({ accessToken, gateway }: MediaLibraryProps) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [search, setSearch] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [altText, setAltText] = useState('');
  const [caption, setCaption] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<MediaItem | null>(null);
  const [editAltText, setEditAltText] = useState('');
  const [editCaption, setEditCaption] = useState('');

  const load = useCallback(async (term: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await gateway.list(accessToken, { search: term, page: 1, pageSize: 24 });
      setItems(result.items);
    } catch (reason: unknown) {
      setError(reason instanceof Error ? reason.message : 'Unable to load media');
    } finally {
      setLoading(false);
    }
  }, [accessToken, gateway]);

  useEffect(() => { void load(''); }, [load]);

  const upload = (event: FormEvent): void => {
    event.preventDefault();
    if (file === null) return;
    setBusy(true);
    setError(null);
    void gateway.upload(accessToken, file, { altText, caption })
      .then(() => {
        setFile(null);
        setAltText('');
        setCaption('');
        return load(search);
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Unable to upload media'))
      .finally(() => setBusy(false));
  };

  const remove = (item: MediaItem): void => {
    setError(null);
    void gateway.delete(accessToken, item.id)
      .then(() => load(search))
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Unable to delete media'));
  };

  const beginEdit = (item: MediaItem): void => {
    setEditing(item);
    setEditAltText(item.altText);
    setEditCaption(item.caption);
  };

  const saveMetadata = (event: FormEvent): void => {
    event.preventDefault();
    if (editing === null) return;
    setError(null);
    void gateway.updateMetadata(accessToken, editing.id, {
      altText: editAltText,
      caption: editCaption
    }).then((updated) => {
      setItems((current) => current.map((item) => item.id === updated.id ? updated : item));
      setEditing(null);
    }).catch((reason: unknown) => setError(
      reason instanceof Error ? reason.message : 'Unable to update media'
    ));
  };

  return <section className="media-library" aria-labelledby="media-library-title">
    <header className="media-library__header">
      <div><p>Asset management</p><h2 id="media-library-title">Media Library</h2></div>
      <form className="media-library__upload" onSubmit={upload}>
        <label>Choose media file<input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,application/pdf" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label>
        <label>Alt text<input value={altText} maxLength={500} onChange={(event) => setAltText(event.target.value)} /></label>
        <label>Caption<input value={caption} maxLength={2000} onChange={(event) => setCaption(event.target.value)} /></label>
        <button type="submit" disabled={file === null || busy}>{busy ? 'Uploading…' : 'Upload media'}</button>
      </form>
    </header>
    <form className="media-library__search" onSubmit={(event) => { event.preventDefault(); void load(search); }}>
      <label>Search media<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Filename" /></label>
      <button type="submit">Search</button>
    </form>
    {error ? <p role="alert" className="media-library__error">{error}</p> : null}
    {loading ? <p>Loading media…</p> : null}
    {!loading && items.length === 0 ? <p>No media found</p> : null}
    <ul className="media-library__grid">
      {items.map((item) => <li key={item.id}>
        <div className="media-library__preview" aria-hidden="true">{item.mimeType.startsWith('image/') ? 'IMAGE' : 'FILE'}</div>
        <strong>{item.filename}</strong>
        <span>{item.altText || 'No alt text'}</span>
        <span>{formatBytes(item.sizeBytes)}</span>
        <button type="button" onClick={() => beginEdit(item)}>Edit {item.filename}</button>
        <button type="button" onClick={() => remove(item)}>Delete {item.filename}</button>
      </li>)}
    </ul>
    {editing ? <form className="media-library__details" onSubmit={saveMetadata}>
      <h3>Edit {editing.filename}</h3>
      <label>Edit alt text<input value={editAltText} maxLength={500} onChange={(event) => setEditAltText(event.target.value)} /></label>
      <label>Edit caption<textarea value={editCaption} maxLength={2000} onChange={(event) => setEditCaption(event.target.value)} /></label>
      <div><button type="submit">Save metadata</button><button type="button" onClick={() => setEditing(null)}>Cancel</button></div>
    </form> : null}
  </section>;
}

function formatBytes(bytes: number): string {
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
}
