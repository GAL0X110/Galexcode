// WebView may supply combined length headers for intercepted local responses.
// Ignore invalid size hints only for bundled files. The loader still enforces
// its streaming and decompression size limits.
;(() => {
  const request = self.fetch.bind(self);
  self.fetch = async (...args) => {
    const response = await request(...args);
    const length = response.headers.get('Content-Length');
    if (length === null || /^\d+$/.test(length) || !response.ok ||
        !response.url.startsWith('https://appassets.androidplatform.net/')) return response;
    const headers = new Headers(response.headers);
    headers.delete('Content-Length');
    return new Response(response.body, {headers, status:response.status, statusText:response.statusText});
  };
})();
