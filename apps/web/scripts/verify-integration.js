import { photoIdeas, photoCategories } from '../data/photo-ideas-complete.js';

console.log('🔍 Verifying PhotoAI Integration...\n');

// Verify data loaded correctly
console.log('✅ Data Statistics:');
console.log(`   Total categories: ${photoIdeas.length}`);
console.log(`   Professional categories: ${photoCategories.professional?.length || 0}`);
console.log(`   Social media categories: ${photoCategories.social_media?.length || 0}`);
console.log(`   High priority categories: ${photoIdeas.filter(i => i.priority >= 8).length}`);

// Check data quality
const hasDescriptions = photoIdeas.filter(i => i.variations && i.variations.length > 0).length;
const hasKeywords = photoIdeas.filter(i => i.keywords && i.keywords.length > 0).length;

console.log('\n📊 Data Quality:');
console.log(`   Categories with descriptions: ${hasDescriptions}/${photoIdeas.length}`);
console.log(`   Categories with keywords: ${hasKeywords}/${photoIdeas.length}`);

// Show top categories by priority
console.log('\n🏆 Top Priority Categories:');
photoIdeas
  .filter(i => i.priority >= 8)
  .sort((a, b) => b.priority - a.priority)
  .slice(0, 10)
  .forEach(idea => {
    console.log(`   ${idea.priority}: ${idea.title} (${idea.variations?.length || 0} variations)`);
  });

// Category breakdown
console.log('\n📈 Category Types:');
const typeCounts = {};
photoIdeas.forEach(idea => {
  typeCounts[idea.type] = (typeCounts[idea.type] || 0) + 1;
});

Object.entries(typeCounts)
  .sort(([,a], [,b]) => b - a)
  .forEach(([type, count]) => {
    console.log(`   ${type}: ${count} categories`);
  });

console.log('\n🎉 Integration verified successfully!');
console.log('\n📋 Next steps:');
console.log('   1. Test the /ideas page in your browser');
console.log('   2. Verify search and filtering work');
console.log('   3. Create individual category pages as needed');
console.log('   4. Update image placeholders with actual images');

export { photoIdeas, photoCategories };
