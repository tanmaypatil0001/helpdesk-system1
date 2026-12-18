const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");
const c = require("../controllers/dashboardController");

router.get("/admin", auth, role("admin"), c.getAdminStats);
router.get("/agent", auth, role("agent"), c.getAgentStats);
router.get("/user", auth, role("user"), c.getUserStats);

module.exports = router;
