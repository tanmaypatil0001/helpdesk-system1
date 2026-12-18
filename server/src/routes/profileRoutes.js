const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const c = require("../controllers/profileController");

router.get("/", auth, c.getProfile);
router.put("/", auth, c.updateProfile);
router.put("/password", auth, c.changePassword);

module.exports = router;
