// src/utils/stego/embedKey.js
import fs from "fs";
import { PNG } from "pngjs"; 

/**
 * Fungsi bantu: ubah string menjadi array bit
 */
function stringToBits(str) {
  const bits = [];
  for (let i = 0; i < str.length; i++) {
    const charCode = str.charCodeAt(i);
    for (let j = 7; j >= 0; j--) {
      bits.push((charCode >> j) & 1);
    }
  }
  return bits;
}

function embedKeyIntoPng(inputPath, outputPath, key) {
  const data = fs.readFileSync(inputPath);
  const png = PNG.sync.read(data);

  const bits = stringToBits(key);
  const pixels = png.data;

  if (bits.length > pixels.length) {
    throw new Error("Key terlalu panjang untuk gambar ini!");
  }

  // Sisipkan bit key ke LSB
  for (let i = 0; i < bits.length; i++) {
    pixels[i] = (pixels[i] & 0xfe) | bits[i]; 
  }

  const buffer = PNG.sync.write(png);
  fs.writeFileSync(outputPath, buffer);
  console.log(`✅ Key berhasil disisipkan ke ${outputPath}`);
}

const args = process.argv.slice(2);
if (args.length !== 3) {
  console.log("Usage: node embedKey.js <key> <input.png> <output.png>");
  process.exit(1);
}

const [key, inputPath, outputPath] = args;
embedKeyIntoPng(inputPath, outputPath, key);
