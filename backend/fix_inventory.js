const mongoose = require("mongoose");
require("dotenv").config();
const BloodInventory = require("./src/models/BloodInventory");

async function fixInventory() {
  const uri = process.env.MONGODB_URI;
  await mongoose.connect(uri);

  const allItems = await BloodInventory.find({});
  const map = new Map();

  for (let item of allItems) {
    const stdBg = item.bloodGroup.trim().toUpperCase();
    const stdLoc = item.location.trim().charAt(0).toUpperCase() + item.location.trim().slice(1).toLowerCase();
    
    const key = `${stdBg}-${stdLoc}`;
    
    if (map.has(key)) {
      const existing = map.get(key);
      existing.units += item.units;
      existing.toDelete.push(item._id);
    } else {
      map.set(key, {
        keepId: item._id,
        bloodGroup: stdBg,
        location: stdLoc,
        units: item.units,
        toDelete: []
      });
    }
  }

  for (const [key, data] of map.entries()) {
    // Delete the duplicates first to prevent unique index conflicts
    if (data.toDelete.length > 0) {
      await BloodInventory.deleteMany({ _id: { $in: data.toDelete } });
      console.log(`Merged ${data.toDelete.length} duplicates for ${key}.`);
    }

    // Update the record we keep to the standard casing
    await BloodInventory.findByIdAndUpdate(data.keepId, {
      bloodGroup: data.bloodGroup,
      location: data.location,
      units: data.units
    });
  }

  console.log("Inventory deduplication complete.");
  process.exit(0);
}

fixInventory().catch(console.error);
