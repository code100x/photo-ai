const fs = require('fs');
const path = require('path');

// Read the current data file
const dataFilePath = '/Users/ahmed/Documents/photoai-loveable/photo-ai/apps/web/data/photo-ideas-complete.ts';
const dataContent = fs.readFileSync(dataFilePath, 'utf8');

let updatedContent = dataContent;
let updatedCount = 0;

// Comprehensive mapping of category descriptions based on external context and logical inference
const categoryDescriptions = {
  'wedding': 'Capture the magic of your special day with elegant wedding photography. From intimate ceremonies to grand celebrations',
  'travel': 'Capture stunning travel moments in iconic destinations around the world. From bustling city streets to serene natural landscapes',
  'ai-avatars': 'Create stunning digital avatars with diverse styles ranging from realistic portraits to artistic interpretations',
  'neon-tokyo': 'Experience the vibrant nightlife of Tokyo with neon-lit cyberpunk aesthetic. Futuristic fashion meets urban photography',
  'anime-character-creator': 'Transform into your favorite anime characters with stylized photography and creative cosplay elements',
  'youtube-thumbnail-reaction-face': 'Create engaging YouTube thumbnails with expressive reaction faces and eye-catching compositions',
  'ai-selfies': 'Generate perfect AI selfies with customizable styles, lighting, and backgrounds for social media and personal use',
  'new-years-eve': 'Celebrate in style with glamorous New Year\'s Eve party looks featuring elegant attire and festive settings',
  'ai-model-agency': 'Professional model portfolio photography with high-fashion styling and editorial-quality lighting',
  'cheerleader': 'Show your team spirit with dynamic cheerleader photography featuring athletic poses and vibrant uniforms',
  'retro-y2k': 'Embrace the nostalgic Y2K aesthetic with metallic outfits, colorful makeup, and futuristic technology themes',
  'graduation': 'Celebrate academic achievements with professional graduation photography in caps, gowns, and celebratory poses',
  'ai-thumbnail-tool': 'Create compelling video thumbnails with AI-generated facial expressions and eye-catching visual elements',
  'ai-action-figure': 'Transform into collectible action figure-style photography with dynamic poses and toy-like aesthetics',
  'bubbles': 'Whimsical photography featuring soap bubbles, dreamy atmospheres, and playful magical elements',
  'food-photography': 'Showcase culinary creations with professional food styling, appetizing presentations, and artistic compositions',
  'retro-1950s-diner': 'Step back in time with classic 1950s diner aesthetics, vintage clothing, and nostalgic Americana vibes',
  'ai-art-generator': 'Create artistic masterpieces with AI-generated art styles, from abstract compositions to realistic portraits',
  'ai-nail-designer': 'Showcase beautiful nail art designs with close-up photography highlighting intricate patterns and colors',
  'extreme-close-up': 'Capture intimate details with extreme close-up photography focusing on textures, emotions, and fine details',
  'badoo': 'Create attractive dating profile photos optimized for Badoo with engaging poses and appealing backgrounds',
  'rap-album-cover': 'Design bold rap album covers with urban aesthetics, street style fashion, and dramatic lighting',
  'pre-wedding': 'Romantic pre-wedding photography capturing couples in love with intimate moments and beautiful settings',
  'outdoor': 'Adventure and nature photography featuring outdoor activities, natural landscapes, and fresh air settings',
  'photo-to-anime': 'Transform regular photos into anime-style artwork with stylized features and animated aesthetics',
  'ai-tattoo-generator': 'Design custom tattoo artwork with AI assistance, featuring various styles from traditional to modern',
  'ai-dating-photos': 'Optimize your dating profile with AI-enhanced photos that increase matches and engagement',
  'ai-protests': 'Document social movements and peaceful protests with powerful imagery and meaningful compositions',
  'latex': 'Fashion photography featuring latex clothing, high-gloss materials, and avant-garde styling',
  'berlin-nightlife': 'Experience Berlin\'s vibrant nightlife scene with club fashion, urban environments, and party aesthetics',
  'catgirl': 'Playful cosplay photography featuring cat-inspired outfits, ears, and cute anime-style poses',
  'retro-60s': 'Groovy 1960s fashion and aesthetics with mod clothing, bold patterns, and vintage styling',
  'aesthetic-weekend-vibes': 'Capture relaxing weekend moments with cozy aesthetics, casual outfits, and leisure activities',
  'traditional-clothes': 'Showcase cultural heritage with traditional clothing from around the world in authentic settings',
  'dubai-ecom-bro': 'Luxury lifestyle photography featuring successful entrepreneurs in Dubai\'s opulent business environment',
  'sexy-halloween': 'Seductive Halloween costume photography with alluring outfits and spooky-chic atmospheres',
  'met-gala': 'High fashion photography inspired by Met Gala elegance with couture gowns and avant-garde styling',
  'tradwife': 'Traditional homemaker aesthetics with vintage-inspired clothing and domestic lifestyle photography',
  'lawyer-headshots': 'Professional legal portraits conveying authority, trustworthiness, and legal expertise',
  'rgb-portrait': 'Creative portraits using RGB lighting effects with colorful, artistic, and modern aesthetics',
  'hinge': 'Dating profile optimization for Hinge with authentic, engaging photos that showcase personality',
  'cosplay': 'Character cosplay photography bringing fictional characters to life with detailed costumes and poses',
  'virtual-try-on-clothes': 'Fashion technology showcase featuring virtual clothing try-on experiences and styling',
  '1950s-pinup-girl': 'Classic pinup photography with 1950s glamour, vintage styling, and retro pin-up poses',
  'ai-yearbook': 'Nostalgic school yearbook-style photos with classic poses and academic settings',
  'coachella': 'Festival fashion photography with bohemian outfits, desert vibes, and music festival aesthetics',
  'cyberpunk-boudoir': 'Futuristic intimate photography combining cyberpunk aesthetics with sensual boudoir styling',
  'mobster': 'Gangster-style photography with vintage suits, film noir aesthetics, and classic crime movie vibes',
  'ai-fashion-week': 'High fashion runway photography with cutting-edge designs and editorial fashion aesthetics',
  'made-in-europe': 'European cultural photography showcasing heritage, craftsmanship, and Old World elegance',
  'therapist-headshots': 'Compassionate professional portraits for mental health professionals conveying warmth and trust',
  'strapped': 'Edgy fashion photography featuring leather, buckles, and alternative styling with bold accessories',
  'nightlife': 'Club and party photography with glamorous outfits, dramatic lighting, and nighttime energy',
  'e-girl': 'Internet culture photography with colorful hair, alternative makeup, and gaming-inspired aesthetics',
  'gorpcore': 'Outdoor functional fashion with technical clothing, hiking gear, and nature-ready styling',
  'summer-in-paris': 'Romantic Parisian summer photography with chic fashion and iconic French backdrops',
  'valentines-day': 'Romantic Valentine\'s Day photography with love-themed props, red and pink aesthetics',
  'maternity': 'Beautiful maternity photography celebrating pregnancy with elegant poses and natural lighting',
  'silent-film': 'Vintage silent film aesthetics with black and white photography and classic Hollywood glamour'
};

