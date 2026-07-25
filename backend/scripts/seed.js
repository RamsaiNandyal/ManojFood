require("dotenv").config();
const mongoose = require("mongoose");
const Restaurant = require("../models/Restaurant");
const MenuItem = require("../models/MenuItem");

const restaurants = [
  {
    name: "Old Hindusthan",
    description: "Famous for traditional soft parottas, hot chapathis, and aromatic biryani.",
    cuisines: ["South Indian", "Biryani"],
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=800",
    address: "Old Market",
    city: "Ongole",
    rating: 4.3,
    deliveryTimeMinutes: 25,
    minOrderAmount: 99,
    costForTwo: 250,
  },
  {
    name: "Ismail Restaurant",
    description: "Special Mughlai and Dum Biryani point with legendary tea-time biscuits.",
    cuisines: ["Biryani", "Mughlai", "Desserts"],
    image: "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?w=800",
    address: "Old Market",
    city: "Ongole",
    rating: 4.4,
    deliveryTimeMinutes: 30,
    minOrderAmount: 149,
    costForTwo: 400,
  },
  {
    name: "KB Restaurant",
    description: "The ultimate biryani house in Ongole serving all types of authentic biryanis.",
    cuisines: ["Biryani", "Andhra"],
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800",
    address: "Adhanki Bus Stand",
    city: "Ongole",
    rating: 4.2,
    deliveryTimeMinutes: 20,
    minOrderAmount: 79,
    costForTwo: 300,
  },
  {
    name: "V Grand",
    description: "Premium fine dining featuring royal biryanis and delicious tandoori starters.",
    cuisines: ["Biryani", "North Indian", "Chinese"],
    image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800",
    address: "Guntur Road",
    city: "Ongole",
    rating: 4.6,
    deliveryTimeMinutes: 25,
    minOrderAmount: 199,
    costForTwo: 600,
  },
  {
    name: "Githas Kitchen",
    description: "Your go-to spot for mouthwatering fast food, noodles, and fried rice.",
    cuisines: ["Chinese", "Fast Food", "Street Food"],
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800",
    address: "Mangamoor Road",
    city: "Ongole",
    rating: 4.1,
    deliveryTimeMinutes: 20,
    minOrderAmount: 99,
    costForTwo: 250,
  },
];

