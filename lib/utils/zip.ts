const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let value = n;
  for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;

  return value >>> 0;
});

function getChecksum(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = (CRC_TABLE[(crc ^ byte) & 0xff] ?? 0) ^ (crc >>> 8);

  return (crc ^ 0xffffffff) >>> 0;
}

/** Numbers as little-endian bytes, each with its size. */
function pack(...fields: [value: number, size: 2 | 4][]): Uint8Array {
  return Uint8Array.from(fields.flatMap(([value, size]) => Array.from({ length: size }, (_, i) => (value >>> (i * 8)) & 0xff)));
}

/** January 1, 1980. The format needs a date, and nothing here reads it. */
const DATE = 0x21;

/** A zip file without compression. File names have to be ASCII. */
export function createZip(files: readonly { name: string; text: string }[], type: string): Blob {
  const encoder = new TextEncoder();
  const body: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const name = encoder.encode(file.name);
    const data = encoder.encode(file.text);
    // Version, flags, method, time, date, checksum, both sizes, and the lengths of the name and extras.
    const shared: [number, 2 | 4][] = [[20, 2], [0, 2], [0, 2], [0, 2], [DATE, 2], [getChecksum(data), 4], [data.length, 4], [data.length, 4], [name.length, 2], [0, 2]];
    const local = pack([0x04034b50, 4], ...shared);
    body.push(local, name, data);
    directory.push(pack([0x02014b50, 4], [20, 2], ...shared, [0, 2], [0, 2], [0, 2], [0, 4], [offset, 4]), name);
    offset += local.length + name.length + data.length;
  }
  const size = directory.reduce((sum, part) => sum + part.length, 0);
  const end = pack([0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [size, 4], [offset, 4], [0, 2]);

  return new Blob([...body, ...directory, end] as BlobPart[], { type });
}
