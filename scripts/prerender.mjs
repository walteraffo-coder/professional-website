import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { readFile, writeFile } from 'node:fs/promises'

const server = await createServer({
  mode: 'production',
  server: {
    middlewareMode: true,
    hmr: false,
    watch: null,
  },
  appType: 'custom',
})

try {
  const { default: App } =
    await server.ssrLoadModule('/src/App.jsx')

  const rendered = renderToString(createElement(App))

  if (rendered.length < 1000) {
    throw new Error('Insufficient rendered content')
  }

  const path = 'dist/index.html'
  const original = await readFile(path, 'utf8')
  const marker = '<div id="root"></div>'

  if (original.split(marker).length !== 2) {
    throw new Error('Unexpected HTML root structure')
  }

  const html = original.replace(
    marker,
    () => `<div id="root">${rendered}</div>`
  )

  await writeFile(path, html)

  console.log('STATIC HOMEPAGE: GENERATED')
  console.log('Rendered characters:', rendered.length)
} finally {
  await server.close()
}
