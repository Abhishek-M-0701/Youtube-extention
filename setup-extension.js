const fs = require('fs');
const path = require('path');

const write = (relPath, content) => {
  const fullPath = path.join(__dirname, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
};

write('apps/extension/package.json', JSON.stringify({
  name: "extension",
  version: "1.0.0",
  scripts: {
    dev: "vite",
    build: "tsc && vite build",
    preview: "vite preview"
  },
  dependencies: {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@copilot/shared": "workspace:*",
    "@copilot/ui": "workspace:*"
  },
  devDependencies: {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@types/chrome": "^0.0.254",
    "@vitejs/plugin-react": "^4.2.1",
    "@crxjs/vite-plugin": "^2.0.0-beta.21",
    "vite": "^5.0.0",
    "typescript": "^5.0.0",
    "tailwindcss": "^3.3.5",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.31"
  }
}, null, 2));

write('apps/extension/tsconfig.json', JSON.stringify({
  compilerOptions: {
    target: "ES2022",
    useDefineForClassFields: true,
    lib: ["DOM", "DOM.Iterable", "ES2022"],
    allowJs: false,
    skipLibCheck: true,
    esModuleInterop: false,
    allowSyntheticDefaultImports: true,
    strict: true,
    forceConsistentCasingInFileNames: true,
    module: "ESNext",
    moduleResolution: "Node",
    resolveJsonModule: true,
    isolatedModules: true,
    noEmit: true,
    jsx: "react-jsx"
  },
  include: ["src"]
}, null, 2));

write('apps/extension/vite.config.ts', `
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { crx } from '@crxjs/vite-plugin';
import manifest from './manifest.json';

export default defineConfig({
  plugins: [
    react(),
    crx({ manifest }),
  ],
});
`);

write('apps/extension/manifest.json', JSON.stringify({
  manifest_version: 3,
  name: "AI Browser Copilot",
  version: "1.0.0",
  description: "Your contextual AI assistant for web browsing.",
  action: {
    default_popup: "src/popup/index.html"
  },
  side_panel: {
    default_path: "src/sidepanel/index.html"
  },
  background: {
    service_worker: "src/background/service-worker.ts",
    type: "module"
  },
  content_scripts: [
    {
      matches: ["<all_urls>"],
      js: ["src/content/index.ts"]
    }
  ],
  permissions: ["sidePanel", "storage", "activeTab", "scripting"]
}, null, 2));

write('apps/extension/postcss.config.js', `
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
`);

write('apps/extension/tailwind.config.js', `
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx,html}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
`);

write('apps/extension/src/popup/index.html', `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Popup</title>
  </head>
  <body class="bg-gray-950 text-white w-80 h-96 m-0">
    <div id="root"></div>
    <script type="module" src="./main.tsx"></script>
  </body>
</html>
`);

write('apps/extension/src/popup/main.tsx', `
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import '../index.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`);

write('apps/extension/src/popup/App.tsx', `
import React from 'react';
import { Card, Button } from '@copilot/ui';

export default function App() {
  const openSidePanel = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab.id) {
      chrome.sidePanel.open({ tabId: tab.id });
    }
  };

  return (
    <div className="p-4 flex flex-col gap-4">
      <h1 className="text-xl font-bold">AI Browser Copilot</h1>
      <Card className="p-4">
        <p className="text-sm mb-4">Open the side panel to chat with the page context.</p>
        <Button onClick={openSidePanel} className="w-full">Open Copilot</Button>
      </Card>
    </div>
  );
}
`);

write('apps/extension/src/sidepanel/index.html', `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Side Panel</title>
  </head>
  <body class="bg-gray-950 text-white m-0 min-h-screen">
    <div id="root"></div>
    <script type="module" src="./main.tsx"></script>
  </body>
</html>
`);

write('apps/extension/src/sidepanel/main.tsx', `
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import '../index.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`);

write('apps/extension/src/sidepanel/App.tsx', `
import React, { useEffect, useState } from 'react';
import { WebsiteMode } from '@copilot/shared';
import { Card, Skeleton, Button, Input } from '@copilot/ui';

export default function App() {
  const [mode, setMode] = useState<WebsiteMode | null>(null);
  const [summary, setSummary] = useState('');
  const [chat, setChat] = useState('');

  useEffect(() => {
    // Listen for context updates from background
    chrome.runtime.onMessage.addListener((msg) => {
      if (msg.type === 'CONTEXT_ANALYZED') {
        setMode(msg.payload.mode);
        setSummary(msg.payload.summary);
      }
    });
    
    // Trigger analysis on load
    chrome.tabs.query({ active: true, currentWindow: true }).then(([tab]) => {
      if (tab?.id) {
        chrome.tabs.sendMessage(tab.id, { type: 'REQUEST_CONTEXT' });
      }
    });
  }, []);

  return (
    <div className="flex flex-col h-screen p-4 gap-4">
      <h2 className="text-lg font-bold">AI Context: {mode || 'Detecting...'}</h2>
      <Card className="p-4 flex-1 overflow-y-auto">
        {!mode ? <Skeleton className="h-32 w-full" /> : <p className="whitespace-pre-wrap">{summary}</p>}
      </Card>
      
      {mode && mode !== WebsiteMode.ECOMMERCE && (
        <div className="flex gap-2">
          <Input placeholder="Ask AI about this page..." value={chat} onChange={e => setChat(e.target.value)} />
          <Button>Send</Button>
        </div>
      )}
    </div>
  );
}
`);

write('apps/extension/src/background/service-worker.ts', `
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
`);

write('apps/extension/src/content/dom-extractor.ts', `
export function extractPageContext() {
  return {
    url: window.location.href,
    title: document.title,
    textContent: document.body.innerText.substring(0, 10000), // Limit to avoid massive payloads
  };
}
`);

write('apps/extension/src/content/index.ts', `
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
`);

write('apps/extension/src/index.css', `
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: #0a0a0a;
    --foreground: #ededed;
  }
}
`);

console.log("Extension package initialized.");
