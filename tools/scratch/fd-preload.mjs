// fd-preload.mjs - node --import: sets globalThis.__NAME from env FDX_NAME (the AI debug values)
for (const [key, value] of Object.entries(process.env)) if (key.startsWith('FDX_')) globalThis['__' + key.slice(4)] = +value;
