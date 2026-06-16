const fs = require('fs');
const path = require('path');
const https = require('https');

const PRODUCTS_DIR = path.join(__dirname, 'public', 'products');

// Ensure public/products directory exists
if (!fs.existsSync(PRODUCTS_DIR)) {
  fs.mkdirSync(PRODUCTS_DIR, { recursive: true });
}

const images = {
  'cricket_bat_1.jpg': 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?q=80&w=600',
  'cricket_gear_1.jpg': 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?q=80&w=600',
  'cricket_pad_1.jpg': 'https://images.unsplash.com/photo-1544698310-74ea9d1c8258?q=80&w=600',
  'cricket_pitch_1.jpg': 'https://images.unsplash.com/photo-1593341606743-57b7a7263bba?q=80&w=600',
  'football_1.jpg': 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=600',
  'football_grass_1.jpg': 'https://images.unsplash.com/photo-1551958219-acbc608c6377?q=80&w=600',
  'football_field_1.jpg': 'https://images.unsplash.com/photo-1614632537190-23e414d4094a?q=80&w=600',
  'football_match_1.jpg': 'https://images.unsplash.com/photo-1579952365103-2db5d999098e?q=80&w=600',
  'basketball_1.jpg': 'https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=600',
  'basketball_court_1.jpg': 'https://images.unsplash.com/photo-1519766304817-4f37bda74a27?q=80&w=600',
  'basketball_hoop_1.jpg': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=600',
  'basketball_court_2.jpg': 'https://images.unsplash.com/photo-1518063319789-7217e6706b04?q=80&w=600',
  'shoe_red_1.jpg': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=600',
  'shoe_vibrant_1.jpg': 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=600',
  'shoe_green_1.jpg': 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?q=80&w=600',
  'shoe_white_1.jpg': 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?q=80&w=600',
  'shoe_casual_1.jpg': 'https://images.unsplash.com/photo-1539185441755-769473a23570?q=80&w=600',
  'shoe_trainer_1.jpg': 'https://images.unsplash.com/photo-1514989940723-e8e5163ccbe8?q=80&w=600',
  'shoe_blue_1.jpg': 'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?q=80&w=600',
  'shoe_retro_1.jpg': 'https://images.unsplash.com/photo-1512374382149-43345095a84f?q=80&w=600',
  'jersey_sport_1.jpg': 'https://images.unsplash.com/photo-1577223625856-758c127e1279?q=80&w=600',
  'jersey_dryfit_1.jpg': 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?q=80&w=600',
  'jersey_athlete_1.jpg': 'https://images.unsplash.com/photo-1580086319619-3ed498161c77?q=80&w=600',
  'jersey_active_1.jpg': 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=600',
  'jersey_training_1.jpg': 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?q=80&w=600',
};

const download = (url, dest) => {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to get '${url}' (Status Code: ${response.statusCode})`));
        return;
      }
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(dest, () => {}); // Delete the file on error
      reject(err);
    });
  });
};

async function downloadAll() {
  console.log('Starting image downloads to public/products...');
  const entries = Object.entries(images);
  for (let i = 0; i < entries.length; i++) {
    const [filename, url] = entries[i];
    const dest = path.join(PRODUCTS_DIR, filename);
    console.log(`[${i + 1}/${entries.length}] Downloading ${filename}...`);
    try {
      await download(url, dest);
    } catch (err) {
      console.error(`Failed to download ${filename}:`, err.message);
    }
  }
  console.log('All downloads completed!');
}

downloadAll();
