// Keep the platform's original build command. Standalone exports use scripts/pack.mjs.
import {fileURLToPath} from 'node:url';
import {renderPages, catalogue} from './scripts/pages.mjs';
await renderPages(fileURLToPath(new URL('./', import.meta.url)));
console.log('Built the Zupilo platform with ' + catalogue.length + ' English games.');
