set -eu
mkdir -p dist
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
npx --no-install esbuild app.js --loader:.mp3=dataurl --loader:.jpg=dataurl --bundle --minify --outfile="$tmp"
cat intro.html "$tmp" > dist/index.html
echo '</script>' >>dist/index.html
