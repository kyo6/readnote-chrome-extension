console.log('This is the background page.');
console.log('Put the background scripts here.');

chrome.runtime.onInstalled.addListener(function () {
  // 打开设置页面
  chrome.tabs.create({
    url: 'popup.html',
  });
});
