// Packages the tested frontend only; no environment files or server secrets.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../apps/web/dist');
function collect(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? collect(full) : [{
      file: 'apps/web/' + path.relative(root, full).split(path.sep).join('/'),
      data: fs.readFileSync(full).toString('base64'), encoding: 'base64',
    }];
  });
}
const files = collect(root);
const upstream = process.env.FEDHA_API_ORIGIN;
const rewrites = [];
rewrites.push({ source: '/o/:token', destination: '/widget.html' });
if (upstream) {
  const api = new URL(upstream);
  if (api.protocol !== 'https:' || upstream !== api.origin) {
    throw new Error('FEDHA_API_ORIGIN deve ser uma origem HTTPS.');
  }
  for (const prefix of ['v1', 'media']) {
    rewrites.push({ source: '/' + prefix + '/:path*', destination: api.origin + '/' + prefix + '/:path*' });
  }
}
rewrites.push({ source: '/((?!assets/|brand/|symbol\\.png).*)', destination: '/index.html' });
files.push({ file: 'apps/web/vercel.json', data: JSON.stringify({
  framework: null, buildCommand: '', installCommand: '', outputDirectory: '.',
  rewrites,
}), encoding: 'utf-8' });
process.stdout.write(JSON.stringify(files));
