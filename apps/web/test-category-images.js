#!/usr/bin/env node

import { getCategoryImages, categoryImages } from './data/category-images.ts';
import { photoIdeas } from './data/photo-ideas-complete.ts';

// Test a few categories to verify correct image mapping
const testCategories = ['linkedin-headshots', 'ai-girlfriend', 'fitness', 'youtube-thumbnail-reaction-face'];

console.log('🧪 Testing Category Image Mappings\n');

testCategories.forEach(categoryId => {
  console.log(`📁 Category: ${categoryId}`);
  
  // Check if category exists in photoIdeas
  const categoryData = photoIdeas.find(idea => idea.id === categoryId);
  if (!categoryData) {
    console.log(`  ❌ Category not found in photoIdeas`);
    return;
  }

  // Check if category has specific images
  const specificImages = categoryImages[categoryId];
  console.log(`  📸 Specific images available: ${specificImages ? specificImages.length : 0}`);

  // Get images using helper function
  const helperImages = getCategoryImages(categoryId, 8);
  console.log(`  🎯 Helper function returns: ${helperImages.length} images`);
  
  // Show first few images
  if (helperImages.length > 0) {
    console.log(`  🖼️  First 3 example images:`);
    helperImages.slice(0, 3).forEach((img, i) => {
      console.log(`     ${i + 1}. ${img}`);
    });
  }
  
  console.log('');
});

// Summary
const totalCategories = Object.keys(categoryImages).length;
const totalCategoriesInData = photoIdeas.length;

console.log(`📊 Summary:`);
console.log(`   Total categories in photo ideas: ${totalCategoriesInData}`);
console.log(`   Categories with specific images: ${totalCategories}`);
console.log(`   Coverage: ${Math.round((totalCategories / totalCategoriesInData) * 100)}%`);
