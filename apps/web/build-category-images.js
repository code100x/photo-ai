#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read all category image mapping files
const scrapeDataDir = '/Users/ahmed/Documents/photoai-loveable/photo-ai/apps/photoai_scrape/data';
const publicDir = './public';

function getCategoryImages() {
  const categoryImages = {};
  
  // Get all *_images.txt files
  const files = fs.readdirSync(scrapeDataDir).filter(file => file.endsWith('_images.txt'));
  
  files.forEach(file => {
    const categoryId = file.replace('_images.txt', '');
    const filePath = path.join(scrapeDataDir, file);
    
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const lines = content.split('\n').filter(line => line.trim());
      
      // Extract image filenames from URLs
      const images = lines
        .filter(line => !line.includes('noscript.gif')) // Filter out invalid images
        .map(line => {
          // Extract filename from URL like: https://photoai.com/cdn-cgi/image/...filename.png
          const match = line.match(/([^\/]+\.png)$/);
          return match ? `/${match[1]}` : null;
        })
        .filter(img => {
          if (!img) return false;
          // Check if the image actually exists in public directory
          const imagePath = path.join(publicDir, img);
          return fs.existsSync(imagePath);
        });
      
      if (images.length > 0) {
        categoryImages[categoryId] = images;
        console.log(`✓ ${categoryId}: ${images.length} images`);
      } else {
        console.log(`⚠ ${categoryId}: No valid images found`);
      }
    } catch (error) {
      console.error(`Error reading ${file}:`, error.message);
    }
  });
  
  return categoryImages;
}

// Build the mapping
console.log('Building category image mappings...');
const categoryImages = getCategoryImages();

// Generate TypeScript file
const tsContent = `// Category-specific image mappings
// Generated automatically from scraped data

export interface CategoryImages {
  [categoryId: string]: string[];
}

export const categoryImages: CategoryImages = ${JSON.stringify(categoryImages, null, 2)};

// Helper function to get images for a category
export function getCategoryImages(categoryId: string, count: number = 8): string[] {
  const images = categoryImages[categoryId] || [];
  if (images.length === 0) {
    // Fallback to a default set if no specific images
    return [
      "/1738431216-e52b1f41399e93872c821558f5281944-3.png",
      "/1747259557-9cc03b3d69dbb3b167644821c6c1c55d-1.png",
      "/1743594272-6f6437482200e6c02e863f52f52140d9-4.png",
      "/1743545828-fbaaa7611b84eb1f55489a2f0d6dabc0-1.png"
    ].slice(0, count);
  }
  
  // Return up to 'count' images, cycling through if needed
  const result = [];
  for (let i = 0; i < count; i++) {
    result.push(images[i % images.length]);
  }
  return result;
}
`;

// Write to data directory
const outputPath = './data/category-images.ts';
fs.writeFileSync(outputPath, tsContent);

console.log(`\n✅ Generated ${outputPath}`);
console.log(`📊 Total categories with images: ${Object.keys(categoryImages).length}`);
console.log('📁 Categories with most images:');

Object.entries(categoryImages)
  .sort((a, b) => b[1].length - a[1].length)
  .slice(0, 10)
  .forEach(([category, images]) => {
    console.log(`   ${category}: ${images.length} images`);
  });
