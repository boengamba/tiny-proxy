import http from 'node:http';

export function port(value) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1024 || number > 65535) throw new RangeError('Invalid fixture port');
  return number;
}

