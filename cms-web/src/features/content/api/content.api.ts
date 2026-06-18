import type { Observable } from 'rxjs';

import type { AutosaveFormSnapshot, AutosaveSaveResult } from '../types/content.types.js';

export interface ContentUpdateGateway {
  updateContent(snapshot: AutosaveFormSnapshot): Observable<AutosaveSaveResult>;
}
