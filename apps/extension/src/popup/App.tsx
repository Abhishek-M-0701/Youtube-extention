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
