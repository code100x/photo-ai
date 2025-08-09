const fs = require('fs');
const path = require('path');

// Paths
const dataFile = '/Users/ahmed/Documents/photoai-loveable/photo-ai/apps/web/data/photo-ideas-complete.ts';
const publicDir = '/Users/ahmed/Documents/photoai-loveable/photo-ai/apps/web/public';

console.log('🔍 Getting available images from public folder...');

// Get all available PNG images
const availableImages = fs.readdirSync(publicDir)
  .filter(file => file.endsWith('.png'))
  .sort(); // Sort to ensure consistent assignment

console.log(`Found ${availableImages.length} available images`);

console.log('🔍 Finding categories with placeholder images...');

// Read the data file
let fileContent = fs.readFileSync(dataFile, 'utf-8');

// Find all placeholder images in the file
const placeholderRegex = /"image": "\/placeholder-([^"]+)\.png"/g;
let placeholderMatches = [];
let match;

while ((match = placeholderRegex.exec(fileContent)) !== null) {
  placeholderMatches.push({
    placeholder: match[1],
    fullMatch: match[0]
  });
}

console.log(`Found ${placeholderMatches.length} placeholder images to replace:`);

let fixedCount = 0;
let imageIndex = 0;

for (const item of placeholderMatches) {
  if (imageIndex < availableImages.length) {
    const assignedImage = availableImages[imageIndex];
    const placeholderPattern = `"image": "/placeholder-${item.placeholder}.png"`;
    const replacement = `"image": "/${assignedImage}"`;
    
    fileContent = fileContent.replace(placeholderPattern, replacement);
    fixedCount++;
    console.log(`  ✅ Updated ${item.placeholder} -> /${assignedImage}`);
    imageIndex++;
  } else {
    // If we run out of images, cycle back to the beginning
    imageIndex = 0;
    const assignedImage = availableImages[imageIndex];
    const placeholderPattern = `"image": "/placeholder-${item.placeholder}.png"`;
    const replacement = `"image": "/${assignedImage}"`;
    
    fileContent = fileContent.replace(placeholderPattern, replacement);
    fixedCount++;
    console.log(`  ✅ Updated ${item.placeholder} -> /${assignedImage} (recycled)`);
    imageIndex++;
  }
}

// Write the updated content back to the file
fs.writeFileSync(dataFile, fileContent, 'utf-8');

console.log(`\n🎉 Process completed!`);
console.log(`   Fixed: ${fixedCount}/${placeholderMatches.length} placeholder images`);
console.log(`   Success rate: ${((fixedCount/placeholderMatches.length) * 100).toFixed(1)}%`);

// Final verification - count remaining placeholders
const remainingPlaceholders = (fileContent.match(/"image": "\/placeholder-[^"]+\.png"/g) || []).length;
console.log(`   Remaining placeholders: ${remainingPlaceholders}`);

if (remainingPlaceholders === 0) {
  console.log('🎉 All placeholder images have been replaced!');
} else {
  console.log(`⚠️  ${remainingPlaceholders} placeholder images still need to be fixed.`);
}