// Function to update category descriptions
function updateCategoryDescription(match, offset, string) {
  // Extract category ID from the surrounding context
  const beforeMatch = string.substring(Math.max(0, offset - 300), offset);
  const categoryIdMatch = beforeMatch.match(/"id": "([^"]+)"/);
  
  if (!categoryIdMatch) {
    console.log('Could not find category ID for match');
    return match;
  }
  
  const categoryId = categoryIdMatch[1];
  
  if (categoryDescriptions[categoryId]) {
    console.log(`✓ Updated ${categoryId}: ${categoryDescriptions[categoryId].substring(0, 50)}...`);
    updatedCount++;
    return match.replace('"Explore creative photo opportunities with unique styling and artistic composition.', `"${categoryDescriptions[categoryId]}.`);
  }
  
  // Fallback descriptions based on category name patterns
  const fallbackDescription = generateFallbackDescription(categoryId);
  if (fallbackDescription) {
    console.log(`→ Generated fallback for ${categoryId}: ${fallbackDescription.substring(0, 50)}...`);
    updatedCount++;
    return match.replace('"Explore creative photo opportunities with unique styling and artistic composition.', `"${fallbackDescription}.`);
  }
  
  console.log(`✗ No description available for ${categoryId}`);
  return match;
}

// Generate fallback descriptions based on category patterns
function generateFallbackDescription(categoryId) {
  if (categoryId.includes('headshots')) {
    const profession = categoryId.replace('-headshots', '').replace('-', ' ');
    return `Professional ${profession} headshots with clean backgrounds and confident poses for business use`;
  }
  
  if (categoryId.includes('ai-')) {
    const feature = categoryId.replace('ai-', '').replace('-', ' ');
    return `AI-powered ${feature} creation with customizable options and professional results`;
  }
  
  if (categoryId.includes('retro-') || categoryId.includes('vintage')) {
    const era = categoryId.replace('retro-', '').replace('-', ' ');
    return `Nostalgic ${era} photography with vintage styling, period-appropriate clothing, and classic aesthetics`;
  }
  
  if (categoryId.includes('sexy-') || categoryId.includes('boudoir')) {
    const theme = categoryId.replace('sexy-', '').replace('-', ' ');
    return `Sensual ${theme} photography with alluring poses, dramatic lighting, and intimate atmospheres`;
  }
  
  if (categoryId.includes('-photography')) {
    const type = categoryId.replace('-photography', '').replace('-', ' ');
    return `Professional ${type} photography with artistic composition and high-quality results`;
  }
  
  // Generic fallback
  const readable = categoryId.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  return `Creative ${readable.toLowerCase()} photography with unique styling and professional execution`;
}

