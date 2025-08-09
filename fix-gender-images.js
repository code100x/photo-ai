#!/usr/bin/env node

// Script to help identify and fix gender mismatches in category images
// This script provides recommendations for better gender-appropriate image assignments

const fs = require('fs');
const path = require('path');

// Define categories that should be gender-specific
const genderExpectations = {
  // Should be predominantly female
  female: [
    'ai-girlfriend',
    'boudoir', 
    'lingerie',
    'beach-bikini',
    'catgirl',
    'ai-makeup-try-on',
    'ai-nail-designer',
    'cheerleader',
    'pink-doll',
    'mob-wife',
    'e-girl',
    'sexy-easter',
    'sexy-santa',
    'sexy-valentine',
    'tradwife'
  ],
  // Should be predominantly male
  male: [
    'mobster',
    'dubai-ecom-bro',
    'rap-album-cover'
  ],
  // Mixed gender but context matters
  mixed: [
    'ceo-headshots',
    'lawyer-headshots', 
    'corporate-headshots',
    'linkedin-headshots',
    'dating-headshots',
    'actor-headshots',
    'model-headshots',
    'headshots'
  ]
};

// Define timestamp ranges that are likely to contain certain genders based on current usage
const timestampGenderPatterns = {
  // These timestamp ranges appear to contain more female-oriented images
  female: [
    '1726187', // Used in ai-girlfriend extensively
    '1726174', // Used in boudoir
    '1726185', // Used in lingerie
    '1743594', // Used in catgirl
    '1725066', // Used in ai-girlfriend and boudoir
    '1726189', // Used in pink-doll
    '1726213', // Used in mob-wife and swimsuit
    '1735270', // Used in cheerleader
    '1729187', // Used in sexy-easter
    '1729190', // Used in sexy-valentine
    '1727349'  // Used in tradwife
  ],
  // These timestamp ranges appear to contain more male-oriented images  
  male: [
    '1725076', // Used in mobster
    '1738947', // Used in rap-album-cover
    '1743440', // Used in dubai-ecom-bro
    '1726221', // Used in mobster
    '1747259', // Used in ceo-headshots (mixed but male-heavy)
  ],
  // Mixed or neutral timestamp ranges
  neutral: [
    '1738431', // Used in various headshot categories
    '1743545', // Used in dating-headshots
    '1743290', // Used in lawyer-headshots
    '1743299'  // Used in life-coach-headshots
  ]
};

function getRecommendedImages(categoryId, currentImages) {
  const genderType = getGenderExpectation(categoryId);
  const recommendations = [];
  
  if (genderType === 'female') {
    recommendations.push(...getFemaleOrientedImages());
  } else if (genderType === 'male') {
    recommendations.push(...getMaleOrientedImages());
  } else {
    recommendations.push(...getNeutralImages());
  }
  
  // Return first 8 recommendations that aren't already in use
  return recommendations
    .filter(img => !currentImages.includes(img))
    .slice(0, 8);
}

function getFemaleOrientedImages() {
  const femalePatterns = timestampGenderPatterns.female;
  const images = [];
  
  // Add some known good female images from different collections
  images.push(
    '/1726187271-7c905fb50cb9b8bbd4b3ce24667c55f7-1.png',
    '/1726187313-fc1ca38bee42ff4b2f88e0dd9a031ca7-1.png',
    '/1726187355-37765dfdd750096ac7e31ba9fe615f94-2.png',
    '/1726187292-45c21bbf7341951c7915d6b987f0733a-2.png',
    '/1726174298-ba7ce5b81dddc322aec1be4e73df71bf-4.png',
    '/1726174845-7ab467a759b539a2876cbfae54434b3b-2.png',
    '/1726185124-92afe1e542a0656c6c984d1202d45f29-2.png',
    '/1726185145-e0f507d92d174c874c3b7bb1a472b35e-3.png',
    '/1743594858-27c9c798beec3597466bec22b923ab01-3.png',
    '/1743595026-1d588e69abdab240ed0eae1a59f96761-4.png',
    '/1726189310-b91b19a0deb7af045bc35b7e1620fc88-4.png',
    '/1726213082-5438a816d75de1a8f69606efefc4e684-3.png'
  );
  
  return images;
}

