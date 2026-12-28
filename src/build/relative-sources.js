'use strict';

const { Transform } = require('node:stream');
const path = require('node:path');

module.exports = function relativeSources() {
  return new Transform({
    objectMode: true,
    transform(file, encoding, callback) {
      if (file.sourceMap) {
        // gulp-sass 6 emits sources outside the base as absolute paths without their leading slash.
        const strippedRoot = `${file.cwd.replace(/^\//, '')}/`;
        file.sourceMap.sources = file.sourceMap.sources.map(source => {
          const unrooted = source.replace(/^\//, '');
          return unrooted.startsWith(strippedRoot) ? path.relative(file.base, `/${unrooted}`) : source;
        });
      }
      callback(null, file);
    }
  });
};
