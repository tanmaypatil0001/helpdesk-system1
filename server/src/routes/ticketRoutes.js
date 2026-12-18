const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");
const upload = require("../middleware/upload");
const c = require("../controllers/ticketController");

router.post("/", auth, role("user"), upload, c.createTicket);
router.get("/", auth, role("admin"), c.getAllTickets);
router.get("/mine", auth, c.getMyTickets);
router.get("/assigned", auth, role("agent"), c.getAssignedTickets);

router.get("/:id", auth, c.getTicket);
router.put("/:id/status", auth, role("agent", "admin"), c.updateStatus);
router.put("/:id/assign", auth, role("admin"), c.assignAgent);
router.put("/:id/accept", auth, role("agent"), c.acceptTicket);
router.post("/:id/comments", auth, c.addComment);

module.exports = router;
