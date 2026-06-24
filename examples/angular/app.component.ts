import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div>
      <h1>TPT AccessFix Angular Example</h1>

      <!-- ❌ Issue: Image without alt text -->
      <img src="/logo.png" />

      <!-- ✅ Fixed: Image with alt text -->
      <img src="/hero.jpg" alt="Hero banner showing product features" />

      <!-- ❌ Issue: Click handler without keyboard support -->
      <div (click)="handleClick()">Click me</div>

      <!-- ✅ Fixed: Button with keyboard support -->
      <button (click)="handleClick()">Accessible Button</button>

      <!-- ❌ Issue: Form input without label -->
      <input type="text" name="email" />

      <!-- ✅ Fixed: Form input with label -->
      <label for="password">Password</label>
      <input type="password" id="password" name="password" />

      <!-- ❌ Issue: Missing heading hierarchy -->
      <h1>Page Title</h1>
      <h3>Skipped h2</h3>

      <!-- ✅ Fixed: Proper heading hierarchy -->
      <h1>Page Title</h1>
      <h2>Section</h2>
      <h3>Subsection</h3>

      <!-- ❌ Issue: Div used as button without role -->
      <div (click)="handleAction()">Action</div>

      <!-- ✅ Fixed: Proper button with role -->
      <button (click)="handleAction()">Accessible Action</button>
    </div>
  `
})
export class AppComponent {
  handleClick() {
    console.log('Button clicked');
  }

  handleAction() {
    console.log('Action triggered');
  }
}
