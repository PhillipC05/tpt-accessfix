document.addEventListener('DOMContentLoaded', () => {
  const scanBtn = document.getElementById('scanBtn') as HTMLButtonElement;
  const summaryDiv = document.getElementById('summary') as HTMLDivElement;
  const violationsDiv = document.getElementById('violations') as HTMLDivElement;
  const totalViolations = document.getElementById('totalViolations') as HTMLSpanElement;
  const criticalCount = document.getElementById('criticalCount') as HTMLSpanElement;
  const seriousCount = document.getElementById('seriousCount') as HTMLSpanElement;

  scanBtn.addEventListener('click', async () => {
    scanBtn.disabled = true;
    scanBtn.textContent = 'Scanning...';
    violationsDiv.innerHTML = '';

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) {
        violationsDiv.innerHTML = '<div class="empty">No active tab found</div>';
        return;
      }

      // Try to get results from content script first
      try {
        const response = await chrome.tabs.sendMessage(tab.id, { type: 'SCAN_PAGE' });
        if (response?.violations) {
          displayResults(response.violations);
          return;
        }
      } catch {
        // Content script not loaded, use background script
      }

      // Fallback to background script
      chrome.runtime.sendMessage({ type: 'RUN_AUDIT', tabId: tab.id }, (response) => {
        if (response?.success) {
          displayResults(response.violations);
        } else {
          violationsDiv.innerHTML = `<div class="empty">Error: ${response?.error || 'Unknown error'}</div>`;
        }
      });
    } catch (error) {
      violationsDiv.innerHTML = `<div class="empty">Error: ${error}</div>`;
    } finally {
      scanBtn.disabled = false;
      scanBtn.textContent = 'Scan Page';
    }
  });

  function displayResults(violations: any[]) {
    // Update summary
    summaryDiv.style.display = 'block';
    totalViolations.textContent = String(violations.length);
    criticalCount.textContent = String(violations.filter(v => v.severity === 'critical').length);
    seriousCount.textContent = String(violations.filter(v => v.severity === 'serious').length);

    // Display violations
    if (violations.length === 0) {
      violationsDiv.innerHTML = '<div class="empty">No violations found! This page looks accessible.</div>';
      return;
    }

    violationsDiv.innerHTML = violations.map(v => `
      <div class="violation ${v.severity}">
        <div class="violation-header">
          <span class="violation-rule">${v.ruleId}</span>
          <span class="violation-severity ${v.severity}">${v.severity}</span>
        </div>
        <div class="violation-desc">${v.description}</div>
      </div>
    `).join('');
  }
});
