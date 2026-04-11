import razorpay from "../../config/razorpay.js";
import crypto from "crypto";
import Booking from "../../models/booking.model.js";
import TimeSlot from "../../models/timeSlot.model.js";
import generateQRCode from "../../utils/generateQRCode.js";
import calculatePrice from "../../utils/calculatePrice.js";
import Turf from "../../models/turf.model.js";
import generateEmail, {
  generateHTMLContent,
} from "../../utils/generateEmail.js";
import User from "../../models/user.model.js";
import { format, parseISO } from "date-fns";

export const createOrder = async (req, res) => {
  try {
    // 1. Prevent server crashes if user is unauthenticated
    if (!req.user || !req.user.user) {
      return res.status(401).json({ message: "Unauthorized: User not found in request" });
    }
    const userId = req.user.user;
    
    console.log("req.body:", req.body);
    const { totalPrice } = req.body;
    console.log("totalPrice:", totalPrice, typeof totalPrice);
    if (!totalPrice || isNaN(totalPrice) || totalPrice <= 0) {
      return res.status(400).json({ message: "Invalid total price" });
    }
    // select only name and contact and email
    const user = await User.findById(userId).select("name  email");
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }
    const options = {
      amount: Math.round(Number(totalPrice) * 100), // 2. Guarantee amount is an integer
      currency: "INR",
      receipt: `receipt${Date.now()}`,
    };
    const order = await razorpay.orders.create(options);
    return res.status(200).json({ order, user });
  } catch (error) {
    // 3. Log the actual error to the backend terminal and return a 500 status
    console.error("Error in createOrder:", error);
    return res.status(500).json({ message: error.message || "Internal server error" });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    if (!req.user || !req.user.user) {
      return res.status(401).json({ message: "Unauthorized: User not found in request" });
    }
    const userId = req.user.user;

    const {
      id: turfId,
      duration,
      startTime,
      endTime,
      selectedTurfDate,
      totalPrice,
      paymentId,
      orderId,
      razorpay_signature,
    } = req.body;

    const formattedStartTime = format(parseISO(startTime), "hh:mm a");
    const formattedEndTime = format(parseISO(endTime), "hh:mm a");
    const formattedDate = format(parseISO(selectedTurfDate), "d MMM yyyy");

    if (!process.env.RAZORPAY_KEY_SECRET) {
      console.error("RAZORPAY_KEY_SECRET is not set");
      return res.status(500).json({ success: false, message: "Internal server configuration error" });
    }

    // verify the Razorpay signature
    const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET);
    hmac.update(`${orderId}|${paymentId}`);
    const generatedSignature = hmac.digest("hex");
    if (generatedSignature !== razorpay_signature) {
      console.log("Payment Verification Failed");
      return res
        .status(400)
        .json({ success: false, message: "Payment Verification Failed" });
    }

    // payment successful

    // The frontend already sends complete ISO strings, so we just parse them into Date objects.
    const adjustedStartTime = parseISO(startTime);
    const adjustedEndTime = parseISO(endTime);

    const [user, turf] = await Promise.all([
      User.findById(userId),
      Turf.findById(turfId),
    ]);
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    if (!turf) {
      return res
        .status(404)
        .json({ success: false, message: "Turf not found" });
    }

    // Calculate the correct price based on time slot and pricing structure
    const calculatedPrice = calculatePrice(adjustedStartTime, adjustedEndTime, turf.pricing);
    
    // Use calculated price instead of frontend's totalPrice to prevent tampering
    const finalPrice = calculatedPrice;

    const conflictSlot = await TimeSlot.findOne({
      turf: turfId,
      $or: [
        {
          startTime: { $lt: adjustedEndTime },
          endTime: { $gt: adjustedStartTime },
        },
      ],
    });

    if (conflictSlot) {
      return res
        .status(409)
        .json({ success: false, message: "Selected time slot is already booked or blocked offline" });
    }

    //  generate QR code
    const QRcode = await generateQRCode(
      finalPrice,
      formattedStartTime,
      formattedEndTime,
      formattedDate,
      turf.name,
      turf.location
    );

    // Create time slot first
    const timeSlot = await TimeSlot.create({
      turf: turfId,
      startTime: adjustedStartTime,
      endTime: adjustedEndTime,
    });

    // Create booking next, using the created timeSlot ID
    const booking = await Booking.create({
      user: userId,
      turf: turfId,
      timeSlot: timeSlot._id,
      totalPrice: finalPrice,
      qrCode: QRcode,
      payment: { orderId, paymentId },
    });

    await User.findByIdAndUpdate(userId, { $push: { bookings: booking._id } });

    // Generate and send email
    const htmlContent = generateHTMLContent(
      turf.name,
      turf.location,
      formattedDate,
      formattedStartTime,
      formattedEndTime,
      finalPrice,
      QRcode
    );

    // Wrap the email sender so SMTP errors on localhost don't crash the successful payment
    try {
      await generateEmail(user.email, "Booking Confirmation", htmlContent);
    } catch (emailErr) {
      console.error("Warning: Failed to send confirmation email", emailErr);
    }

    return res.status(200).json({
      success: true,
      message: "Booking successful, Check your email for the receipt",
    });
  } catch (error) {
    console.error("Error in verifyPayment", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while processing your booking",
    });
  }
};

// get bookings for a user
export const getBookings = async (req, res) => {
  const userId = req.user.user;
  try {
  const bookings = await Booking.find({ user: userId })
    .sort({ createdAt: -1 })
    .select("qrCode totalPrice")
    .populate("timeSlot", "startTime endTime")
    .populate("turf", "name location");
      console.log(bookings, "bookings");
    return res.status(200).json(bookings);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.message });
  }
};