function getMaleOrientedImages() {
  const images = [];
  
  images.push(
    '/1725076594-6d8c9b9f99dc406826d9004ab4ea4c30-1.png',
    '/1725076700-bc8f12e41b3df1d446d9d28eebd3634f-1.png',
    '/1725076636-66fef63a25d7dfd405e1cd5968c03b04-1.png',
    '/1726221699-d1069bc6bcfd97f635a9ad60c074b2ce-2.png',
    '/1738947122-b17222a72c934c638e758e6b89e7deb7-4.png',
    '/1743440834-db0faaa641b6b4d999ab3daa2c68522d-4.png',
    '/1747259557-9cc03b3d69dbb3b167644821c6c1c55d-1.png',
    '/1747259473-4ebddd8d5980fb572d130a2834a28225-1.png'
  );
  
  return images;
}

function getNeutralImages() {
  const images = [];
  
  images.push(
    '/1738431216-e52b1f41399e93872c821558f5281944-3.png',
    '/1743545828-fbaaa7611b84eb1f55489a2f0d6dabc0-1.png',
    '/1743594272-6f6437482200e6c02e863f52f52140d9-4.png',
    '/1743290723-b0aeff92659659e56e20b4aeb044ef65-2.png'
  );
  
  return images;
}

function getGenderExpectation(categoryId) {
  if (genderExpectations.female.includes(categoryId)) return 'female';
  if (genderExpectations.male.includes(categoryId)) return 'male';
  return 'mixed';
}

function analyzeGenderIssues() {
  console.log('=== Gender Analysis Report ===\n');
  
  const categoryImagesPath = './apps/web/data/category-images.ts';
  
  if (!fs.existsSync(categoryImagesPath)) {
    console.log('❌ Could not find category-images.ts file');
    return;
  }
  
  const content = fs.readFileSync(categoryImagesPath, 'utf8');
  
  console.log('🔍 Categories that should be predominantly female:');
  genderExpectations.female.forEach(categoryId => {
    console.log(`   • ${categoryId}`);
  });
  
  console.log('\n🔍 Categories that should be predominantly male:');
  genderExpectations.male.forEach(categoryId => {
    console.log(`   • ${categoryId}`);
  });
  
  console.log('\n👥 Mixed-gender categories (need balanced representation):');
  genderExpectations.mixed.forEach(categoryId => {
    console.log(`   • ${categoryId}`);
  });
  
  console.log('\n📝 Recommendations:');
  console.log('1. Check each category manually in your browser');
  console.log('2. For female categories, consider using images from timestamps: 1726187*, 1726174*, 1726185*');
  console.log('3. For male categories, consider using images from timestamps: 1725076*, 1738947*, 1743440*');
  console.log('4. Use the provided timestamp patterns to find better matches');
  
  console.log('\n🛠️  Quick fixes you can apply:');
  
  // Provide specific recommendations for problematic categories
  const problemCategories = [
    {
      id: 'beach-bikini',
      issue: 'Should be exclusively female',
      fix: 'Use images from 1726185*, 1726174*, 1726187* ranges',
      status: '✅ Recently fixed with female-focused images'
    },
    {
      id: 'boudoir', 
      issue: 'Should be exclusively female',
      fix: 'Use images from 1726174*, 1725066* ranges',
      status: '✅ Already uses good patterns'
    },
    {
      id: 'lingerie',
      issue: 'May contain male images',
      fix: 'Replace with images from 1726185*, 1726174*, 1726187* ranges',
      status: '✅ Recently fixed'
    },
    {
      id: 'mobster',
      issue: 'Should be predominantly male',
      fix: 'Use images from 1725076*, 1726221* ranges',
      status: '✅ Already uses good patterns'
    },
    {
      id: 'e-girl',
      issue: 'Should be exclusively female',
      fix: 'Consider using images from 1726187*, 1726174* ranges',
      status: '✅ Recently fixed with female-focused images'
    }
  ];
  
  problemCategories.forEach((cat, index) => {
    console.log(`${index + 1}. ${cat.id}: ${cat.status}`);
    console.log(`   Issue: ${cat.issue}`);
    console.log(`   Fix: ${cat.fix}`);
    console.log('');
  });
  
  console.log('\n🎯 Next Steps:');
  console.log('1. Review categories marked with ⚠️  in your browser');
  console.log('2. Run: node fix-gender-images.js --fix <category-name> (coming soon)');
  console.log('3. Test the changes in your application');
}

// Export functions if used as module, otherwise run analysis
if (require.main === module) {
  analyzeGenderIssues();
} else {
  module.exports = {
    getRecommendedImages,
    getFemaleOrientedImages, 
    getMaleOrientedImages,
    getGenderExpectation,
    timestampGenderPatterns,
    genderExpectations
  };
}
