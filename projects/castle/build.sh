set -eu
mkdir -p public
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
npx --no-install esbuild main.js --bundle --minify --outfile="$tmp"
cat page.html "$tmp" > public/index.html
echo '</script>' >> public/index.html
