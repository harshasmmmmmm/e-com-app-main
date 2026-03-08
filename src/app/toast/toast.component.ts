import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from './toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      <div 
        *ngFor="let toast of toastService.toasts | async" 
        class="toast" 
        [class]="'toast-' + toast.type"
        (click)="toastService.remove(toast)">
        <span class="toast-icon">
          <ng-container [ngSwitch]="toast.type">
            <span *ngSwitchCase="'success'">&#10003;</span>
            <span *ngSwitchCase="'error'">&#10007;</span>
            <span *ngSwitchCase="'warning'">&#9888;</span>
            <span *ngSwitchCase="'info'">&#8505;</span>
          </ng-container>
        </span>
        <span class="toast-message">{{ toast.message }}</span>
      </div>
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .toast {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 14px 20px;
      border-radius: 10px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.2);
      cursor: pointer;
      animation: slideIn 0.3s ease;
      min-width: 250px;
      font-weight: 500;
    }

    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    .toast-success {
      background: linear-gradient(135deg, #4caf50, #66bb6a);
      color: white;
    }

    .toast-error {
      background: linear-gradient(135deg, #f44336, #ef5350);
      color: white;
    }

    .toast-warning {
      background: linear-gradient(135deg, #ff9800, #ffa726);
      color: white;
    }

    .toast-info {
      background: linear-gradient(135deg, #2196f3, #42a5f5);
      color: white;
    }

    .toast-icon {
      font-size: 18px;
      font-weight: bold;
    }

    .toast-message {
      flex: 1;
    }
  `]
})
export class ToastComponent {
  toastService = inject(ToastService);
}

