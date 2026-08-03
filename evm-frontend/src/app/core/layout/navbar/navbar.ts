import { Component, output } from '@angular/core';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss'
})
export class Navbar {
  readonly toggleSidebar = output<void>();

  onToggleSidebarClick(): void {
    this.toggleSidebar.emit();
  }
}
