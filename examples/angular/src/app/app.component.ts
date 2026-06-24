import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="app">
      <nav class="nav">
        <a href="/home">Home</a>
        <a href="/about">About</a>
        <a href="/contact">Contact</a>
      </nav>

      <main>
        <h1>Welcome to Angular A11y Example</h1>

        <section>
          <h3>Form with Missing Labels</h3>
          <form (submit)="onSubmit()">
            <input type="text" [(ngModel)]="username" name="username" placeholder="Username">
            <input type="email" [(ngModel)]="email" name="email" placeholder="Email">
            <label for="password">Password</label>
            <input type="password" id="password" [(ngModel)]="password" name="password">
            <button type="submit">Login</button>
          </form>
        </section>

        <section>
          <h5>Images Without Alt Text</h5>
          <img src="assets/logo.png">
          <img src="assets/banner.jpg" alt="">
        </section>

        <section>
          <h2>Interactive Elements Without Keyboard Support</h2>
          <div (click)="handleClick()">Click me</div>
          <span (click)="handleAction()">Action</span>
        </section>

        <section>
          <h2>Color Contrast Issues</h2>
          <p style="color: #aaa; background: white;">Light gray text on white</p>
          <p style="color: #ddd; background: #fff;">Very light text</p>
        </section>

        <footer>
          <p>Copyright 2026</p>
        </footer>
      </main>
    </div>
  `,
})
export class AppComponent {
  username = '';
  email = '';
  password = '';

  onSubmit(): void {
    // Form submission logic
  }

  handleClick(): void {
    // Click handler
  }

  handleAction(): void {
    // Action handler
  }
}
