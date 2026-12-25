import { defineConfig, type Plugin } from 'vite'
/** Puts the script, styles and fonts inside index.html, so the game is one file that opens with a double click. */
const oneFile = (): Plugin => ({
  name: 'one-file', enforce: 'post',
  generateBundle(_, b) {
    const html = Object.values(b).find(f => f.fileName === 'index.html') as { source: string }
    for (const [k, f] of Object.entries(b)) {
      if (k.endsWith('.js') && f.type === 'chunk') { html.source = html.source.replace(/<script[^>]*src="[^"]*"[^>]*><\/script>/, '').replace('</body>', () => `<script>${f.code.replaceAll('</script', '<\\/script')}</script></body>`); delete b[k] }
      if (k.endsWith('.css') && f.type === 'asset') { html.source = html.source.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${f.source}</style>`); delete b[k] }
    }
  },
})
export default defineConfig({ base: './', build: { target: 'es2022', assetsInlineLimit: 1e8, cssCodeSplit: false, modulePreload: false, rollupOptions: { output: { format: 'iife' } } }, plugins: [oneFile()] })
