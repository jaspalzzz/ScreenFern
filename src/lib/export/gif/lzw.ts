const MAX_CODES = 4096;
const MAX_BITS = 12;

/** Every run of pixels seen so far, by what it continues and with which pixel. Kept between calls, as it is big. */
const codes = new Uint16Array(MAX_CODES << 8);

/** GIF's compression of pixels below `1 << minBits`, in the pieces of up to 255 bytes that GIF wants. */
export function compress(pixels: Uint8Array, minBits: number): Uint8Array<ArrayBuffer> {
  const clear = 1 << minBits;
  const end = clear + 1;
  let bytes = new Uint8Array(Math.max(64, pixels.length));
  let length = 0;
  let held = 0;
  let heldBits = 0;
  let bits = minBits + 1;
  let next = end + 1;
  let used: number[] = [];

  const put = (byte: number) => {
    if (length === bytes.length) {
      const bigger = new Uint8Array(2 * length);
      bigger.set(bytes);
      bytes = bigger;
    }
    bytes[length++] = byte;
  };
  const emit = (code: number) => {
    held |= code << heldBits;
    heldBits += bits;
    while (heldBits >= 8) {
      put(held & 255);
      held >>>= 8;
      heldBits -= 8;
    }
  };
  const forget = () => {
    for (const key of used) codes[key] = 0;
    used = [];
  };

  emit(clear);
  let run = pixels[0]!;
  for (let i = 1; i < pixels.length; i++) {
    const pixel = pixels[i]!;
    const key = (run << 8) | pixel;
    const known = codes[key]!;
    if (known) {
      run = known;
      continue;
    }
    emit(run);
    run = pixel;
    if (next === MAX_CODES) {
      emit(clear);
      forget();
      bits = minBits + 1;
      next = end + 1;
      continue;
    }
    if (next === 1 << bits && bits < MAX_BITS) bits++;
    codes[key] = next++;
    used.push(key);
  }
  emit(run);
  // The reader counts one more run here, and may need another bit for the last code.
  if (next === 1 << bits && bits < MAX_BITS) bits++;
  emit(end);
  if (heldBits > 0) put(held & 255);
  forget();

  const pieces = new Uint8Array(1 + length + Math.ceil(length / 255) + 1);
  let at = 0;
  pieces[at++] = minBits;
  for (let from = 0; from < length; from += 255) {
    const piece = bytes.subarray(from, Math.min(from + 255, length));
    pieces[at++] = piece.length;
    pieces.set(piece, at);
    at += piece.length;
  }
  return pieces;
}
