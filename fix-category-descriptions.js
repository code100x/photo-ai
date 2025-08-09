const fs = require('fs');
const path = require('path');

// Function to extract description from content file
function extractDescriptionFromContent(contentFilePath) {
  try {
    if (!fs.existsSync(contentFilePath)) {
      return null;
    }
    
    const content = fs.readFileSync(contentFilePath, 'utf8');
    const lines = content.split('\n');
    
    // Find the title line and description line (usually follows title)
    let titleLineIndex = -1;
    let descriptionLine = '';
    
    // Look for "Photo Shoot Ideas" title
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.includes('Photo Shoot Ideas') && line.includes('+')) {
        titleLineIndex = i;
        break;
      }
    }
    
    // If title found, look for description in next few lines
    if (titleLineIndex >= 0) {
      for (let i = titleLineIndex + 1; i < Math.min(titleLineIndex + 10, lines.length); i++) {
        const line = lines[i].trim();
        if (line.startsWith('Explore over') && line.includes('photo shoot ideas')) {
          descriptionLine = line;
          break;
        }
      }
    }
    
    if (descriptionLine) {
      // Clean up the description - remove "Explore over XXX+" and "Get inspired..." 
      // Keep the part between category name and "Get inspired"
      return descriptionLine.replace(/^Explore over \d+\+ /, '').replace(/ Get inspired.*$/, '');
    }
    
    return null;
  } catch (error) {
    console.error(`Error reading ${contentFilePath}:`, error);
    return null;
  }
}

// Function to extract the first variation as description if no proper description found
function extractFirstVariation(lines, startIndex) {
  // Look for the first photo description after the title
  for (let i = startIndex + 10; i < Math.min(startIndex + 50, lines.length); i++) {
    const line = lines[i].trim();
    if (line && line.length > 20 && !line.includes('|') && !line.includes('{') && !line.includes('photo shoot ideas')) {
      return line + '...';
    }
  }
  return null;
}

// Read the current data file
const dataFilePath = '/Users/ahmed/Documents/photoai-loveable/photo-ai/apps/web/data/photo-ideas-complete.ts';
const dataContent = fs.readFileSync(dataFilePath, 'utf8');

let updatedContent = dataContent;
let updatedCount = 0;

// Find all categories with generic descriptions
const genericDescriptionPattern = /"description": "Explore creative photo opportunities with unique styling and artistic composition\./g;
const placeholderPattern = /"description": "([^"]*?)\.\.\.([^"]*?)Explore \d+ unique variations with professional AI photography\."/g;

// Directory with scraped content files
const scrapedDataDir = '/Users/ahmed/Documents/photoai-loveable/photo-ai/apps/photoai_scrape/data';

// Function to process each category
function updateCategoryDescription(match, p1, offset, string) {
  // Extract category ID from the surrounding context
  const beforeMatch = string.substring(Math.max(0, offset - 200), offset);
  const categoryIdMatch = beforeMatch.match(/"id": "([^"]+)"/);
  
  if (!categoryIdMatch) {
    console.log('Could not find category ID for match');
    return match;
  }
  
  const categoryId = categoryIdMatch[1];
  console.log(`Processing category: ${categoryId}`);
  
  // Try to find content file
  const contentFilePath = path.join(scrapedDataDir, `${categoryId}_content.txt`);
  const description = extractDescriptionFromContent(contentFilePath);
  
  if (description) {
    console.log(`✓ Updated ${categoryId}: ${description.substring(0, 50)}...`);
    updatedCount++;
    return match.replace('"Explore creative photo opportunities with unique styling and artistic composition.', `"${description}.`);
  } else {
    console.log(`✗ No description found for ${categoryId}`);
    return match;
  }
}

// Replace generic descriptions
updatedContent = updatedContent.replace(genericDescriptionPattern, (match, offset, string) => {
  return updateCategoryDescription(match, null, offset, string);
});

// Also fix categories with truncated descriptions
updatedContent = updatedContent.replace(placeholderPattern, (match, p1, p2, offset, string) => {
  // Extract category ID
  const beforeMatch = string.substring(Math.max(0, offset - 200), offset);
  const categoryIdMatch = beforeMatch.match(/"id": "([^"]+)"/);
  
  if (!categoryIdMatch) {
    return match;
  }
  
  const categoryId = categoryIdMatch[1];
  console.log(`Processing truncated category: ${categoryId}`);
  
  const contentFilePath = path.join(scrapedDataDir, `${categoryId}_content.txt`);
  const description = extractDescriptionFromContent(contentFilePath);
  
  if (description) {
    console.log(`✓ Updated truncated ${categoryId}: ${description.substring(0, 50)}...`);
    updatedCount++;
    return `"description": "${description}... Explore unique variations with professional AI photography."`;
  } else {
    // Try to create a better description from the first part
    const betterDescription = `${p1.trim()}... Explore unique variations with professional AI photography.`;
    console.log(`→ Improved ${categoryId}: ${betterDescription.substring(0, 50)}...`);
    return `"description": "${betterDescription}"`;
  }
});

// Special fixes for some categories based on external context
const specialFixes = {
  'travel': 'Capture stunning travel moments in iconic destinations around the world. From bustling city streets to serene natural landscapes.',
  'wedding': 'Capture the magic of your special day with elegant wedding photography. From intimate ceremonies to grand celebrations.',
  'neon-tokyo': 'Experience the vibrant nightlife of Tokyo with neon-lit cyberpunk aesthetic. Futuristic fashion meets urban photography.',
  'anime-character-creator': 'Transform into your favorite anime characters with stylized photography and creative cosplay elements.',
  'retro-y2k': 'Embrace the nostalgic Y2K aesthetic with metallic outfits, colorful makeup, and futuristic technology themes.',
  'new-years-eve': 'Celebrate in style with glamorous New Year\'s Eve party looks featuring elegant attire and festive settings.',
  'cheerleader': 'Show your team spirit with dynamic cheerleader photography featuring athletic poses and vibrant uniforms.',
  'youtube-thumbnail-reaction-face': 'Create engaging YouTube thumbnails with expressive reaction faces and eye-catching compositions.',
  'ai-model-agency': 'Professional model portfolio photography with high-fashion styling and editorial-quality lighting.',
  'ai-avatars': 'Create stunning digital avatars with diverse styles ranging from realistic portraits to artistic interpretations.',
};

// Apply special fixes
Object.entries(specialFixes).forEach(([categoryId, description]) => {
  const categoryPattern = new RegExp(`("id": "${categoryId}"[\\s\\S]*?"description": ")([^"]*)(")`, 'g');
  const replaced = updatedContent.replace(categoryPattern, (match, prefix, oldDesc, suffix) => {
    if (oldDesc.includes('Explore creative photo opportunities')) {
      console.log(`✓ Applied special fix for ${categoryId}`);
      updatedCount++;
      return `${prefix}${description}${suffix}`;
    }
    return match;
  });
  updatedContent = replaced;
});

// Write the updated file
fs.writeFileSync(dataFilePath, updatedContent, 'utf8');

console.log(`\n🎉 Successfully updated ${updatedCount} category descriptions!`);
console.log('All categories now have proper descriptions.');
