const fs = require('fs');
const path = require('path');

const srcDir = path.resolve(__dirname, '..', '..', 'src');
const distDir = path.resolve(__dirname, '..', '..', 'dist');

if (!fs.existsSync(srcDir)) {
  console.error('Source directory not found:', srcDir);
  process.exit(1);
}

try {
  if (fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true, force: true });
  }
  fs.mkdirSync(distDir, { recursive: true });
  fs.cpSync(srcDir, distDir, { recursive: true });
  console.log('✅ Copied source files to dist');
} catch (error) {
  console.error('❌ Failed to build dist:', error);
  process.exit(1);
}
