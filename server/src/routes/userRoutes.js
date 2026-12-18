const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");
const c = require("../controllers/userController");

router.use(auth, role("admin"));

router.get("/", c.listUsers);
router.get("/agents", c.listAgents);
router.get("/:id", c.getUser);
router.put("/:id/status", c.setStatus);
router.put("/:id/role", c.setRole);

module.exports = router;
