import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { ThemeService } from '../../services/theme.service';

export type NamePromptData = { title: string, label: string };

@Component({
  selector: 'app-name-prompt-dialog',
  templateUrl: './name-prompt-dialog.component.html'
})
export class NamePromptDialogComponent {
  public value = '';
  public isDarkTheme: Observable<boolean>;

  constructor(private dialogRef: MatDialogRef<NamePromptDialogComponent>, theme: ThemeService,
              @Inject(MAT_DIALOG_DATA) public data: NamePromptData) {
    this.isDarkTheme = theme.getThemeSubscription();
  }

  /** Open the dialog; emits the trimmed value only when the user confirms a non-empty one. */
  static ask(dialog: MatDialog, data: NamePromptData): Observable<string> {
    return dialog.open(NamePromptDialogComponent, { data, panelClass: 'generic-dialog', minWidth: '320px' })
      .afterClosed()
      .pipe(map(value => typeof value === 'string' ? value.trim() : ''), filter(value => !!value));
  }

  confirm(): void {
    if(this.value.trim()) { this.dialogRef.close(this.value); }
  }
}
