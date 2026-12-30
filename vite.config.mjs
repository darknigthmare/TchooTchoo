import {defineConfig} from 'vite';
import {resolve} from 'node:path';
export default defineConfig({
 build:{
  rollupOptions:{
   input:{main:resolve('index.html'),fps:resolve('fps.html')},
   output:{manualChunks:{three:['three'],rapier:['@dimforge/rapier3d-compat']}}
  }
 }
});
