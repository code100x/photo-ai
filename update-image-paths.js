const fs = require('fs');
const path = require('path');

// Function to extract image filename from PhotoAI URL
function extractImageFilename(url) {
  const match = url.match(/r2-us-west\.photoai\.com\/([^\/]+\.png)/);
  return match ? match[1] : null;
}

// Function to get image files for a category
function getCategoryImages(categoryId) {
  const filePath = path.join(__dirname, 'apps/photoai_scrape/data', `${categoryId}_images.txt`);
  
  if (!fs.existsSync(filePath)) {
    console.log(`No image file found for category: ${categoryId}`);
    return [];
  }
  
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const urls = content.split('\n')
      .filter(url => url.includes('r2-us-west.photoai.com'))
      .filter(url => url.includes('.png'));
    
    return urls.map(url => extractImageFilename(url)).filter(Boolean);
  } catch (error) {
    console.log(`Error reading images for ${categoryId}:`, error.message);
    return [];
  }
}

// Function to check if image exists in public folder
function imageExists(filename) {
  const imagePath = path.join(__dirname, 'apps/web/public', filename);
  return fs.existsSync(imagePath);
}

// Function to find first available image for category
function findCategoryImage(categoryId, imageFilenames) {
  for (const filename of imageFilenames) {
    if (imageExists(filename)) {
      return `/${filename}`;
    }
  }
  return null;
}

// Read the current photo ideas data
const photoIdeasPath = path.join(__dirname, 'apps/web/data/photo-ideas-complete.ts');
let content = fs.readFileSync(photoIdeasPath, 'utf8');

let updatedCount = 0;
let totalCategories = 0;

// Process each category by finding and replacing image paths directly in the content
const lines = content.split('\n');
let inPhotoIdeasSection = false;

console.log('Processing categories...');

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  
  // Check if we're entering the photoIdeas array
  if (line.includes('export const photoIdeas: PhotoIdea[] = [')) {
    inPhotoIdeasSection = true;
    continue;
  }
  
  // Check if we're exiting the photoIdeas array
  if (inPhotoIdeasSection && line.trim() === '];') {
    inPhotoIdeasSection = false;
    break;
  }
  
  // Process category entries
  if (inPhotoIdeasSection && line.includes('"id":')) {
    totalCategories++;
    const idMatch = line.match(/"id":\s*"([^"]+)"/);
    
    if (idMatch) {
      const categoryId = idMatch[1];
      const imageFilenames = getCategoryImages(categoryId);
      
      if (imageFilenames.length > 0) {
        const imagePath = findCategoryImage(categoryId, imageFilenames);
        
        if (imagePath) {
          // Look for the image line in the next few lines
          for (let j = i + 1; j < Math.min(i + 20, lines.length); j++) {
            if (lines[j].includes('"image":')) {
              lines[j] = lines[j].replace(
                /"image":\s*"[^"]+"/,
                `"image": "${imagePath}"`
              );
              updatedCount++;
              console.log(`✓ Updated ${categoryId}: ${imagePath}`);
              break;
            }
          }
        } else {
          console.log(`✗ No downloaded images found for ${categoryId} (${imageFilenames.length} URLs found)`);
        }
      } else {
        console.log(`✗ No image URLs found for ${categoryId}`);
      }
    }
  }
}

// Write the updated content back to the file
fs.writeFileSync(photoIdeasPath, lines.join('\n'));

console.log('\n' + '='.repeat(50));
console.log(`IMAGE PATH UPDATE COMPLETE`);
console.log(`=`.repeat(50));
console.log(`Total categories: ${totalCategories}`);
console.log(`Successfully updated: ${updatedCount}`);
console.log(`Failed to update: ${totalCategories - updatedCount}`);
console.log(`Success rate: ${((updatedCount / totalCategories) * 100).toFixed(1)}%`);
console.log('='.repeat(50));

if (updatedCount > 0) {
  console.log('\nThe photo ideas data has been updated with real image paths!');
  console.log('You can now view the categories with actual PhotoAI.com images on your website.');
} else {
  console.log('\nNo images were updated. Please check the image mapping files and downloaded images.');
}
