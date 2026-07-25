const mongoose = require("mongoose");

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    cuisines: [{ type: String }],
    image: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true, default: "Ongole" },
    rating: { type: Number, default: 4.0, min: 0, max: 5 },
    deliveryTimeMinutes: { type: Number, default: 35 },
    minOrderAmount: { type: Number, default: 99 },
    costForTwo: { type: Number, default: 300 },
    isOpen: { type: Boolean, default: true },
  },
  { timestamps: true }
);

restaurantSchema.index({ name: "text", cuisines: "text", city: "text" });

module.exports = mongoose.model("Restaurant", restaurantSchema);
