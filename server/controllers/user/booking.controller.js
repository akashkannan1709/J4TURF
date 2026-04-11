import razorpay from "../../config/razorpay.js";
import crypto from "crypto";
import Booking from "../../models/booking.model.js";
import TimeSlot from "../../models/timeSlot.model.js";
import generateQRCode from "../../utils/generateQRCode.js";
import calculatePrice from "../../utils/calculatePrice.js";
import Turf from "../../models/turf.model.js";
import generateEmail, { generateHTMLContent } from "../../utils/generateEmail.js";
import User from "../../models/user.model.js";
import { format, parseISO } from "date-fns";

export const createOrder = async (req, res) => {
  try {
    if (!req.user || !req.user.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const userId = req.user.user;
    const { totalPrice } = req.body;

    if (!totalPrice || isNaN(totalPrice) || totalPrice <= 0) {
      return res.status(400).json({ message: "Invalid total price" });
    }

    const user = await User.findById(userId).select("name email");
    if (!user) return res.status(400).json({ message: "User not found" });

    const options = {
      amount: Math.round(Number(totalPrice) * 100),
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);
    return res.status(200).json({ order, user });
  } catch (error) {
    console.error("Error in createOrder:", error);
    return res.status(500).json({ message: error.message });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const userId = req.user.user;
    const {
      id: turfId,
      startTime,
      endTime,
      selectedTurfDate,
      paymentId,
      orderId,
      razorpay_signature,
    } = req.body;

    // 1. IDEMPOTENCY CHECK: If booking exists for this order, return success immediately
    const existingBooking = await Booking.findOne({ "payment.orderId": orderId });
    if (existingBooking) {
      return res.status(200).json({ success: true, message: "Booking already confirmed" });
    }

    // Verify signature
    const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET);
    hmac.update(`${orderId}|${paymentId}`);
    if (hmac.digest("hex") !== razorpay_signature) {
      return res.status(400).json({ success: false, message: "Payment Verification Failed" });
    }

    const adjustedStartTime = parseISO(startTime);
    const adjustedEndTime = parseISO(endTime);

    const [user, turf] = await Promise.all([
      User.findById(userId),
      Turf.findById(turfId),
    ]);

    // 2. CONFLICT CHECK: Ensure no other slot overlaps this range
    const conflictSlot = await TimeSlot.findOne({
      turf: turfId,
      $or: [
        { startTime: { $lt: adjustedEndTime }, endTime: { $gt: adjustedStartTime } },
      ],
    });

    if (conflictSlot) {
      return res.status(409).json({ success: false, message: "Slot already booked by another transaction" });
    }

    const finalPrice = calculatePrice(adjustedStartTime, adjustedEndTime, turf.pricing);

    // 3. CREATE DATA: One range-based TimeSlot
    const timeSlot = await TimeSlot.create({
      turf: turfId,
      startTime: adjustedStartTime,
      endTime: adjustedEndTime,
    });

    const QRcode = await generateQRCode(
      finalPrice,
      format(adjustedStartTime, "hh:mm a"),
      format(adjustedEndTime, "hh:mm a"),
      format(parseISO(selectedTurfDate), "d MMM yyyy"),
      turf.name,
      turf.location
    );

    const booking = await Booking.create({
      user: userId,
      turf: turfId,
      timeSlot: timeSlot._id,
      totalPrice: finalPrice,
      qrCode: QRcode,
      payment: { orderId, paymentId },
    });

    await User.findByIdAndUpdate(userId, { $push: { bookings: booking._id } });

    // Send Email
    try {
      const htmlContent = generateHTMLContent(
        turf.name, turf.location, format(parseISO(selectedTurfDate), "d MMM yyyy"),
        format(adjustedStartTime, "hh:mm a"), format(adjustedEndTime, "hh:mm a"),
        finalPrice, QRcode
      );
      await generateEmail(user.email, "Booking Confirmation", htmlContent);
    } catch (e) { console.error("Email error:", e); }

    return res.status(200).json({ success: true, message: "Booking successful!" });
  } catch (error) {
    console.error("Error in verifyPayment:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const getBookings = async (req, res) => {
  try {
    const userId = req.user.user;

    const bookings = await Booking.find({ user: userId })
      .populate("turf", "name location")
      .populate("timeSlot")
      .sort({ createdAt: -1 });

    return res.status(200).json(bookings);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    res.status(500).json({ message: "Error fetching bookings", error: error.message });
  }
};