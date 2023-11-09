import assert from 'node:assert/strict';
import { port, proxy } from './tool.mjs';

assert.throws(() => port(80), RangeError);
assert.equal(port('8080'), 8080);
assert.throws(() => proxy(-1), RangeError);
