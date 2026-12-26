# the owner's link switches as environment variables for node: . tools/scratch/n28-env.sh
for each in $(node -e "import('./tools/scratch/n28-link.mjs').then((m) => console.log(m.LINK_NAMES.join(' ').toUpperCase()))"); do export "$each=1"; done
