// D:\Tugas Akhir\Prototype_v1\base_project_be\src\controllers\script\encryptCheck.jsimport { normalizeUsers } from "../src/utils/normalizeData.js";

import { normalizeUsers } from "../../utils/normalizeDataUser.js";

(async () => {
  await normalizeUsers(200); // batch 200 row
})();
