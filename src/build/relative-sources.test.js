'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const relativeSources = require('./relative-sources');

async function transformFile(file) {
  const stream = relativeSources();
  stream.end(file);
  const [output] = await stream.toArray();
  return output;
}

test('makes the sources outside the base relative to it', async () => {
  const output = await transformFile({
    cwd: '/home/user/site',
    base: '/home/user/site/src/assets/scss',
    sourceMap: {
      sources: [
        'style.scss',
        'theme/_root.scss',
        'home/user/site/node_modules/bootstrap/scss/_root.scss',
        '/home/user/site/node_modules/bootstrap/scss/_nav.scss'
      ]
    }
  });
  assert.deepEqual(output.sourceMap.sources, [
    'style.scss',
    'theme/_root.scss',
    '../../../node_modules/bootstrap/scss/_root.scss',
    '../../../node_modules/bootstrap/scss/_nav.scss'
  ]);
});

test('passes files without a source map through', async () => {
  const file = { cwd: '/home/user/site', base: '/home/user/site/src' };
  assert.equal(await transformFile(file), file);
});
