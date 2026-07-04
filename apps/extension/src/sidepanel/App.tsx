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
