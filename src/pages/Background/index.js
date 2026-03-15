console.log('This is the background page.');
console.log('Put the background scripts here.');

chrome.runtime.onInstalled.addListener(function () {
  // 注册右键菜单（仅在选中文本时显示）
  chrome.contextMenus.create({
    id: 'readtools-parent',
    title: 'ReadTools',
    contexts: ['selection'],
  });
  chrome.contextMenus.create({
    id: 'readtools-save-text',
    parentId: 'readtools-parent',
    title: '保存文本',
    contexts: ['selection'],
  });

  // 打开设置页面
  chrome.tabs.create({
    url: 'popup.html',
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'readtools-save-text' && info.selectionText) {
    const newItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      text: info.selectionText.trim(),
      title: tab?.title || '',
      url: tab?.url || '',
      timestamp: Date.now(),
    };
    chrome.storage.local.get(['savedItems'], (result) => {
      const items = result.savedItems || [];
      chrome.storage.local.set({ savedItems: [...items, newItem] });
    });
  }
});
