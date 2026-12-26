# draws views small and lays them beside the pictures: sh look.sh OUT 53 54 55
o=$1; shift; node land/render.mjs "$@" small 2>&1 | grep -Ev 'ground|things|done'; node land/sheet.mjs $o "$@"
