import mongoose from "mongoose";

const turfSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    image: { type: String, required: true },
    sportTypes: [{ type: String, required: true }],
    pricePerHour: { type: Number, default: 0 },
    openTime: { type: String, required: true },
    closeTime: { type: String, required: true },
    pricing: {
      weekdayMorning: { type: Number, default: 600 }, // 6am to 5pm
      weekdayEvening: { type: Number, default: 800 }, // 6pm to 11pm
      weekendMorning: { type: Number, default: 800 }, // 6am to 5pm
      weekendEvening: { type: Number, default: 1000 }, // 6pm to 11pm
    },
    reviews: [{ type: mongoose.Schema.Types.ObjectId, ref: "Review" }],
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Owner",
      required: true,
    },
  },
  { timestamps: true }
);

const Turf = mongoose.model("Turf", turfSchema);

export default Turf;
