const { connectDB } = require('./config/db');
const bcrypt = require('bcryptjs');

async function test() {
  try {
    const sequelizeInstance = await connectDB();
    const { User } = require('./models');
    const users = await User.findAll();
    
    const candidates = [
      'admin123',
      'buyer123',
      'seller123',
      'password123',
      'password',
      '123456',
      '12345678',
      'Ananthu@7736',
      'gananthuptm123',
      'gananthu',
      'smartestate'
    ];

    for (const u of users) {
      console.log(`\nUser: ${u.email} (Role: ${u.role}, Status: ${u.status})`);
      console.log(`Hash in DB: ${u.password}`);
      
      let matched = false;
      for (const cand of candidates) {
        if (await bcrypt.compare(cand, u.password)) {
          console.log(`  => Password matches candidate: "${cand}"`);
          matched = true;
          break;
        }
      }
      if (!matched) {
        console.log(`  => No candidate password matched!`);
      }
    }

  } catch (err) {
    console.error("Error:", err);
  } finally {
    process.exit(0);
  }
}

test();
