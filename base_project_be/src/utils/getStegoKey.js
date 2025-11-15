import { exiftool } from "exiftool-vendored";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function getStegoKey() {
  const imgPath = path.join(__dirname, "../assets/app-logo.png");
  const meta = await exiftool.read(imgPath);
  return meta.Comment || "DEFAULT_KEY";
}
