<script>
  let count = 0;

  function handleClick() {
    count += 1;
  }
</script>

<main>
  <h1>TPT AccessFix Svelte Example</h1>

  <!-- ❌ Issue: Image without alt text -->
  <img src="/logo.png" />

  <!-- ✅ Fixed: Image with alt text -->
  <img src="/hero.jpg" alt="Hero banner showing product features" />

  <!-- ❌ Issue: Click handler without keyboard support -->
  <div on:click={handleClick}>Click me</div>

  <!-- ✅ Fixed: Button with keyboard support -->
  <button on:click={handleClick}>Accessible Button</button>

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

  <p>Count: {count}</p>
</main>
