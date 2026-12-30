export interface ExifData {
  fileName: string;
  fileSize: number;
  mimeType: string;
  make?: string;
  model?: string;
  software?: string;
  dateTimeOriginal?: string;
  dateTime?: string;
  width?: number;
  height?: number;
  latitude?: number;
  longitude?: number;
  altitude?: number;
  hasExif: boolean;
  note?: string;
}

function getString(view: DataView, offset: number, length: number): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    if (offset + i >= view.byteLength) break;
    const code = view.getUint8(offset + i);
    if (code === 0) break;
    out += String.fromCharCode(code);
  }
  return out.trim();
}

function readRational(view: DataView, offset: number, littleEndian: boolean): number {
  if (offset + 8 > view.byteLength) return 0;
  const num = view.getUint32(offset, littleEndian);
  const den = view.getUint32(offset + 4, littleEndian);
  return den === 0 ? 0 : num / den;
}

function readTagValue(
  view: DataView,
  entryOffset: number,
  tiffStart: number,
  littleEndian: boolean
): string | number | number[] | null {
  const type = view.getUint16(entryOffset + 2, littleEndian);
  const count = view.getUint32(entryOffset + 4, littleEndian);
  const valueOffsetField = entryOffset + 8;

  if (type === 2) {
    // ASCII
    const strOffset = count > 4 ? tiffStart + view.getUint32(valueOffsetField, littleEndian) : valueOffsetField;
    return getString(view, strOffset, count);
  }
  if (type === 3 && count === 1) {
    return view.getUint16(valueOffsetField, littleEndian);
  }
  if (type === 4 && count === 1) {
    return view.getUint32(valueOffsetField, littleEndian);
  }
  if (type === 5) {
    const valOffset = tiffStart + view.getUint32(valueOffsetField, littleEndian);
    if (count === 1) {
      return readRational(view, valOffset, littleEndian);
    }
    const arr: number[] = [];
    for (let i = 0; i < count; i++) {
      arr.push(readRational(view, valOffset + i * 8, littleEndian));
    }
    return arr;
  }
  return null;
}

function parseIFD(
  view: DataView,
  ifdOffset: number,
  tiffStart: number,
  littleEndian: boolean
): Record<number, string | number | number[] | null> {
  const tags: Record<number, string | number | number[] | null> = {};
  if (ifdOffset + 2 > view.byteLength) return tags;
  const entries = view.getUint16(ifdOffset, littleEndian);
  for (let i = 0; i < entries; i++) {
    const entryOffset = ifdOffset + 2 + i * 12;
    if (entryOffset + 12 > view.byteLength) break;
    const tag = view.getUint16(entryOffset, littleEndian);
    tags[tag] = readTagValue(view, entryOffset, tiffStart, littleEndian);
  }
  return tags;
}

function dmsArrayToDecimal(dms: number[], ref: string): number | undefined {
  if (!Array.isArray(dms) || dms.length < 3) return undefined;
  let dec = dms[0] + dms[1] / 60 + dms[2] / 3600;
  if (ref === 'S' || ref === 'W') dec = -dec;
  return Number.isFinite(dec) ? Number(dec.toFixed(6)) : undefined;
}

export async function parseImageExif(file: File): Promise<ExifData> {
  const result: ExifData = {
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type || 'desconhecido',
    hasExif: false,
  };

  // Get image natural dimensions
  try {
    const imgUrl = URL.createObjectURL(file);
    await new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => {
        result.width = img.naturalWidth;
        result.height = img.naturalHeight;
        URL.revokeObjectURL(imgUrl);
        resolve();
      };
      img.onerror = () => {
        URL.revokeObjectURL(imgUrl);
        resolve();
      };
      img.src = imgUrl;
    });
  } catch {
    // ignore
  }

  const buffer = await file.arrayBuffer();
  const view = new DataView(buffer);

  if (view.byteLength < 12 || view.getUint16(0, false) !== 0xffd8) {
    result.note =
      'Arquivo não é JPEG padrão (imagens PNG, WebP ou reenviadas pelo WhatsApp/Instagram geralmente têm metadados EXIF removidos automaticamente).';
    return result;
  }

  let offset = 2;
  while (offset + 4 < view.byteLength) {
    const marker = view.getUint16(offset, false);
    offset += 2;
    if (marker === 0xffe1) {
      // APP1 EXIF
      const exifHeader = getString(view, offset + 2, 4);
      if (exifHeader === 'Exif') {
        const tiffStart = offset + 8;
        const endianMark = view.getUint16(tiffStart, false);
        const littleEndian = endianMark === 0x4949;
        const firstIfdOffset = view.getUint32(tiffStart + 4, littleEndian);
        const ifd0 = parseIFD(view, tiffStart + firstIfdOffset, tiffStart, littleEndian);

        result.hasExif = true;
        if (typeof ifd0[0x010f] === 'string') result.make = ifd0[0x010f];
        if (typeof ifd0[0x0110] === 'string') result.model = ifd0[0x0110];
        if (typeof ifd0[0x0131] === 'string') result.software = ifd0[0x0131];
        if (typeof ifd0[0x0132] === 'string') result.dateTime = ifd0[0x0132];

        const exifPtr = ifd0[0x8769];
        if (typeof exifPtr === 'number') {
          const exifIfd = parseIFD(view, tiffStart + exifPtr, tiffStart, littleEndian);
          if (typeof exifIfd[0x9003] === 'string') result.dateTimeOriginal = exifIfd[0x9003];
        }

        const gpsPtr = ifd0[0x8825];
        if (typeof gpsPtr === 'number') {
          const gpsIfd = parseIFD(view, tiffStart + gpsPtr, tiffStart, littleEndian);
          const latRef = typeof gpsIfd[0x0001] === 'string' ? gpsIfd[0x0001] : 'N';
          const latArr = gpsIfd[0x0002];
          const lonRef = typeof gpsIfd[0x0003] === 'string' ? gpsIfd[0x0003] : 'E';
          const lonArr = gpsIfd[0x0004];
          const altVal = gpsIfd[0x0006];

          if (Array.isArray(latArr)) result.latitude = dmsArrayToDecimal(latArr, latRef);
          if (Array.isArray(lonArr)) result.longitude = dmsArrayToDecimal(lonArr, lonRef);
          if (typeof altVal === 'number') result.altitude = Number(altVal.toFixed(1));
        }

        return result;
      }
      break;
    } else if ((marker & 0xff00) !== 0xff00) {
      break;
    } else {
      const size = view.getUint16(offset, false);
      offset += size;
    }
  }

  result.note =
    'Nenhum bloco EXIF encontrado nesta imagem (comum em imagens baixadas de redes sociais ou WhatsApp sem envio como documento).';
  return result;
}

export async function computeFileHashes(file: File): Promise<{
  sha256: string;
  sha512: string;
  sha1: string;
}> {
  const buf = await file.arrayBuffer();
  const toHex = (ab: ArrayBuffer) =>
    Array.from(new Uint8Array(ab))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

  const [s256, s512, s1] = await Promise.all([
    crypto.subtle.digest('SHA-256', buf),
    crypto.subtle.digest('SHA-512', buf),
    crypto.subtle.digest('SHA-1', buf),
  ]);

  return {
    sha256: toHex(s256),
    sha512: toHex(s512),
    sha1: toHex(s1),
  };
}
