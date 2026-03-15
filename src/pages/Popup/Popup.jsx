import React, { useState, useEffect } from 'react';
import './Popup.css';

const Popup = () => {
  const [items, setItems] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [selectedIds, setSelectedIds] = useState(new Set());

  // 初始化加载数据
  useEffect(() => {
    chrome.storage.local.get(['savedItems'], (result) => {
      setItems(result.savedItems || []);
    });
  }, []);

  // 删除卡片
  const handleDelete = (id) => {
    const newItems = items.filter(item => item.id !== id);
    chrome.storage.local.set({ savedItems: newItems }, () => {
      setItems(newItems);
    });
  };

  // 开始编辑
  const startEdit = (item) => {
    setEditingId(item.id);
    setEditingText(item.text);
  };

  // 取消编辑
  const cancelEdit = () => {
    setEditingId(null);
    setEditingText('');
  };

  // 保存编辑
  const saveEdit = (id) => {
    const newItems = items.map(item => {
      if (item.id === id) {
        return { ...item, text: editingText };
      }
      return item;
    });

    chrome.storage.local.set({ savedItems: newItems }, () => {
      setItems(newItems);
      setEditingId(null);
      setEditingText('');
    });
  };

  // 格式化时间
  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  // 切换单项选中
  const toggleSelect = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // 全选 / 取消全选
  const toggleSelectAll = () => {
    if (selectedIds.size === items.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(items.map(i => i.id)));
    }
  };

  // 生成 Markdown 内容
  const generateMarkdown = (exportItems) => {
    const header = `# 我的收藏\n\n导出时间: ${formatDate(Date.now())}\n\n---\n\n`;
    const blocks = exportItems.map(item => {
      const text = item.text.replace(/\n/g, '\n> ');
      const meta = `— [${item.title || '无标题'}](${item.url}) · ${formatDate(item.timestamp)}`;
      return `> ${text}\n> ${meta}\n`;
    });
    return header + blocks.join('\n');
  };

  // 下载 Markdown 文件
  const downloadMarkdown = (content, filename) => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || `readtools-export-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 导出选中
  const handleExportSelected = () => {
    const toExport = items.filter(i => selectedIds.has(i.id));
    if (toExport.length === 0) return;
    const content = generateMarkdown(toExport);
    downloadMarkdown(content, `readtools-export-${toExport.length}条-${Date.now()}.md`);
  };

  // 导出全部
  const handleExportAll = () => {
    if (items.length === 0) return;
    const content = generateMarkdown(items);
    downloadMarkdown(content, `readtools-export-全部${items.length}条-${Date.now()}.md`);
  };

  return (
    <div className="popup-container">
      <header className="popup-header">
        <h1>我的收藏</h1>
        {items.length > 0 && (
          <div className="header-actions">
            <label className="select-all-label">
              <input
                type="checkbox"
                checked={selectedIds.size === items.length && items.length > 0}
                onChange={toggleSelectAll}
              />
              <span>全选</span>
            </label>
            <button
              className="btn btn-secondary btn-small"
              onClick={handleExportSelected}
              disabled={selectedIds.size === 0}
              title="导出选中的收藏"
            >
              导出选中
            </button>
            <button
              className="btn btn-primary btn-small"
              onClick={handleExportAll}
              title="导出全部收藏"
            >
              导出全部
            </button>
          </div>
        )}
      </header>
      
      <div className="popup-content font-serif text-charcoal">
        {items.length === 0 ? (
          <div className="empty-state">还没有任何收藏记录哦</div>
        ) : (
          <ul className="item-list">
            {items.map(item => (
              <li key={item.id} className="item-card bg-sand">
                {editingId === item.id ? (
                  <div className="edit-container">
                    <textarea 
                      className="edit-textarea"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                    />
                    <div className="action-buttons">
                      <button className="btn btn-primary" onClick={() => saveEdit(item.id)}>保存</button>
                      <button className="btn btn-secondary" onClick={cancelEdit}>取消</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <label className="item-checkbox">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(item.id)}
                        onChange={() => toggleSelect(item.id)}
                      />
                    </label>
                    <div className="item-text">{item.text}</div>
                    <div className="item-meta">
                      <a href={item.url} target="_blank" rel="noreferrer" className="item-source" title={item.title}>
                        {item.title || item.url}
                      </a>
                      <span className="item-time">{formatDate(item.timestamp)}</span>
                    </div>
                    <div className="action-buttons-hover">
                      <button className="btn btn-secondary btn-small" onClick={() => startEdit(item)}>编辑</button>
                      <button className="btn btn-danger btn-small" onClick={() => handleDelete(item.id)}>删除</button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Popup;
