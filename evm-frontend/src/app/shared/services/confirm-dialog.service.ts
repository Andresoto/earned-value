import { Injectable, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable, map } from 'rxjs';

import { ConfirmDialog } from '../components/confirm-dialog/confirm-dialog';
import { ConfirmDialogData } from '../components/confirm-dialog/confirm-dialog.data';

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  private readonly dialog = inject(MatDialog);

  confirm(data: ConfirmDialogData): Observable<boolean> {
    return this.dialog
      .open(ConfirmDialog, { data, width: '360px' })
      .afterClosed()
      .pipe(map((confirmed) => !!confirmed));
  }
}
