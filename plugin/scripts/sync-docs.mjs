// 发布前把仓库根的 README / LICENSE 同步进包目录。
// npm 页面只认包内根目录的 README.md，仓库根那份不会跟着走；
// 而相对链接（CONTRIBUTING.md 之类）在 npm 上是死链，所以顺手改成 GitHub 绝对地址。
// 由 package.json 的 prepublishOnly 调用，不需要手动跑。
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const pluginDir = join(here, '..')
const repoDir = join(pluginDir, '..')
const blob = 'https://github.com/JackyZhou0227/dsh-phone-fleet/blob/main'

const readme = readFileSync(join(repoDir, 'README.md'), 'utf8').replace(
  /\]\((?!https?:)([^)#\s]+\.md)(#[^)]*)?\)/g,
  (_, file, hash = '') => `](${blob}/${file}${hash})`,
)
writeFileSync(join(pluginDir, 'README.md'), readme)
writeFileSync(join(pluginDir, 'LICENSE'), readFileSync(join(repoDir, 'LICENSE'), 'utf8'))

// 带 BOM 的 package.json 会让用户机器上的 JSON.parse 直接失败——2026-11-29 的 0.4.2
// 就是这么发出去的（PowerShell 的 Set-Content -Encoding UTF8 会写 BOM，手工改文件容易中招）。
// 发布前先拦下来，别等用的人报错。
for (const rel of ['package.json', 'cordis.patch.yml', 'locale/en.json', 'locale/zh.json']) {
  const bytes = readFileSync(join(pluginDir, rel))
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    throw new Error(`${rel} 带 UTF-8 BOM，Node 解析会失败；另存为无 BOM 的 UTF-8 再发布`)
  }
}

console.log('sync-docs: README.md / LICENSE 已从仓库根同步')