const fs = require('fs');

// Read the current data file
const dataFilePath = '/Users/ahmed/Documents/photoai-loveable/photo-ai/apps/web/data/photo-ideas-complete.ts';
const dataContent = fs.readFileSync(dataFilePath, 'utf8');

// Extract the data array from the TypeScript file
const arrayMatch = dataContent.match(/export const photoIdeas: PhotoIdea\[\] = (\[[\s\S]*?\]);/);
if (!arrayMatch) {
  console.log('❌ Could not extract photoIdeas array');
  process.exit(1);
}

let photoIdeas;
try {
  // Replace TypeScript syntax with JavaScript to parse
  const jsString = arrayMatch[1]
    .replace(/PhotoIdea\[\]/g, '')
    .replace(/export const photoIdeas: = /g, '');
  
  photoIdeas = eval('(' + jsString + ')');
} catch (error) {
  console.log('❌ Could not parse photoIdeas data:', error.message);
  process.exit(1);
}

console.log(`\n📊 PhotoAI Categories Analysis`);
console.log(`==================================`);
console.log(`Total categories: ${photoIdeas.length}`);

let issues = 0;
let fixed = 0;

// Check each category
const problemCategories = [];
const goodCategories = [];

photoIdeas.forEach(category => {
  const problems = [];
  
  // Check for generic descriptions
  if (category.description.includes('Explore creative photo opportunities with unique styling')) {
    problems.push('Generic description');
  }
  
  // Check for empty variations
  if (!category.variations || category.variations.length === 0) {
    problems.push('No variations');
  }
  
  // Check for truncated descriptions
  if (category.description.includes('...') && category.description.length < 50) {
    problems.push('Truncated description');
  }
  
  // Check for zero image count
  if (category.image_count === 0) {
    problems.push('Zero image count');
  }
  
  // Check for malformed variations
  const malformedVariations = category.variations ? category.variations.filter(v => v.includes('\\"')).length : 0;
  if (malformedVariations > 0) {
    problems.push(`${malformedVariations} malformed variations`);
  }
  
  if (problems.length > 0) {
    problemCategories.push({
      id: category.id,
      title: category.title,
      problems: problems
    });
    issues += problems.length;
  } else {
    goodCategories.push(category.id);
    fixed++;
  }
});

// Specific checks
const weddingCategory = photoIdeas.find(c => c.id === 'wedding');
if (weddingCategory) {
  if (weddingCategory.variations && weddingCategory.variations.length > 0) {
    console.log('✅ Wedding category has variations');
  } else {
    console.log('❌ Wedding category still has no variations');
    issues++;
  }
}

// Report results
console.log(`\n📈 Results:`);
console.log(`✅ Categories working properly: ${goodCategories.length}`);
console.log(`❌ Categories with issues: ${problemCategories.length}`);
console.log(`📊 Total issues found: ${issues}`);

if (problemCategories.length > 0) {
  console.log(`\n🔧 Categories that need fixing:`);
  problemCategories.slice(0, 10).forEach(cat => {
    console.log(`  • ${cat.title} (${cat.id}): ${cat.problems.join(', ')}`);
  });
  
  if (problemCategories.length > 10) {
    console.log(`  ... and ${problemCategories.length - 10} more`);
  }
} else {
  console.log(`\n🎉 All categories are properly configured!`);
}

// Check for specific working examples
const testCategories = ['linkedin-headshots', 'wedding', 'christmas', 'travel'];
console.log(`\n🧪 Spot checks on key categories:`);
testCategories.forEach(id => {
  const cat = photoIdeas.find(c => c.id === id);
  if (cat) {
    const hasDescription = cat.description && cat.description.length > 20 && !cat.description.includes('Explore creative photo opportunities with unique styling');
    const hasVariations = cat.variations && cat.variations.length > 0;
    const hasImageCount = cat.image_count > 0;
    
    console.log(`  ${cat.title}: ${hasDescription ? '✅' : '❌'} Desc ${hasVariations ? '✅' : '❌'} Vars ${hasImageCount ? '✅' : '❌'} Count`);
  }
});

console.log(`\n📊 Summary:`);
console.log(`• ${((goodCategories.length / photoIdeas.length) * 100).toFixed(1)}% of categories are fully functional`);
console.log(`• ${photoIdeas.reduce((sum, cat) => sum + (cat.variations ? cat.variations.length : 0), 0)} total variations across all categories`);
console.log(`• ${photoIdeas.reduce((sum, cat) => sum + cat.image_count, 0)} total images referenced`);

if (issues === 0) {
  console.log(`\n🚀 Your PhotoAI website is ready to go! All categories are properly configured.`);
} else {
  console.log(`\n⚠️  ${issues} issues need to be addressed for optimal functionality.`);
}