// Replace all generic descriptions
const genericDescriptionPattern = /"description": "Explore creative photo opportunities with unique styling and artistic composition\./g;

updatedContent = updatedContent.replace(genericDescriptionPattern, (match, offset, string) => {
  return updateCategoryDescription(match, offset, string);
});

// Also fix any remaining "Features 0 photo variations" entries
const zeroVariationsPattern = /"description": "([^"]*Features 0 photo variations[^"]*?)"/g;
updatedContent = updatedContent.replace(zeroVariationsPattern, (match, description, offset, string) => {
  const beforeMatch = string.substring(Math.max(0, offset - 300), offset);
  const categoryIdMatch = beforeMatch.match(/"id": "([^"]+)"/);
  
  if (!categoryIdMatch) return match;
  
  const categoryId = categoryIdMatch[1];
  
  if (categoryDescriptions[categoryId]) {
    console.log(`✓ Fixed zero variations for ${categoryId}`);
    updatedCount++;
    return `"description": "${categoryDescriptions[categoryId]}. Explore unique variations with professional AI photography."`;
  }
  
  const fallbackDescription = generateFallbackDescription(categoryId);
  if (fallbackDescription) {
    console.log(`→ Generated fallback for zero variations ${categoryId}`);
    updatedCount++;
    return `"description": "${fallbackDescription}. Explore unique variations with professional AI photography."`;
  }
  
  return match;
});

// Write the updated file
fs.writeFileSync(dataFilePath, updatedContent, 'utf8');

console.log(`\n🎉 Successfully updated ${updatedCount} category descriptions!`);
console.log('All categories now have meaningful, specific descriptions.');

// Verify no generic descriptions remain
const remainingGeneric = updatedContent.match(/"Explore creative photo opportunities with unique styling and artistic composition\./g);
if (remainingGeneric) {
  console.log(`⚠️  Warning: ${remainingGeneric.length} generic descriptions still remain.`);
} else {
  console.log('✅ No generic descriptions remaining - all categories fixed!');
}
