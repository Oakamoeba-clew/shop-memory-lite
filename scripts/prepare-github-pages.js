#!/usr/bin/env node
/**
 * GitHub Pages project sites 404 on /contacts and /wrap refreshes.
 * 404.html bounces those paths back to index.html, which restores the route
 * before Expo Router boots.
 */
const fs = require('fs');
const path = require('path');

const dist = path.resolve(process.cwd(), 'dist');
const indexPath = path.join(dist, 'index.html');
const html = fs.readFileSync(indexPath, 'utf8');

const restore = `<script>
(function (l) {
  if (l.search[1] === '/') {
    var decoded = l.search.slice(1).split('&').map(function (s) {
      return s.replace(/~and~/g, '&');
    }).join('?');
    window.history.replaceState(null, null, l.pathname.slice(0, -1) + decoded + l.hash);
  }
})(window.location);
</script>`;

if (!html.includes('window.history.replaceState')) {
  if (!html.includes('<head>')) {
    throw new Error('dist/index.html has no <head> to inject the Pages restore script');
  }
  fs.writeFileSync(indexPath, html.replace('<head>', `<head>${restore}`));
}

fs.writeFileSync(
  path.join(dist, '404.html'),
  `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Shop Memory Lite</title>
    <script>
      (function () {
        var keep = 1;
        var l = window.location;
        l.replace(
          l.protocol + '//' + l.hostname + (l.port ? ':' + l.port : '') +
          l.pathname.split('/').slice(0, 1 + keep).join('/') + '/?/' +
          l.pathname.slice(1).split('/').slice(keep).join('/').replace(/&/g, '~and~') +
          (l.search ? '&' + l.search.slice(1).replace(/&/g, '~and~') : '') +
          l.hash
        );
      })();
    </script>
  </head>
  <body></body>
</html>
`,
);
