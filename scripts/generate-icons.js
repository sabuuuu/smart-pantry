import fs from "node:fs";
import zlib from "node:zlib";

function crc32(buf) {
	let c = 0xffffffff;
	for (let i = 0; i < buf.length; i++) {
		c ^= buf[i];
		for (let k = 0; k < 8; k++) {
			c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
		}
	}
	return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
	const len = Buffer.alloc(4);
	len.writeUInt32BE(data.length, 0);
	const typeBuf = Buffer.from(type, "ascii");
	const crcBuf = Buffer.alloc(4);
	const toCrc = Buffer.concat([typeBuf, data]);
	crcBuf.writeUInt32BE(crc32(toCrc), 0);
	return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function createPng(size, bgR, bgG, bgB, fgR, fgG, fgB) {
	const width = size;
	const height = size;

	const ihdr = Buffer.alloc(13);
	ihdr.writeUInt32BE(width, 0);
	ihdr.writeUInt32BE(height, 4);
	ihdr.writeUInt8(8, 8); // 8-bit depth
	ihdr.writeUInt8(6, 9); // RGBA
	ihdr.writeUInt8(0, 10);
	ihdr.writeUInt8(0, 11);
	ihdr.writeUInt8(0, 12);

	const rowSize = 1 + width * 4;
	const rawData = Buffer.alloc(height * rowSize);

	const radius = size * 0.25;
	const cx = size / 2;
	const cy = size / 2;

	for (let y = 0; y < height; y++) {
		const rowOffset = y * rowSize;
		rawData[rowOffset] = 0; // Filter: None

		for (let x = 0; x < width; x++) {
			const pxOffset = rowOffset + 1 + x * 4;

			// Rounded rect for container
			const dx = Math.max(Math.abs(x - cx) - (cx - radius), 0);
			const dy = Math.max(Math.abs(y - cy) - (cy - radius), 0);
			const dist = Math.sqrt(dx * dx + dy * dy);

			if (dist > radius) {
				// Transparent
				rawData[pxOffset] = 0;
				rawData[pxOffset + 1] = 0;
				rawData[pxOffset + 2] = 0;
				rawData[pxOffset + 3] = 0;
			} else {
				// Base espresso #322522
				let r = bgR;
				let g = bgG;
				let b = bgB;

				// Draw a centered cooking pot shape
				const relX = (x - cx) / (size * 0.3);
				const relY = (y - cy) / (size * 0.3);

				// Pot body
				const inPot =
					relY > -0.2 &&
					relY < 0.6 &&
					Math.abs(relX) < 0.8 &&
					relY > relX * relX * 0.4 - 0.2;
				// Pot rim
				const inRim = relY >= -0.3 && relY <= -0.15 && Math.abs(relX) < 0.88;
				// Pot lid / handle
				const inHandle =
					relY >= -0.65 && relY <= -0.35 && Math.abs(relX) < 0.25;

				if (inPot || inRim || inHandle) {
					// Warm oat #F0E7D5
					r = fgR;
					g = fgG;
					b = fgB;
				}

				rawData[pxOffset] = r;
				rawData[pxOffset + 1] = g;
				rawData[pxOffset + 2] = b;
				rawData[pxOffset + 3] = 255;
			}
		}
	}

	const compressed = zlib.deflateSync(rawData);

	const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
	const ihdrChunk = makeChunk("IHDR", ihdr);
	const idatChunk = makeChunk("IDAT", compressed);
	const iendChunk = makeChunk("IEND", Buffer.alloc(0));

	return Buffer.concat([sig, ihdrChunk, idatChunk, iendChunk]);
}

// Background: #322522 -> rgb(50, 37, 34)
// Foreground: #F0E7D5 -> rgb(240, 231, 213)
fs.writeFileSync(
	"public/icon-192.png",
	createPng(192, 50, 37, 34, 240, 231, 213),
);
fs.writeFileSync(
	"public/icon-512.png",
	createPng(512, 50, 37, 34, 240, 231, 213),
);
fs.writeFileSync(
	"public/icon-maskable-512.png",
	createPng(512, 50, 37, 34, 240, 231, 213),
);

console.log("PWA PNG icons generated successfully");
