'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const { Transform } = require('node:stream');

async function modifiedTime(file) {
  try {
    return (await fs.stat(file)).mtimeMs;
  } catch (error) {
    if (error.code === 'ENOENT') {
      return null;
    }
    throw error;
  }
}

async function latestModifiedTime(patterns) {
  let latest = null;
  for (const pattern of patterns) {
    for await (const file of fs.glob(pattern)) {
      const time = await modifiedTime(file);
      if (time !== null && (latest === null || time > latest)) {
        latest = time;
      }
    }
  }
  return latest;
}

module.exports = function newer(options) {
  const { dest, extra = [] } = typeof options === 'string' ? { dest: options } : options;
  const latestExtra = latestModifiedTime([].concat(extra));
  latestExtra.catch(() => {});
  return new Transform({
    objectMode: true,
    transform(file, encoding, callback) {
      const check = async () => {
        const destTime = await modifiedTime(path.join(dest, file.relative));
        if (destTime === null || file.stat.mtimeMs > destTime) {
          return true;
        }
        const extraTime = await latestExtra;
        return extraTime !== null && extraTime > destTime;
      };
      check().then(isNewer => callback(null, isNewer ? file : undefined), callback);
    }
  });
};
