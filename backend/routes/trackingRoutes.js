import express from "express";
import { recordDeliveryEvent, trackClick, trackOpen } from "../controllers/trackingController.js";

const router = express.Router();

router.get("/open/:campaignId/:token.gif", trackOpen);
router.get("/open/:campaignId.gif", trackOpen);
router.get("/click/:campaignId/:token", trackClick);
router.get("/click/:campaignId", trackClick);
router.post("/delivery", express.json({ limit: "1mb" }), recordDeliveryEvent);

export default router;