const menuByRestaurant = {
  "Old Hindusthan": [
    { name: "Kerala Parotta (2 Pcs)", price: 60, category: "Parotta", isVeg: true, spiceLevel: 1, description: "Layered flaky flatbread served with delicious kurma." },
    { name: "Chilli Parotta", price: 120, category: "Parotta", isVeg: true, spiceLevel: 2, description: "Shredded parotta tossed with onions, capsicum, and spicy sauces." },
    { name: "Soft Chapathi (2 Pcs)", price: 40, category: "Chapathi", isVeg: true, spiceLevel: 0, description: "Healthy whole wheat flatbread served with veg curry." },
    { name: "Chicken Biryani", price: 230, category: "Biryani", isVeg: false, spiceLevel: 2, description: "Fragrant basmati rice cooked with tender spiced chicken." },
    { name: "Veg Biryani", price: 180, category: "Biryani", isVeg: true, spiceLevel: 1, description: "Aromatic rice cooked with fresh seasonal vegetables and spices." }
  ],
  "Ismail Restaurant": [
    { name: "Chicken Dum Biryani", price: 240, category: "Biryani", isVeg: false, spiceLevel: 2, description: "Classic slow-cooked dum biryani with marinated chicken pieces." },
    { name: "Lolipop Biryani", price: 270, category: "Biryani", isVeg: false, spiceLevel: 2, description: "Delicious biryani served with crispy, seasoned chicken lollipops." },
    { name: "Mutton Dum Biryani", price: 330, category: "Biryani", isVeg: false, spiceLevel: 2, description: "Rich, aromatic rice cooked with tender pieces of spiced mutton." },
    { name: "Osmania Biscuits (Box)", price: 80, category: "Biscuits", isVeg: true, spiceLevel: 0, description: "Famous sweet and salty Hyderabadi biscuits, perfect with tea." },
    { name: "Cashew Cookies", price: 100, category: "Biscuits", isVeg: true, spiceLevel: 0, description: "Butter biscuits rich with chopped cashew nuts." }
  ],
  "KB Restaurant": [
    { name: "Chicken Dum Biryani", price: 240, category: "Biryani", isVeg: false, spiceLevel: 2, description: "Traditionally cooked aromatic chicken biryani." },
    { name: "Special Mutton Biryani", price: 330, category: "Biryani", isVeg: false, spiceLevel: 2, description: "Fragrant rice layered with juicy mutton chunks." },
    { name: "Egg Biryani", price: 180, category: "Biryani", isVeg: false, spiceLevel: 1, description: "Spiced basmati rice served with boiled eggs and gravy." },
    { name: "Paneer Biryani", price: 210, category: "Biryani", isVeg: true, spiceLevel: 1, description: "Delectable vegetarian biryani cooked with soft paneer cubes." },
    { name: "Kaju Veg Biryani", price: 220, category: "Biryani", isVeg: true, spiceLevel: 1, description: "Rich vegetable biryani loaded with roasted cashew nuts." }
  ],
  "V Grand": [
    { name: "V Grand Special Chicken Biryani", price: 280, category: "Biryani", isVeg: false, spiceLevel: 2, description: "Premium house special biryani with rich spices and herbs." },
    { name: "Veg Dum Biryani", price: 200, category: "Biryani", isVeg: true, spiceLevel: 1, description: "Aromatic slow-cooked long grain rice with garden fresh vegetables." },
    { name: "Chilli Chicken Starter", price: 220, category: "Starters", isVeg: false, spiceLevel: 3, description: "Wok-tossed battered chicken with green chillies and bell peppers." },
    { name: "Paneer 65", price: 190, category: "Starters", isVeg: true, spiceLevel: 2, description: "Deep fried spicy cottage cheese cubes marinated in yogurt spices." },
    { name: "Chicken 65", price: 210, category: "Starters", isVeg: false, spiceLevel: 3, description: "Crispy fried chicken pieces tossed in curry leaves and spices." }
  ],
  "Githas Kitchen": [
    { name: "Egg Fried Rice", price: 130, category: "Fast Food", isVeg: false, spiceLevel: 1, description: "Wok-tossed rice with eggs, veggies, and Indo-Chinese spices." },
    { name: "Chicken Soft Noodles", price: 150, category: "Fast Food", isVeg: false, spiceLevel: 2, description: "Stir-fried noodles with chicken shreds and vegetables." },
    { name: "Veg Manchurian (Wet)", price: 120, category: "Fast Food", isVeg: true, spiceLevel: 2, description: "Deep-fried veg balls in a tangy, spicy soy gravy." },
    { name: "French Fries", price: 90, category: "Fast Food", isVeg: true, spiceLevel: 0, description: "Golden crispy salted potato fries served with ketchup." },
    { name: "Veg Cheese Burger", price: 110, category: "Fast Food", isVeg: true, spiceLevel: 0, description: "Crispy veg patty burger layered with cheese, onion, and tomato." }
  ],
};

const imagePool = [
  "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600",
  "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600",
  "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600",
  "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600",
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600",
];

const User = require("../models/User");

const defaultUsers = [
  {
    name: "Customer User",
    email: "user@example.com",
    password: "password123",
    phone: "9876543210",
    role: "customer",
    addresses: [
      {
        label: "Home",
        line1: "123 Main Street",
        line2: "Near Clock Tower",
        city: "Ongole",
        state: "Andhra Pradesh",
        pincode: "523001",
        isDefault: true,
      },
    ],
  },
  {
    name: "Admin User",
    email: "admin@example.com",
    password: "admin123",
    phone: "9998887770",
    role: "admin",
    addresses: [
      {
        label: "Office",
        line1: "456 HQ Tower",
        city: "Ongole",
        state: "Andhra Pradesh",
        pincode: "523001",
        isDefault: true,
      },
    ],
  },
];

const seed = async () => {
  // Seed Users if none exist
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    console.log("Seeding default user login details...");
    for (const u of defaultUsers) {
      await User.create(u);
      console.log(`  + User created: ${u.email} (${u.role})`);
    }
  }

  const count = await Restaurant.countDocuments();
  if (count > 0) {
    console.log("Database already contains restaurant data. Skipping seed.");
    return;
  }
  console.log("Seeding restaurants and menus...");
  for (const r of restaurants) {
    const created = await Restaurant.create(r);
    const items = menuByRestaurant[r.name].map((item, idx) => ({
      ...item,
      restaurant: created._id,
      image: imagePool[idx % imagePool.length],
    }));
    await MenuItem.insertMany(items);
    console.log(`  + ${created.name} (${items.length} items)`);
  }
  console.log("Seed complete.");
};

if (require.main === module) {
  const connectDB = require("../config/db");
  (async () => {
    await connectDB();
    await Restaurant.deleteMany({});
    await MenuItem.deleteMany({});
    await seed();
    await mongoose.connection.close();
    process.exit(0);
  })().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = seed;
