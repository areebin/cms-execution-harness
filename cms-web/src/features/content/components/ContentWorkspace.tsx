import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Subject, tap } from 'rxjs';

import type {
  ContentSubmissionGateway,
  ContentPublicationGateway,
  ContentBrowseGateway,
  ContentSummary,
  ContentUpdateGateway,
  DraftCreationGateway,
  DraftUpdateGateway
} from '../api/content.api.js';
import { createAutosaveStream } from '../streams/autosave.stream.js';
import type {
  AutosaveFormSnapshot,
  AutosaveStatus,
  ContentType,
  CreatedDraft
} from '../types/content.types.js';
import { AutosaveIndicator } from './AutosaveIndicator.js';
import './content-workspace.css';

export type ContentWorkspaceProps = {
  accessToken: string;
  gateway: DraftCreationGateway & DraftUpdateGateway & ContentSubmissionGateway & ContentPublicationGateway & Partial<ContentBrowseGateway>;
  canPublish?: boolean;
  autosaveDebounceMs?: number;
};

export function ContentWorkspace({
  accessToken,
  gateway,
  canPublish = false,
  autosaveDebounceMs
}: ContentWorkspaceProps) {
  const [type, setType] = useState<ContentType>('article');
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreatedDraft | null>(null);
  const [slug, setSlug] = useState('');
  const [body, setBody] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [autosaveStatus, setAutosaveStatus] = useState<AutosaveStatus | null>(null);
  const [dirty, setDirty] = useState(false);
  const [lifecycle, setLifecycle] = useState<'draft' | 'in_review' | 'published'>('draft');
  const [submitting, setSubmitting] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [contentItems, setContentItems] = useState<ContentSummary[]>([]);
  const [search, setSearch] = useState('');
  const revision = useRef(1);
  const latestEdit = useRef<{
    title: string;
    slug: string;
    body: string;
    seoTitle: string;
    seoDescription: string;
  } | null>(null);
  const snapshots = useMemo(() => new Subject<AutosaveFormSnapshot>(), []);
  const updateGateway = useMemo<ContentUpdateGateway>(
    () => ({
      updateContent: (snapshot) =>
        gateway
          .updateDraft(accessToken, { ...snapshot, revision: revision.current })
          .pipe(tap((result) => {
            revision.current = result.revision;
            const latest = latestEdit.current;
            if (
              latest !== null &&
              latest.title === snapshot.title &&
              latest.slug === snapshot.slug &&
              latest.body === snapshot.body &&
              latest.seoTitle === snapshot.seoTitle &&
              latest.seoDescription === snapshot.seoDescription
            ) {
              setDirty(false);
            }
          }))
    }),
    [accessToken, gateway]
  );

  useEffect(() => {
    const subscription = createAutosaveStream(
      snapshots,
      updateGateway,
      autosaveDebounceMs === undefined ? {} : { debounceMs: autosaveDebounceMs }
    ).subscribe(setAutosaveStatus);
    return () => subscription.unsubscribe();
  }, [autosaveDebounceMs, snapshots, updateGateway]);

  useEffect(() => () => snapshots.complete(), [snapshots]);

  const loadContent = useCallback((term: string) => {
    if (gateway.listContent === undefined) return;
    void gateway.listContent(accessToken, { search: term }).then((result) => setContentItems(result.items));
  }, [accessToken, gateway]);

  useEffect(() => loadContent(''), [loadContent]);

  const openContent = (item: ContentSummary): void => {
    if (gateway.getContent === undefined || item.status !== 'draft') return;
    setError(null);
    void gateway.getContent(accessToken, item.id).then((details) => {
      revision.current = details.revision;
      setCreated({
        id: details.id, type: details.type, title: details.title, slug: details.slug,
        status: 'draft', authorId: details.authorId, revision: details.revision
      });
      setTitle(details.title);
      setSlug(details.slug);
      setBody(details.body);
      setSeoTitle(details.seoTitle);
      setSeoDescription(details.seoDescription);
      setLifecycle('draft');
      setDirty(false);
    }).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Unable to load content'));
  };

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const normalizedTitle = title.trim();
    if (normalizedTitle.length === 0) {
      return;
    }

    setBusy(true);
    setError(null);
    void gateway
      .createDraft(accessToken, { type, title: normalizedTitle })
      .then((draft) => {
        revision.current = draft.revision;
        setCreated(draft);
        setTitle(draft.title);
        setSlug(draft.slug);
        setBody('');
        setSeoTitle(draft.title);
        setSeoDescription('');
        setAutosaveStatus(null);
        setDirty(false);
        setLifecycle('draft');
      })
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : 'Unable to create content');
      })
      .finally(() => setBusy(false));
  };

  const emitEdit = (
    contentId: string,
    next: {
      title: string;
      slug: string;
      body: string;
      seoTitle: string;
      seoDescription: string;
    }
  ): void => {
    latestEdit.current = next;
    setDirty(true);
    snapshots.next({
      contentId,
      revision: revision.current,
      title: next.title,
      slug: next.slug,
      body: next.body,
      seoTitle: next.seoTitle,
      seoDescription: next.seoDescription,
      isDirty: true,
      isValid:
        next.title.trim().length > 0 &&
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(next.slug) &&
        next.seoTitle.length <= 70 &&
        next.seoDescription.length <= 160
    });
  };

  const submitForReview = (draft: CreatedDraft): void => {
    setSubmitting(true);
    setError(null);
    void gateway
      .submitContent(accessToken, draft.id, revision.current)
      .then((result) => {
        revision.current = result.revision;
        setLifecycle(result.status);
      })
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : 'Unable to submit content');
      })
      .finally(() => setSubmitting(false));
  };

  const publish = (draft: CreatedDraft): void => {
    setPublishing(true);
    setError(null);
    void gateway
      .publishContent(accessToken, draft.id)
      .then((result) => {
        revision.current = result.revision;
        setLifecycle(result.status);
      })
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : 'Unable to publish content');
      })
      .finally(() => setPublishing(false));
  };

  const editable = lifecycle === 'draft';
  const editorValid = title.trim().length > 0 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(slug);
  const submissionBlocked =
    !editable || dirty || !editorValid || submitting || autosaveStatus?.kind === 'saving';

  return (
    <section className="content-workspace" aria-labelledby="content-workspace-title">
      <div className="content-workspace__intro">
        <p className="content-workspace__eyebrow">Editorial workspace</p>
        <h2 id="content-workspace-title">Create content</h2>
        <p>Start an article or page. It remains private until review and publication.</p>
      </div>

      {gateway.listContent !== undefined ? <section className="content-workspace__list" aria-labelledby="content-list-title">
        <h3 id="content-list-title">Existing content</h3>
        <form onSubmit={(event) => { event.preventDefault(); loadContent(search); }}>
          <label><span>Search by title</span><input value={search} onChange={(event) => setSearch(event.target.value)} /></label>
          <button type="submit">Search</button>
        </form>
        {contentItems.length === 0 ? <p>No content found</p> : <table><thead><tr><th>Title</th><th>Status</th><th>Updated</th><th>Action</th></tr></thead><tbody>
          {contentItems.map((item) => <tr key={item.id}><td>{item.title}</td><td>{item.status.replace('_', ' ')}</td><td>{new Date(item.updatedAt).toLocaleDateString()}</td><td><button type="button" disabled={item.status !== 'draft'} onClick={() => openContent(item)}>Edit {item.title}</button></td></tr>)}
        </tbody></table>}
      </section> : null}

      {created === null ? <form className="content-workspace__form" onSubmit={submit}>
        <label>
          <span>Content type</span>
          <select value={type} onChange={(event) => setType(event.target.value as ContentType)}>
            <option value="article">Article</option>
            <option value="page">Page</option>
          </select>
        </label>
        <label>
          <span>Title</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={300}
            required
          />
        </label>
        <button type="submit" disabled={busy}>
          {busy ? 'Creating…' : 'Create draft'}
        </button>
      </form> : null}

      {error ? <p role="alert" className="content-workspace__error">{error}</p> : null}
      {created ? (
        <article className="content-workspace__result" aria-live="polite">
          <p className="content-workspace__status">
            {lifecycle === 'published'
              ? 'Published'
              : lifecycle === 'in_review'
                ? 'In review'
                : 'Draft saved'}
          </p>
          <h3>{created.title}</h3>
          <p><span>Slug</span> {created.slug}</p>
          <form className="content-workspace__editor" onSubmit={(event) => event.preventDefault()}>
            <label>
              <span>Title</span>
              <input
                value={title}
                maxLength={300}
                disabled={!editable}
                onChange={(event) => {
                  const value = event.target.value;
                  setTitle(value);
                  emitEdit(created.id, { title: value, slug, body, seoTitle, seoDescription });
                }}
              />
            </label>
            <label>
              <span>Slug</span>
              <input
                value={slug}
                disabled={!editable}
                onChange={(event) => {
                  const value = event.target.value;
                  setSlug(value);
                  emitEdit(created.id, { title, slug: value, body, seoTitle, seoDescription });
                }}
              />
            </label>
            <label>
              <span>Body</span>
              <textarea
                value={body}
                rows={12}
                disabled={!editable}
                onChange={(event) => {
                  const value = event.target.value;
                  setBody(value);
                  emitEdit(created.id, { title, slug, body: value, seoTitle, seoDescription });
                }}
              />
            </label>
            <label>
              <span>SEO title</span>
              <input
                value={seoTitle}
                maxLength={70}
                disabled={!editable}
                onChange={(event) => {
                  const value = event.target.value;
                  setSeoTitle(value);
                  emitEdit(created.id, { title, slug, body, seoTitle: value, seoDescription });
                }}
              />
            </label>
            <label>
              <span>SEO description</span>
              <textarea
                value={seoDescription}
                maxLength={160}
                rows={3}
                disabled={!editable}
                onChange={(event) => {
                  const value = event.target.value;
                  setSeoDescription(value);
                  emitEdit(created.id, { title, slug, body, seoTitle, seoDescription: value });
                }}
              />
            </label>
          </form>
          {autosaveStatus ? <AutosaveIndicator status={autosaveStatus} /> : null}
          {lifecycle === 'draft' ? (
            <button
              className="content-workspace__submit"
              type="button"
              disabled={submissionBlocked}
              onClick={() => submitForReview(created)}
            >
              {submitting ? 'Submitting…' : 'Submit for review'}
            </button>
          ) : null}
          {lifecycle === 'in_review' && canPublish ? (
            <button
              className="content-workspace__submit"
              type="button"
              disabled={publishing}
              onClick={() => publish(created)}
            >
              {publishing ? 'Publishing…' : 'Publish'}
            </button>
          ) : null}
          {lifecycle === 'in_review' && !canPublish ? <p>Awaiting editor review</p> : null}
        </article>
      ) : null}
    </section>
  );
}
