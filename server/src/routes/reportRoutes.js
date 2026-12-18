const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");
const { getReport } = require("../controllers/reportController");

router.get("/", auth, role("admin"), getReport);

module.exports = router;
