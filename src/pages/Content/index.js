// 移除默认导入，直接编写我们的逻辑
let menuElement = null;
let selectedText = '';

// 创建悬浮菜单
function createMenu(x, y) {
  // 如果已存在菜单，先移除
  removeMenu();

  menuElement = document.createElement('div');
  menuElement.className = 'readtools-floating-menu';
  menuElement.style.left = `${x}px`;
  // 在选中文本上方显示，预留出菜单的高度
  menuElement.style.top = `${y - 40}px`;

  // 创建复制按钮
  const copyBtn = document.createElement('button');
  copyBtn.className = 'readtools-menu-btn';
  copyBtn.innerText = '复制';
  copyBtn.onclick = handleCopy;

  // 创建保存按钮
  const saveBtn = document.createElement('button');
  saveBtn.className = 'readtools-menu-btn readtools-menu-btn-primary';
  saveBtn.innerText = '保存';
  saveBtn.onclick = handleSave;

  menuElement.appendChild(copyBtn);
  menuElement.appendChild(saveBtn);

  document.body.appendChild(menuElement);
}

// 移除悬浮菜单
function removeMenu() {
  if (menuElement && menuElement.parentNode) {
    menuElement.parentNode.removeChild(menuElement);
    menuElement = null;
  }
}

// 复制功能
function handleCopy(e) {
  e.stopPropagation();
  if (selectedText) {
    navigator.clipboard.writeText(selectedText).then(() => {
      showToast('复制成功！');
      removeMenu();
    });
  }
}

// 保存功能
function handleSave(e) {
  e.stopPropagation();
  if (selectedText) {
    const newItem = {
      id: Date.now().toString(),
      text: selectedText,
      url: window.location.href,
      title: document.title,
      timestamp: Date.now()
    };

    chrome.storage.local.get(['savedItems'], (result) => {
      const items = result.savedItems || [];
      items.unshift(newItem); // 添加到最前面
      chrome.storage.local.set({ savedItems: items }, () => {
        showToast('保存成功！');
        removeMenu();
      });
    });
  }
}

// 简易提示框
function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'readtools-toast';
  toast.innerText = message;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    if (toast.parentNode) {
      toast.parentNode.removeChild(toast);
    }
  }, 2000);
}

// 监听鼠标抬起事件（划词结束）
document.addEventListener('mouseup', (e) => {
  // 防止点击菜单内部时触发
  if (menuElement && menuElement.contains(e.target)) {
    return;
  }

  // 延迟一小段时间以确保选区获取准确
  setTimeout(() => {
    const selection = window.getSelection();
    const text = selection.toString().trim();

    if (text.length > 0) {
      selectedText = text;
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      
      // 考虑页面滚动偏移
      const x = rect.left + window.scrollX + (rect.width / 2) - 60; // 居中偏移
      const y = rect.top + window.scrollY;

      createMenu(x, y);
    } else {
      removeMenu();
    }
  }, 10);
});

// 监听鼠标按下事件，点击其他区域隐藏菜单
document.addEventListener('mousedown', (e) => {
  if (menuElement && !menuElement.contains(e.target)) {
    removeMenu();
  }
});
