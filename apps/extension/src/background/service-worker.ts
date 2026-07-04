chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(console.error);

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'PAGE_CONTEXT') {
    // Forward to backend
    fetch('http://localhost:3000/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message.payload)
    })
    .then(r => r.json())
    .then(data => {
      chrome.runtime.sendMessage({ type: 'CONTEXT_ANALYZED', payload: data });
    })
    .catch(console.error);
  }
});
