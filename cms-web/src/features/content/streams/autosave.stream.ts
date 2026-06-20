import { asyncScheduler, of } from 'rxjs';
import type { Observable, SchedulerLike } from 'rxjs';
import { catchError, concatMap, debounceTime, distinctUntilChanged, filter, map, startWith } from 'rxjs/operators';

import type { ContentUpdateGateway } from '../api/content.api.js';
import type { AutosaveFormSnapshot, AutosaveSaveResult, AutosaveStatus } from '../types/content.types.js';

export interface AutosaveOptions {
  debounceMs?: number;
  scheduler?: SchedulerLike;
}

const defaultAutosaveDebounceMs = 30_000;

export function createAutosaveStream(
  snapshots$: Observable<AutosaveFormSnapshot>,
  gateway: ContentUpdateGateway,
  options: AutosaveOptions = {},
): Observable<AutosaveStatus> {
  const debounceMs = options.debounceMs ?? defaultAutosaveDebounceMs;
  const scheduler = options.scheduler ?? asyncScheduler;

  return snapshots$.pipe(
    filter((snapshot) => snapshot.isDirty && snapshot.isValid),
    debounceTime(debounceMs, scheduler),
    distinctUntilChanged(hasSameAutosavePayload),
    concatMap((snapshot) =>
      gateway.updateContent(snapshot).pipe(
        map(
          (result): AutosaveStatus => ({
            kind: 'saved',
            contentId: snapshot.contentId,
            revision: result.revision,
            savedAt: result.savedAt
          }),
        ),
        catchError((error: unknown) =>
          of<AutosaveStatus>({
            kind: 'error',
            contentId: snapshot.contentId,
            revision: snapshot.revision,
            error
          }),
        ),
        startWith<AutosaveStatus>({
          kind: 'saving',
          contentId: snapshot.contentId,
          revision: snapshot.revision
        }),
      ),
    ),
  );
}

function hasSameAutosavePayload(left: AutosaveFormSnapshot, right: AutosaveFormSnapshot): boolean {
  return (
    left.contentId === right.contentId &&
    left.title === right.title &&
    left.slug === right.slug &&
    left.body === right.body &&
    left.seoTitle === right.seoTitle &&
    left.seoDescription === right.seoDescription &&
    left.revision === right.revision
  );
}

export type { ContentUpdateGateway };
export type { AutosaveFormSnapshot, AutosaveSaveResult, AutosaveStatus };
