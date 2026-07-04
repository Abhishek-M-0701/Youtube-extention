export function extractPageContext() {
  return {
    url: window.location.href,
    title: document.title,
    textContent: document.body.innerText.substring(0, 10000), // Limit to avoid massive payloads
  };
}
