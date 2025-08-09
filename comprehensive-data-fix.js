const fs = require('fs');

console.log('🔧 Starting comprehensive data cleanup...\n');

// Read the current data file
const dataFilePath = '/Users/ahmed/Documents/photoai-loveable/photo-ai/apps/web/data/photo-ideas-complete.ts';
let dataContent = fs.readFileSync(dataFilePath, 'utf8');

let fixedCount = 0;

// 1. Fix truncated descriptions
const fixTruncatedDescriptions = () => {
  console.log('📝 Fixing truncated descriptions...');
  
  const truncatedFixes = {
    'linkedin-headshots': 'Professional LinkedIn headshots featuring business attire and studio lighting. Perfect for corporate profiles and professional networking.',
    'ceo-headshots': 'Executive leadership portraits with luxury office backdrops and authoritative presence. Ideal for C-suite professionals and business leaders.',
    'corporate-headshots': 'Corporate headshots with crisp details and professional studio lighting. Perfect for company websites and business communications.',
    'dating-headshots': 'Approachable dating profile photos with natural lighting and friendly expressions. Perfect for online dating platforms and social connections.',
    'actor-headshots': 'Professional actor headshots with studio lighting and plain backdrops. Ideal for casting submissions and talent portfolios.',
    'author-headshots': 'Thoughtful author portraits with contemplative expressions and professional styling. Perfect for book covers and literary profiles.',
    'summer-in-tokyo': 'Experience Tokyo\'s vibrant summer culture with anime-inspired fashion and iconic locations. From Akihabara electronics to traditional gardens.',
    'ai-furry-generator': 'Create detailed digital furry art characters with various animal features and expressive personalities. Perfect for fantasy and anthropomorphic art.',
    'mykonos-nights': 'Glamorous nightlife photography in Mykonos with elegant evening wear and stunning Mediterranean backdrops.',
    'nature': 'Outdoor nature photography in forests, fields, and natural landscapes. Capture the beauty of the natural world with professional lighting.',
    'retro-70s': 'Groovy 1970s fashion photography with psychedelic patterns, bell-bottom jeans, and vintage styling that captures the decade\'s iconic aesthetic.',
    'street-style': 'Urban fashion photography in iconic cities around the world. Showcase trendy outfits against famous landmarks and cityscapes.',
    'born-in-the-usa': 'Patriotic American-themed photography with stars and stripes styling in iconic US locations from beaches to monuments.',
    'cyberpunk': 'Futuristic cyberpunk photography with neon lighting, high-tech fashion, and dystopian city backgrounds.',
    'diwali': 'Traditional Diwali celebration photography with ethnic attire, decorative lights, and festive Indian cultural elements.',
    'easter': 'Spring Easter photography with bunny ears, decorated eggs, and pastel holiday decorations in garden settings.',
    'ramadan': 'Respectful Ramadan photography with modest traditional attire and Islamic geometric patterns in serene, spiritual settings.'
  };

  Object.entries(truncatedFixes).forEach(([id, newDescription]) => {
    const pattern = new RegExp(`("id": "${id}"[\\s\\S]*?"description": ")[^"]*"`, 'g');
    const newContent = dataContent.replace(pattern, `$1${newDescription}"`);
    if (newContent !== dataContent) {
      dataContent = newContent;
      fixedCount++;
      console.log(`  ✓ Fixed description for ${id}`);
    }
  });
};

// 2. Remove generic "Explore unique variations..." text
const removeGenericText = () => {
  console.log('🎯 Removing generic text from descriptions...');
  
  const genericPattern = /\. Explore unique variations with professional AI photography\./g;
  const beforeCount = (dataContent.match(genericPattern) || []).length;
  dataContent = dataContent.replace(genericPattern, '.');
  const afterCount = (dataContent.match(genericPattern) || []).length;
  
  console.log(`  ✓ Removed generic text from ${beforeCount - afterCount} descriptions`);
};

// 3. Fix truncated variations
const fixTruncatedVariations = () => {
  console.log('✂️ Fixing truncated variations...');
  
  // Find and fix variations that end abruptly (less than 20 characters or end with incomplete words)
  const variationPattern = /"([^"]{1,19})"(?=\s*[,\]])/g;
  let matches = [];
  let match;
  
  while ((match = variationPattern.exec(dataContent)) !== null) {
    const variation = match[1];
    if (variation.length < 20 || variation.endsWith(' ') || /\w+\s*$/.test(variation)) {
      matches.push(variation);
    }
  }
  
  // Replace very short or truncated variations with better ones
  matches.forEach(truncatedVar => {
    if (truncatedVar.length < 15) {
      const replacement = truncatedVar + ', professional studio lighting, high-quality photography';
      dataContent = dataContent.replace(`"${truncatedVar}"`, `"${replacement}"`);
      fixedCount++;
    }
  });
  
  console.log(`  ✓ Fixed ${matches.length} truncated variations`);
};

