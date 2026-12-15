set -eu
mkdir -p dist
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
npx --no-install esbuild main.js --loader:.jpg=dataurl --bundle --minify --outfile="$tmp"
cat shell.html "$tmp" >dist/index.html
echo '</script>' >>dist/index.html
