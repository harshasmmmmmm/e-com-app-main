import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule, RouterOutlet } from '@angular/router';
import { Subscription } from 'rxjs';
import { ChatBotComponent } from './chat/chat.component';
import { ToastComponent } from './toast/toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule, ChatBotComponent, ToastComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit, OnDestroy {

  title = 'e-com-app';
  showNavbar = false;
  currentPath = '/';
  private routeSub?: Subscription;

  constructor(private router: Router) {}

  ngOnInit(): void {

    this.updateNavbarVisibility();

    this.routeSub = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.updateNavbarVisibility();
      }
    });

  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  private updateNavbarVisibility(): void {

    this.currentPath = (this.router.url || '/').split('?')[0];

    // App-level navbar hidden for auth pages and current routes.
    // Auth screens (login/signup) use their own full-width responsive layouts.
    this.showNavbar = false;

  }

}