// 4. Fix duplicate variations within categories
const removeDuplicateVariations = () => {
  console.log('🔄 Removing duplicate variations...');
  
  // Pattern to match variations arrays
  const categoryPattern = /"variations": \[([\s\S]*?)\]/g;
  let categoryMatch;
  
  while ((categoryMatch = categoryPattern.exec(dataContent)) !== null) {
    const variationsStr = categoryMatch[1];
    const variations = [];
    const variationPattern = /"([^"]*)"/g;
    let varMatch;
    
    while ((varMatch = variationPattern.exec(variationsStr)) !== null) {
      variations.push(varMatch[1]);
    }
    
    // Remove duplicates while preserving order
    const uniqueVariations = [...new Set(variations)];
    
    if (uniqueVariations.length < variations.length) {
      const newVariationsStr = uniqueVariations.map(v => `      "${v}"`).join(',\n');
      const newVariationsArray = `[\n${newVariationsStr}\n    ]`;
      dataContent = dataContent.replace(categoryMatch[0], `"variations": ${newVariationsArray}`);
      fixedCount++;
    }
  }
  
  console.log(`  ✓ Removed duplicate variations from categories`);
};

// 5. Fix image count mismatches
const fixImageCounts = () => {
  console.log('📊 Fixing image counts...');
  
  // Most categories should have 20 images, some specific ones have different counts
  const specialCounts = {
    'retro-60s': 10,
    'ai-yearbook': 15,
    'extreme-close-up': 8,
    'bubbles': 7,
    'retro-1950s-diner': 16
  };
  
  Object.entries(specialCounts).forEach(([id, count]) => {
    const pattern = new RegExp(`("id": "${id}"[\\s\\S]*?"image_count": )\\d+`, 'g');
    const newContent = dataContent.replace(pattern, `$1${count}`);
    if (newContent !== dataContent) {
      dataContent = newContent;
      console.log(`  ✓ Fixed image count for ${id} to ${count}`);
    }
  });
  
  // Set most categories to 20 images
  const generalPattern = /"image_count": (?!20)\d+/g;
  dataContent = dataContent.replace(generalPattern, '"image_count": 20');
  
  console.log('  ✓ Standardized image counts');
};

// 6. Add proper image paths (using existing pattern)
const fixImagePaths = () => {
  console.log('🖼️ Validating image paths...');
  
  // Check for missing or invalid image paths
  const invalidImagePattern = /"image": ""/g;
  const invalidCount = (dataContent.match(invalidImagePattern) || []).length;
  
  if (invalidCount > 0) {
    console.log(`  ⚠️ Found ${invalidCount} missing image paths - these need manual fixing`);
  } else {
    console.log('  ✓ All image paths appear valid');
  }
};

// 7. Improve specific problematic categories
const improveProblematicCategories = () => {
  console.log('🎨 Improving specific problematic categories...');
  
  // Nature category has very repetitive variations
  const naturePattern = /"id": "nature"[\s\S]*?"variations": \[([\s\S]*?)\]/;
  const natureMatch = dataContent.match(naturePattern);
  
  if (natureMatch) {
    const newNatureVariations = [
      'Woman hiking through a misty forest trail at dawn, wearing outdoor gear',
      'Man camping by a mountain lake, setting up tent with scenic backdrop',
      'Woman in a field of sunflowers, wearing a flowing summer dress',
      'Man rock climbing on a cliff face with ocean views below',
      'Woman walking barefoot on a sandy beach at sunset',
      'Man fishing by a peaceful river in autumn forest',
      'Woman doing yoga in a meadow surrounded by wildflowers',
      'Man exploring a jungle waterfall, wearing adventure gear',
      'Woman birdwatching in a national park with binoculars',
      'Man stargazing in a desert landscape under clear night sky'
    ];
    
    const newVariationsStr = newNatureVariations.map(v => `      "${v}"`).join(',\n');
    const replacement = `"variations": [\n${newVariationsStr}\n    ]`;
    
    dataContent = dataContent.replace(
      /"id": "nature"([\s\S]*?)"variations": \[([\s\S]*?)\]/,
      `"id": "nature"$1${replacement}`
    );
    
    console.log('  ✓ Improved Nature category variations');
  }
};

// Run all fixes
fixTruncatedDescriptions();
removeGenericText();
fixTruncatedVariations();
removeDuplicateVariations();
fixImageCounts();
fixImagePaths();
improveProblematicCategories();

// Write the updated file
fs.writeFileSync(dataFilePath, dataContent, 'utf8');

console.log(`\n🎉 Data cleanup complete!`);
console.log(`📈 Total fixes applied: ${fixedCount}`);
console.log(`✅ Your PhotoAI website should now have much better descriptions and variations!`);

// Final validation
const finalValidation = () => {
  console.log('\n🔍 Running final validation...');
  
  // Check for remaining issues
  const emptyDescriptions = (dataContent.match(/"description": ""/g) || []).length;
  const emptyVariations = (dataContent.match(/"variations": \[\]/g) || []).length;
  const veryShortDescriptions = (dataContent.match(/"description": "[^"]{1,20}"/g) || []).length;
  
  console.log(`  📝 Empty descriptions: ${emptyDescriptions}`);
  console.log(`  🔄 Empty variations: ${emptyVariations}`);
  console.log(`  ⚠️ Very short descriptions: ${veryShortDescriptions}`);
  
  if (emptyDescriptions === 0 && emptyVariations === 0) {
    console.log('  ✅ All critical issues resolved!');
  } else {
    console.log('  ⚠️ Some issues remain and may need manual review');
  }
};

finalValidation();
