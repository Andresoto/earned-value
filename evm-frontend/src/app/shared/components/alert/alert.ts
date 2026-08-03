import { Component, inject } from '@angular/core';

import { AlertService } from '../../services/alert.service';

@Component({
  selector: 'app-alert',
  standalone: true,
  templateUrl: './alert.html',
  styleUrl: './alert.scss'
})
export class Alert {
  protected readonly alertService = inject(AlertService);
}
