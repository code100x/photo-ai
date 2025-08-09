const fs = require('fs');
const path = require('path');

// Paths
const dataFile = '/Users/ahmed/Documents/photoai-loveable/photo-ai/apps/web/data/photo-ideas-complete.ts';
const imageMapDir = '/Users/ahmed/Documents/photoai-loveable/photo-ai/apps/photoai_scrape/data';
const publicDir = '/Users/ahmed/Documents/photoai-loveable/photo-ai/apps/web/public';

// Helper function to convert title to category ID
function titleToId(title) {
  return title.toLowerCase()
    .replace(/[^a-z0-9\s]/g, '') // Remove special characters except spaces
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .trim();
}

// Helper function to extract filename from URL
function extractFilename(url) {
  // Handle resizeapi URLs by extracting the original filename
  if (url.includes('resizeapi.com') && url.includes('r2-us-west.photoai.com')) {
    const match = url.match(/r2-us-west\.photoai\.com\/([^"]+\.png)/);
    if (match) {
      return match[1];
    }
  }
  // Fallback to regular URL parsing
  return url.split('/').pop().split('?')[0];
}

console.log('🔍 Finding categories with placeholder images...');

// Read the data file
let fileContent = fs.readFileSync(dataFile, 'utf-8');

// Find all placeholder images in the file
const placeholderRegex = /"image": "\/placeholder-([^"]+)\.png"/g;
let placeholderMatches = [];
let match;

while ((match = placeholderRegex.exec(fileContent)) !== null) {
  placeholderMatches.push(match[1]);
}

console.log(`Found ${placeholderMatches.length} placeholder images to replace:`);
placeholderMatches.forEach(placeholder => console.log(`  - ${placeholder}`));

let fixedCount = 0;
let totalCount = placeholderMatches.length;

for (const placeholder of placeholderMatches) {
  const categoryId = placeholder;
  const imageMapFile = path.join(imageMapDir, `${categoryId}_images.txt`);
  
  if (fs.existsSync(imageMapFile)) {
    console.log(`\n📂 Processing ${categoryId}...`);
    
    try {
      const imageUrls = fs.readFileSync(imageMapFile, 'utf-8')
        .split('\n')
        .filter(line => line.trim())
        .map(line => line.trim())
        .filter(url => !url.includes('noscript.gif')); // Skip noscript.gif
      
      if (imageUrls.length > 0) {
        // Get the first real image URL
        const firstImageUrl = imageUrls[0];
        const filename = extractFilename(firstImageUrl);
        const imagePath = path.join(publicDir, filename);
        
        if (fs.existsSync(imagePath)) {
          // Replace placeholder with actual image
          const placeholderPattern = `"image": "/placeholder-${placeholder}.png"`;
          const replacement = `"image": "/${filename}"`;
          
          if (fileContent.includes(placeholderPattern)) {
            fileContent = fileContent.replace(placeholderPattern, replacement);
            fixedCount++;
            console.log(`  ✅ Updated ${categoryId} -> /${filename}`);
          } else {
            console.log(`  ❌ Pattern not found for ${categoryId}`);
          }
        } else {
          console.log(`  ❌ Image file not found: ${filename}`);
        }
      } else {
        console.log(`  ❌ No image URLs found in ${categoryId}_images.txt`);
      }
    } catch (error) {
      console.log(`  ❌ Error processing ${categoryId}: ${error.message}`);
    }
  } else {
    console.log(`\n❌ No image mapping file found for ${categoryId}`);
  }
}

// Write the updated content back to the file
fs.writeFileSync(dataFile, fileContent, 'utf-8');

console.log(`\n🎉 Process completed!`);
console.log(`   Fixed: ${fixedCount}/${totalCount} placeholder images`);
console.log(`   Success rate: ${((fixedCount/totalCount) * 100).toFixed(1)}%`);

// Final verification - count remaining placeholders
const remainingPlaceholders = (fileContent.match(/"image": "\/placeholder-[^"]+\.png"/g) || []).length;
console.log(`   Remaining placeholders: ${remainingPlaceholders}`);

if (remainingPlaceholders === 0) {
  console.log('🎉 All placeholder images have been replaced!');
} else {
  console.log(`⚠️  ${remainingPlaceholders} placeholder images still need to be fixed.`);
}
