const path = '/root/Projects/tzk-bday28/node_modules/.pnpm/esbuild@0.25.0/node_modules/esbuild';
const esbuild = require(path);
esbuild.buildSync({
  entryPoints: ['player.tsx'],
  bundle: true,
  outfile: 'public/player-bundle.js',
  loader: {'.tsx': 'tsx', '.ts': 'ts'},
  jsx: 'automatic',
  format: 'iife',
  define: {'process.env.NODE_ENV': '"production"'},
  minify: true,
  logLevel: 'info',
});
console.log('built');
