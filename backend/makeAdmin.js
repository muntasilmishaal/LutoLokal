require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const [name, email, password] = process.argv.slice(2);

(async () => {
  try {
    if (!name || !email || !password) {
      console.log('Usage: node makeAdmin.js "Name" email password');
      return;
    }
    await mongoose.connect(process.env.MONGO_URI);
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      { name, password: hashed, role: 'admin' },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    console.log(`Admin ready: ${user.email}`);
  } catch (err) {
    console.error(err.message);
  } finally {
    await mongoose.disconnect();
  }
})();