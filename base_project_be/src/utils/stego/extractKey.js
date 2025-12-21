import fs from "fs";
import { PNG } from "pngjs";

/**
 * Ekstrak key dari LSB PNG
 * @param {string} imagePath
 * @param {number} keyLength
 */
function extractKeyFromPng(imagePath, keyLength) {
  const data = fs.readFileSync(imagePath);
  const png = PNG.sync.read(data);

  const pixels = png.data;
  const totalBits = keyLength * 8;

  const bits = [];
  for (let i = 0; i < totalBits; i++) {
    bits.push(pixels[i] & 1); // ambil LSB
  }

  let result = "";
  for (let i = 0; i < bits.length; i += 8) {
    let charCode = 0;
    for (let j = 0; j < 8; j++) {
      charCode = (charCode << 1) | bits[i + j];
    }
    result += String.fromCharCode(charCode);
  }

  return result;
}


const args = process.argv.slice(2);
if (args.length !== 2) {
  console.log("Usage: node extractKey.js <image.png> <keyLength>");
  process.exit(1);
}

const [imagePath, keyLength] = args;
const key = extractKeyFromPng(imagePath, parseInt(keyLength, 10));

console.log("🔑 Extracted key:", key);
