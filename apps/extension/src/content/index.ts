import { extractPageContext } from './dom-extractor';

function sendContext() {
  const context = extractPageContext();
  chrome.runtime.sendMessage({ type: 'PAGE_CONTEXT', payload: context });
}

// Initial extraction
setTimeout(sendContext, 2000);

// For SPA navigation
let lastUrl = location.href; 
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    setTimeout(sendContext, 2000);
  }
}).observe(document, {subtree: true, childList: true});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'REQUEST_CONTEXT') {
    sendContext();
  }
});
