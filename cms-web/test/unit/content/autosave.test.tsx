import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Observable } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';
import type { RunHelpers } from 'rxjs/testing';

import { AutosaveIndicator } from '../../../src/features/content/components/AutosaveIndicator.js';
import {
  createAutosaveStream,
  type AutosaveFormSnapshot,
  type AutosaveSaveResult,
  type AutosaveStatus,
  type ContentUpdateGateway
} from '../../../src/features/content/streams/autosave.stream.js';

const savedAt = new Date('2026-05-11T10:00:00.000Z');

function snapshot(overrides: Partial<AutosaveFormSnapshot> = {}): AutosaveFormSnapshot {
  return {
    contentId: 'content-1',
    title: 'A draft article',
    slug: 'a-draft-article',
    body: '<p>Draft body</p>',
    seoTitle: 'A draft article',
    seoDescription: 'A draft article description.',
    isDirty: true,
    isValid: true,
    revision: 1,
    ...overrides
  };
}

function runWithScheduler(
  test: (helpers: RunHelpers, scheduler: TestScheduler) => void,
): void {
  const scheduler = new TestScheduler((actual, expected) => {
    expect(actual).toEqual(expected);
  });

  scheduler.run((helpers) => test(helpers, scheduler));
}

describe('createAutosaveStream', () => {
  it('debounces dirty valid changes and saves the latest snapshot only', () => {
    runWithScheduler(({ cold, hot, flush }, scheduler) => {
      const latest = snapshot({ revision: 3, title: 'Final title' });
      const updateContent = vi.fn<ContentUpdateGateway['updateContent']>(
        (): Observable<AutosaveSaveResult> => cold<AutosaveSaveResult>('5ms s|', { s: { savedAt, revision: 4 } }),
      );
      const gateway: ContentUpdateGateway = { updateContent };
      const statuses: AutosaveStatus[] = [];

      createAutosaveStream(
        hot<AutosaveFormSnapshot>('a 9ms b 9ms c', {
          a: snapshot({ revision: 1, title: 'First title' }),
          b: snapshot({ revision: 2, title: 'Second title' }),
          c: latest
        }),
        gateway,
        { debounceMs: 30, scheduler },
      ).subscribe((status) => statuses.push(status));

      flush();

      expect(updateContent).toHaveBeenCalledTimes(1);
      expect(updateContent).toHaveBeenCalledWith(latest);
      expect(statuses).toEqual([
        { kind: 'saving', contentId: 'content-1', revision: 3 },
        { kind: 'saved', contentId: 'content-1', revision: 4, savedAt }
      ]);
    });
  });

  it('skips clean and invalid snapshots', () => {
    runWithScheduler(({ cold, hot, flush }, scheduler) => {
      const updateContent = vi.fn<ContentUpdateGateway['updateContent']>(
        (): Observable<AutosaveSaveResult> => cold<AutosaveSaveResult>('5ms s|', { s: { savedAt, revision: 2 } }),
      );
      const gateway: ContentUpdateGateway = { updateContent };
      const statuses: AutosaveStatus[] = [];

      createAutosaveStream(
        hot<AutosaveFormSnapshot>('a 10ms b', {
          a: snapshot({ isDirty: false, revision: 1 }),
          b: snapshot({ isValid: false, revision: 2 })
        }),
        gateway,
        { debounceMs: 30, scheduler },
      ).subscribe((status) => statuses.push(status));

      flush();

      expect(updateContent).not.toHaveBeenCalled();
      expect(statuses).toEqual([]);
    });
  });

  it('emits saving then saved when the gateway succeeds', () => {
    runWithScheduler(({ cold, hot, flush }, scheduler) => {
      const updateContent = vi.fn<ContentUpdateGateway['updateContent']>(
        (): Observable<AutosaveSaveResult> => cold<AutosaveSaveResult>('10ms s|', { s: { savedAt, revision: 2 } }),
      );
      const gateway: ContentUpdateGateway = { updateContent };
      const statuses: AutosaveStatus[] = [];

      createAutosaveStream(hot<AutosaveFormSnapshot>('a', { a: snapshot() }), gateway, { debounceMs: 20, scheduler }).subscribe(
        (status) => statuses.push(status),
      );

      flush();

      expect(statuses).toEqual([
        { kind: 'saving', contentId: 'content-1', revision: 1 },
        { kind: 'saved', contentId: 'content-1', revision: 2, savedAt }
      ]);
    });
  });

  it('emits saving then error when the gateway fails', () => {
    runWithScheduler(({ cold, hot, flush }, scheduler) => {
      const error = new Error('network unavailable');
      const updateContent = vi.fn<ContentUpdateGateway['updateContent']>(
        (): Observable<AutosaveSaveResult> => cold<AutosaveSaveResult>('10ms #', undefined, error),
      );
      const gateway: ContentUpdateGateway = { updateContent };
      const statuses: AutosaveStatus[] = [];

      createAutosaveStream(hot<AutosaveFormSnapshot>('a', { a: snapshot() }), gateway, { debounceMs: 20, scheduler }).subscribe(
        (status) => statuses.push(status),
      );

      flush();

      expect(statuses).toEqual([
        { kind: 'saving', contentId: 'content-1', revision: 1 },
        { kind: 'error', contentId: 'content-1', revision: 1, error }
      ]);
    });
  });

  it('serializes in-flight saves so optimistic revisions advance in order', () => {
    runWithScheduler(({ cold, hot, flush }, scheduler) => {
      const updateContent = vi.fn<ContentUpdateGateway['updateContent']>((form): Observable<AutosaveSaveResult> => {
        if (form.revision === 1) {
          return cold<AutosaveSaveResult>('50ms s|', {
            s: { savedAt: new Date('2026-05-11T10:00:01.000Z'), revision: 2 }
          });
        }

        return cold<AutosaveSaveResult>('5ms s|', { s: { savedAt, revision: 3 } });
      });
      const gateway: ContentUpdateGateway = { updateContent };
      const statuses: AutosaveStatus[] = [];

      createAutosaveStream(
        hot<AutosaveFormSnapshot>('a 20ms b', {
          a: snapshot({ revision: 1, body: '<p>Old body</p>' }),
          b: snapshot({ revision: 2, body: '<p>New body</p>' })
        }),
        gateway,
        { debounceMs: 10, scheduler },
      ).subscribe((status) => statuses.push(status));

      flush();

      expect(updateContent).toHaveBeenCalledTimes(2);
      expect(statuses).toEqual([
        { kind: 'saving', contentId: 'content-1', revision: 1 },
        { kind: 'saved', contentId: 'content-1', revision: 2, savedAt: new Date('2026-05-11T10:00:01.000Z') },
        { kind: 'saving', contentId: 'content-1', revision: 2 },
        { kind: 'saved', contentId: 'content-1', revision: 3, savedAt }
      ]);
    });
  });

  it('does not save the same debounced payload twice', () => {
    runWithScheduler(({ cold, hot, flush }, scheduler) => {
      const duplicate = snapshot({ revision: 4, title: 'Stable title' });
      const updateContent = vi.fn<ContentUpdateGateway['updateContent']>(
        (): Observable<AutosaveSaveResult> => cold<AutosaveSaveResult>('1ms s|', { s: { savedAt, revision: 5 } }),
      );
      const gateway: ContentUpdateGateway = { updateContent };

      createAutosaveStream(
        hot<AutosaveFormSnapshot>('a 40ms b', {
          a: duplicate,
          b: { ...duplicate }
        }),
        gateway,
        { debounceMs: 10, scheduler },
      ).subscribe();

      flush();

      expect(updateContent).toHaveBeenCalledTimes(1);
    });
  });

  it('saves separate content items when the content id changes', () => {
    runWithScheduler(({ cold, hot, flush }, scheduler) => {
      const updateContent = vi.fn<ContentUpdateGateway['updateContent']>(
        (): Observable<AutosaveSaveResult> => cold<AutosaveSaveResult>('1ms s|', { s: { savedAt, revision: 2 } }),
      );
      const gateway: ContentUpdateGateway = { updateContent };

      createAutosaveStream(
        hot<AutosaveFormSnapshot>('a 40ms b', {
          a: snapshot({ contentId: 'content-1', revision: 1 }),
          b: snapshot({ contentId: 'content-2', revision: 1 })
        }),
        gateway,
        { debounceMs: 10, scheduler },
      ).subscribe();

      flush();

      expect(updateContent).toHaveBeenCalledTimes(2);
    });
  });

  it('can be created with default debounce options without component-owned timers', () => {
    runWithScheduler(({ hot, flush }) => {
      const updateContent = vi.fn<ContentUpdateGateway['updateContent']>();
      const gateway: ContentUpdateGateway = { updateContent };

      createAutosaveStream(hot<AutosaveFormSnapshot>('-'), gateway).subscribe();

      flush();

      expect(updateContent).not.toHaveBeenCalled();
    });
  });
});

describe('AutosaveIndicator', () => {
  it('renders accessible saving, saved, and error states from props', () => {
    const { rerender } = render(<AutosaveIndicator status={{ kind: 'saving' }} />);

    expect(screen.getByRole('status', { name: 'Autosave status' })).toHaveTextContent('Saving...');

    rerender(<AutosaveIndicator status={{ kind: 'saved', savedAt }} />);

    expect(screen.getByRole('status', { name: 'Autosave status' })).toHaveTextContent('Saved');

    rerender(<AutosaveIndicator status={{ kind: 'error', error: new Error('offline') }} />);

    expect(screen.getByRole('alert')).toHaveTextContent("Couldn't save. Retrying...");
  });
});
