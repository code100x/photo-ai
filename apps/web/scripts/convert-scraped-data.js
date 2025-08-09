import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load the scraped PhotoAI data
const scrapedDataPath = path.join(__dirname, '../../photoai_scrape/structured/photoai_structured.json');
const scrapedData = JSON.parse(fs.readFileSync(scrapedDataPath, 'utf8'));

// Priority mapping based on business value analysis
const priorityMap = {
  'linkedin-headshots': 10,
  'corporate-headshots': 9,
  'dating-headshots': 9,
  'actor-headshots': 9,
  'ceo-headshots': 9,
  'instagram': 8,
  'fitness-influencer': 8,
  'startup-founder': 8,
  'swimsuit': 8,
  'model-headshots': 7,
  'wedding': 7,
  'christmas': 6,
  'travel': 6,
  'nature': 5,
  'fitness': 7,
  'ai-avatars': 5,
  'street-style': 5
};

// Convert scraped data to website format
function convertScrapedData() {
  const convertedIdeas = [];
  
  for (const [categoryName, categoryData] of Object.entries(scrapedData.categories)) {
    if (!categoryData.processed) continue;
    
    const idea = {
      id: categoryName,
      title: categoryData.display_name,
      description: generateDescription(categoryName, categoryData),
      image: `/placeholder-${categoryName}.png`, // Will need to be updated with actual images
      link: `/ideas/${categoryName}`,
      type: categoryData.category_info.type,
      target_audience: categoryData.category_info.target_audience,
      style: categoryData.category_info.style,
      setting: categoryData.category_info.setting,
      keywords: categoryData.keywords || [],
      variations: categoryData.descriptions || [],
      image_count: categoryData.image_count || 0,
      priority: priorityMap[categoryName] || 4
    };
    
    convertedIdeas.push(idea);
  }
  
  // Sort by priority (highest first)
  convertedIdeas.sort((a, b) => b.priority - a.priority);
  
  return convertedIdeas;
}

// Generate appropriate descriptions based on category data
function generateDescription(categoryName, categoryData) {
  const descriptions = categoryData.descriptions || [];
  const keywords = categoryData.keywords || [];
  
  // Use existing description patterns or create new ones
  const descriptionTemplates = {
    'professional': 'Create professional photos perfect for business use, corporate websites, and career advancement.',
    'social_media': 'Generate engaging social media content that boosts your online presence and attracts followers.',
    'swimwear': 'Showcase confidence and style with stunning swimwear photography in luxury settings.',
    'fitness': 'Capture your fitness journey with powerful workout photos that inspire and motivate.',
    'general': 'Explore creative photo opportunities with unique styling and artistic composition.'
  };
  
  // Try to use existing descriptions first
  if (descriptions.length > 0) {
    // Take the first few descriptions and create a summary
    const sampleDesc = descriptions[0];
    if (sampleDesc && sampleDesc.length > 50) {
      return `${sampleDesc.substring(0, 200)}... Explore ${descriptions.length} unique variations with professional AI photography.`;
    }
  }
  
  // Fall back to template based on type
  const template = descriptionTemplates[categoryData.category_info.type] || descriptionTemplates['general'];
  const keywordString = keywords.slice(0, 5).join(', ');
  
  return `${template} Features ${descriptions.length} photo variations with themes including: ${keywordString}.`;
}

// Generate the complete data file
function generateDataFile(convertedIdeas) {
  return `// Comprehensive photo ideas data scraped from PhotoAI.com
// ${scrapedData.metadata.total_categories} categories with ${scrapedData.metadata.total_descriptions} photo descriptions and detailed metadata
// Generated on: ${new Date().toISOString()}

export interface PhotoIdea {
  id: string;
  title: string;
  description: string;
  image: string;
  link: string;
  type: string;
  target_audience: string;
  style: string;
  setting: string;
  keywords: string[];
  variations: string[];
  image_count: number;
  priority: number; // 1-10 for sorting by business value
}

export const photoIdeas: PhotoIdea[] = ${JSON.stringify(convertedIdeas, null, 2)};

// Categories for filtering and organization
export const photoCategories = {
  professional: ${JSON.stringify(convertedIdeas.filter(i => i.type === 'professional').map(i => i.id))},
  social_media: ${JSON.stringify(convertedIdeas.filter(i => i.type === 'social_media').map(i => i.id))},
  swimwear: ${JSON.stringify(convertedIdeas.filter(i => i.type === 'swimwear').map(i => i.id))},
  fitness: ${JSON.stringify(convertedIdeas.filter(i => i.type === 'fitness').map(i => i.id))},
  vintage: ${JSON.stringify(convertedIdeas.filter(i => i.type === 'vintage').map(i => i.id))},
  formal: ${JSON.stringify(convertedIdeas.filter(i => i.type === 'formal').map(i => i.id))},
  general: ${JSON.stringify(convertedIdeas.filter(i => i.type === 'general').map(i => i.id).slice(0, 20))} // First 20 only
};

// Get ideas by category
export const getIdeasByCategory = (category: string) => {
  const categoryIds = photoCategories[category as keyof typeof photoCategories] || [];
  return photoIdeas.filter(idea => categoryIds.includes(idea.id));
};

// Get high priority ideas
export const getHighPriorityIdeas = () => {
  return photoIdeas.filter(idea => idea.priority >= 8).sort((a, b) => b.priority - a.priority);
};

// Search ideas
export const searchIdeas = (query: string) => {
  const lowercaseQuery = query.toLowerCase();
  return photoIdeas.filter(idea => 
    idea.title.toLowerCase().includes(lowercaseQuery) ||
    idea.description.toLowerCase().includes(lowercaseQuery) ||
    idea.keywords.some(keyword => keyword.toLowerCase().includes(lowercaseQuery))
  );
};

// Get ideas by target audience
export const getIdeasByAudience = (audience: string) => {
  return photoIdeas.filter(idea => idea.target_audience === audience);
};

// Get ideas by style
export const getIdeasByStyle = (style: string) => {
  return photoIdeas.filter(idea => idea.style === style);
};

export default photoIdeas;`;
}

// Main execution
function main() {
  console.log('Converting scraped PhotoAI data...');
  
  const convertedIdeas = convertScrapedData();
  const dataFileContent = generateDataFile(convertedIdeas);
  
  // Write to data file
  const outputPath = path.join(__dirname, '..', 'data', 'photo-ideas-complete.ts');
  fs.writeFileSync(outputPath, dataFileContent);
  
  console.log(`✅ Converted ${convertedIdeas.length} categories`);
  console.log(`📁 Saved to: ${outputPath}`);
  console.log(`📊 High priority categories: ${convertedIdeas.filter(i => i.priority >= 8).length}`);
  console.log(`🎯 Professional categories: ${convertedIdeas.filter(i => i.type === 'professional').length}`);
  console.log(`📱 Social media categories: ${convertedIdeas.filter(i => i.type === 'social_media').length}`);
  
  // Create summary
  console.log('\n📈 Category breakdown:');
  const typeCount = {};
  convertedIdeas.forEach(idea => {
    typeCount[idea.type] = (typeCount[idea.type] || 0) + 1;
  });
  
  Object.entries(typeCount).forEach(([type, count]) => {
    console.log(`  ${type}: ${count} categories`);
  });
}

// Run if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { convertScrapedData, generateDataFile };
