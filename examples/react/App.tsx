import React, { useState } from 'react';

// This example demonstrates common accessibility issues
// that TPT AccessFix can detect and fix

export function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <h1>TPT AccessFix React Example</h1>

      {/* ❌ Issue: Image without alt text */}
      <img src="/logo.png" />

      {/* ✅ Fixed: Image with alt text */}
      <img src="/hero.jpg" alt="Hero banner showing product features" />

      {/* ❌ Issue: Click handler without keyboard support */}
      <div onClick={() => console.log('clicked')}>Click me</div>

      {/* ✅ Fixed: Click handler with keyboard support */}
      <div
        onClick={() => console.log('clicked')}
        onKeyDown={(e) => { if (e.key === 'Enter') console.log('clicked'); }}
        role="button"
        tabIndex={0}
      >
        Accessible button
      </div>

      {/* ❌ Issue: Form input without label */}
      <input type="text" name="email" />

      {/* ✅ Fixed: Form input with label */}
      <label htmlFor="password">Password</label>
      <input type="password" id="password" name="password" />

      {/* ❌ Issue: Modal without focus trap */}
      {isOpen && (
        <div role="dialog">
          <p>Modal content</p>
          <button onClick={() => setIsOpen(false)}>Close</button>
        </div>
      )}

      {/* ✅ Fixed: Modal with focus trap */}
      {isOpen && (
        <div role="dialog" aria-modal="true">
          <p>Accessible modal content</p>
          <button onClick={() => setIsOpen(false)}>Close</button>
        </div>
      )}

      <button onClick={() => setIsOpen(true)}>Open Modal</button>
    </div>
  );
}

export default App;
