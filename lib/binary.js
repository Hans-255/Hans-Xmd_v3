export async function dBinary(str) {
  return str.split(' ').map(b => String.fromCharCode(parseInt(b, 2))).join('');
}

export async function eBinary(str = '') {
  return str.split('').map(c => c.charCodeAt(0).toString(2)).join(' ');
}
