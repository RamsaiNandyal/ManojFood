const asyncHandler = require("express-async-handler");
const Restaurant = require("../models/Restaurant");
const MenuItem = require("../models/MenuItem");

// @desc   List restaurants (with optional search & cuisine filter)
// @route  GET /api/restaurants?search=&cuisine=
// @access Public
const getRestaurants = asyncHandler(async (req, res) => {
  const { search, cuisine } = req.query;
  const filter = {};

  if (search) {
    filter.$text = { $search: search };
  }
  if (cuisine) {
    filter.cuisines = { $in: [new RegExp(`^${cuisine}$`, "i")] };
  }

  const restaurants = await Restaurant.find(filter).sort({ rating: -1 });
  res.json({ success: true, count: restaurants.length, data: restaurants });
});

// @desc   Get single restaurant with its menu grouped by category
// @route  GET /api/restaurants/:id
// @access Public
const getRestaurantById = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) {
    res.status(404);
    throw new Error("Restaurant not found");
  }

  const menuItems = await MenuItem.find({ restaurant: restaurant._id, isAvailable: true });

  const menuByCategory = menuItems.reduce((acc, item) => {
    acc[item.category] = acc[item.category] || [];
    acc[item.category].push(item);
    return acc;
  }, {});

  res.json({ success: true, data: { restaurant, menuByCategory } });
});

module.exports = { getRestaurants, getRestaurantById };
