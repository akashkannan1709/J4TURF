import mongoose from "mongoose";

const timeSlotSchema = new mongoose.Schema({
    turf:{ type:mongoose.Schema.Types.ObjectId, ref:'Turf'},
    startTime: {type:Date, required:true},
    endTime: {type:Date, required:true},
    isOffline: { type: Boolean, default: false },
    customerName: { type: String, default: "" },
    customerContact: { type: String, default: "" },
 }, { timestamps: true });

export default mongoose.model("TimeSlot", timeSlotSchema);