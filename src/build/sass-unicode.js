'use strict';

const { Transform } = require('node:stream');

const contentPattern = /content:( *)"([^"]*)"/g;

function escapeNonAscii(value) {
  let escaped = '';
  for (const character of value) {
    const codePoint = character.codePointAt(0);
    escaped += codePoint > 127 ? `\\${codePoint.toString(16)}` : character;
  }
  return escaped;
}

module.exports = function sassUnicode() {
  return new Transform({
    objectMode: true,
    transform(file, encoding, callback) {
      if (file.isNull()) {
        callback(null, file);
        return;
      }
      if (file.isStream()) {
        callback(new Error('sass-unicode: streaming is not supported'));
        return;
      }
      const css = file.contents.toString();
      file.contents = Buffer.from(css.replace(contentPattern, (match, whitespace, value) => `content:${whitespace}"${escapeNonAscii(value)}"`));
      callback(null, file);
    }
  });
};
