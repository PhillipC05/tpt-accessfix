document.addEventListener('DOMContentLoaded', () => {
  const levelSelect = document.getElementById('level') as HTMLSelectElement;
  const frameworkSelect = document.getElementById('framework') as HTMLSelectElement;
  const showInlineCheckbox = document.getElementById('showInline') as HTMLInputElement;
  const autoScanCheckbox = document.getElementById('autoScan') as HTMLInputElement;
  const saveBtn = document.getElementById('saveBtn') as HTMLButtonElement;
  const statusDiv = document.getElementById('status') as HTMLDivElement;

  // Load saved options
  chrome.storage.sync.get(['level', 'framework', 'showInline', 'autoScan'], (result) => {
    if (result.level) levelSelect.value = result.level;
    if (result.framework) frameworkSelect.value = result.framework;
    if (result.showInline !== undefined) showInlineCheckbox.checked = result.showInline;
    if (result.autoScan !== undefined) autoScanCheckbox.checked = result.autoScan;
  });

  // Save options
  saveBtn.addEventListener('click', () => {
    const options = {
      level: levelSelect.value,
      framework: frameworkSelect.value,
      showInline: showInlineCheckbox.checked,
      autoScan: autoScanCheckbox.checked,
    };

    chrome.storage.sync.set(options, () => {
      statusDiv.classList.add('success');
      setTimeout(() => {
        statusDiv.classList.remove('success');
      }, 2000);
    });
  });
});
