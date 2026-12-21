'use strict';

const { Transform } = require('node:stream');
const jsBeautify = require('js-beautify');

function createBeautifier(format) {
  return function beautify(options) {
    return new Transform({
      objectMode: true,
      transform(file, encoding, callback) {
        if (file.isNull()) {
          callback(null, file);
          return;
        }
        if (file.isStream()) {
          callback(new Error('beautify: streaming is not supported'));
          return;
        }
        file.contents = Buffer.from(format(file.contents.toString('utf8'), options));
        callback(null, file);
      }
    });
  };
}

module.exports = {
  html: createBeautifier(jsBeautify.html),
  css: createBeautifier(jsBeautify.css)
};
