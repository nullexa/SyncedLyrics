function extractLyrics() {
  const containerEl = document.querySelector('div.blyrics-container');
  if (!containerEl) return null;

  const lineEls = containerEl.querySelectorAll('.blyrics--line');
  return Array.from(lineEls).map((lineEl) => {
    const lineStart = parseFloat(lineEl.dataset.time) || 0;
    const lineNumber = parseInt(lineEl.dataset.lineNumber, 10) || 0;

    // Deduplicate words within the line (--Dirty fix--)
    // Please fix me later :(
    const wordEls = lineEl.querySelectorAll('.blyrics--word');
    const seenWords = new Set();
    const lineWords = Array.from(wordEls).map((wordEl) => {
      const wordText = wordEl.textContent || '';
      const wordKey = wordText.trim();
      if (seenWords.has(wordKey)) return null;
      seenWords.add(wordKey);

      return {
        text: wordText,
        start: parseFloat(wordEl.dataset.time) || 0,
        duration: parseFloat(wordEl.dataset.duration) || 0,
      };
    }).filter((w) => w != null);

    return {
      lineNumber: lineNumber,
      start: lineStart,
      duration: parseFloat(lineEl.dataset.duration) || 0,
      words: lineWords,
    };
  });
}

function getCurrentSongInfo() {
  const singleElement = document.querySelector('.content-info-wrapper.style-scope.ytmusic-player-bar');
  return singleElement?.firstElementChild?.textContent?.trim() || null;
}

browser.runtime.onMessage.addListener((message) => {
  if (!message?.action) return;

  if (message.action === 'getBlyrics') {
    return Promise.resolve({ lyrics: extractLyrics(), url: location.href });
  }

  if (message.action === 'getInfo') {
    return Promise.resolve(getCurrentSongInfo());
  }
});
