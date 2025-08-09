# PhotoAI Ideas Integration Guide

This guide explains how to integrate the scraped PhotoAI data into your photo AI application.

## What We've Collected

✅ **146 categories** of photo ideas from PhotoAI.com  
✅ **2,303 photo descriptions** ready to use as AI prompts  
✅ **2,884 reference images** organized by category  
✅ **Structured JSON data** with keywords, types, and metadata  
✅ **React component** for browsing and using the data  

## Files Structure

```
photoai_scrape/
├── data/                           # Raw scraped data
│   ├── photoai_ideas.json         # Master index
│   ├── *_raw.html                 # Original HTML per category
│   ├── *_content.txt              # Cleaned text content
│   └── *_images.txt               # Image URLs per category
├── structured/                    # Processed data
│   ├── photoai_structured.json   # Main structured data (362KB)
│   ├── templates/                 # Individual category files
│   └── summary_report.md          # Analysis report
├── images/                        # Sample downloaded images
└── components/                    # React components
    └── PhotoAIIdeasBrowser.tsx
```

## Quick Integration Steps

### 1. Database Setup

Create tables to store the PhotoAI data:

```sql
-- Categories table
CREATE TABLE photo_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    display_name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    target_audience VARCHAR(100) NOT NULL,
    style VARCHAR(100) NOT NULL,
    setting VARCHAR(100) NOT NULL,
    keywords TEXT[], -- PostgreSQL array
    image_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Photo prompts table
CREATE TABLE photo_prompts (
    id SERIAL PRIMARY KEY,
    category_id INTEGER REFERENCES photo_categories(id),
    prompt TEXT NOT NULL,
    keywords TEXT[],
    popularity_score INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Usage tracking
CREATE TABLE prompt_usage (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    prompt_id INTEGER REFERENCES photo_prompts(id),
    generated_image_url TEXT,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP DEFAULT NOW()
);
```

### 2. Data Import Script

```javascript
// scripts/import-photoai-data.js
const fs = require('fs');
const { Pool } = require('pg');

const pool = new Pool({
  // Your database config
});

async function importPhotoAIData() {
  const data = JSON.parse(fs.readFileSync('photoai_scrape/structured/photoai_structured.json', 'utf8'));
  
  for (const [categoryName, categoryData] of Object.entries(data.categories)) {
    if (!categoryData.processed) continue;
    
    // Insert category
    const categoryResult = await pool.query(`
      INSERT INTO photo_categories (name, display_name, type, target_audience, style, setting, keywords, image_count)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (name) DO UPDATE SET
        display_name = EXCLUDED.display_name,
        type = EXCLUDED.type,
        target_audience = EXCLUDED.target_audience,
        style = EXCLUDED.style,
        setting = EXCLUDED.setting,
        keywords = EXCLUDED.keywords,
        image_count = EXCLUDED.image_count
      RETURNING id
    `, [
      categoryData.name,
      categoryData.display_name,
      categoryData.category_info.type,
      categoryData.category_info.target_audience,
      categoryData.category_info.style,
      categoryData.category_info.setting,
      categoryData.keywords,
      categoryData.image_count
    ]);
    
    const categoryId = categoryResult.rows[0].id;
    
    // Insert prompts
    for (const description of categoryData.descriptions) {
      await pool.query(`
        INSERT INTO photo_prompts (category_id, prompt, keywords)
        VALUES ($1, $2, $3)
        ON CONFLICT DO NOTHING
      `, [categoryId, description, categoryData.keywords]);
    }
  }
  
  console.log('PhotoAI data imported successfully!');
}

importPhotoAIData().catch(console.error);
```

### 3. API Endpoints

```javascript
// api/photo-categories.js
export default async function handler(req, res) {
  const { method, query } = req;
  
  if (method === 'GET') {
    const { type, audience, search, limit = 20, offset = 0 } = query;
    
    let sql = `
      SELECT c.*, COUNT(p.id) as prompt_count
      FROM photo_categories c
      LEFT JOIN photo_prompts p ON c.id = p.category_id
      WHERE 1=1
    `;
    
    const params = [];
    let paramIndex = 1;
    
    if (type && type !== 'all') {
      sql += ` AND c.type = $${paramIndex++}`;
      params.push(type);
    }
    
    if (audience && audience !== 'all') {
      sql += ` AND c.target_audience = $${paramIndex++}`;
      params.push(audience);
    }
    
    if (search) {
      sql += ` AND (c.display_name ILIKE $${paramIndex++} OR $${paramIndex++} = ANY(c.keywords))`;
      params.push(`%${search}%`, search.toLowerCase());
    }
    
    sql += ` GROUP BY c.id ORDER BY prompt_count DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(limit, offset);
    
    const result = await pool.query(sql, params);
    res.json({ categories: result.rows });
  }
}

// api/photo-prompts.js
export default async function handler(req, res) {
  const { method, query } = req;
  
  if (method === 'GET') {
    const { categoryId, random } = query;
    
    let sql = `
      SELECT p.*, c.display_name as category_name
      FROM photo_prompts p
      JOIN photo_categories c ON p.category_id = c.id
      WHERE p.category_id = $1
    `;
    
    if (random === 'true') {
      sql += ' ORDER BY RANDOM() LIMIT 1';
    } else {
      sql += ' ORDER BY p.popularity_score DESC, p.created_at';
    }
    
    const result = await pool.query(sql, [categoryId]);
    res.json({ prompts: result.rows });
  }
}
```

### 4. React Integration

```jsx
// components/PhotoIdeasSelector.jsx
import { useState, useEffect } from 'react';
import PhotoAIIdeasBrowser from './PhotoAIIdeasBrowser';

export default function PhotoIdeasSelector({ onPromptSelect }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/photo-categories');
      const data = await response.json();
      setCategories(data.categories);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const generatePhoto = async (prompt, categoryId) => {
    // Track usage
    await fetch('/api/prompt-usage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ promptId: prompt.id, categoryId })
    });

    // Generate photo with your AI service
    const result = await generateAIPhoto({
      prompt: prompt.prompt,
      userId: user.id,
      categoryId
    });

    onPromptSelect?.(result);
  };

  if (loading) return <div>Loading photo ideas...</div>;

  return (
    <PhotoAIIdeasBrowser 
      categories={categories}
      onGeneratePhoto={generatePhoto}
    />
  );
}
```

### 5. Enhanced Prompt Generation

```javascript
// utils/promptEnhancer.js
export function enhancePrompt(basePrompt, userPreferences = {}) {
  let enhancedPrompt = basePrompt;
  
  // Add user-specific modifiers
  if (userPreferences.gender) {
    enhancedPrompt = enhancedPrompt.replace(/\b(man|woman|person)\b/gi, userPreferences.gender);
  }
  
  if (userPreferences.style) {
    enhancedPrompt += `, ${userPreferences.style} style`;
  }
  
  if (userPreferences.lighting) {
    enhancedPrompt += `, ${userPreferences.lighting} lighting`;
  }
  
  // Add quality enhancers
  enhancedPrompt += ', high quality, professional photography, detailed';
  
  return enhancedPrompt;
}

// Example usage
const prompt = enhancePrompt(
  "A woman wearing Instagram outfit in Canggu in Bali",
  {
    gender: "woman",
    style: "vintage",
    lighting: "golden hour"
  }
);
// Result: "A woman wearing Instagram outfit in Canggu in Bali, vintage style, golden hour lighting, high quality, professional photography, detailed"
```

## Business Value Categories

Based on our analysis, prioritize these categories for immediate implementation:

### High Commercial Value
- **LinkedIn Headshots** - 10 variations
- **Corporate Headshots** - 6 variations
- **Dating Headshots** - 20 variations
- **Instagram** - 20 variations
- **Fitness Influencer** - 8 variations

### Popular Content
- **Swimsuit** - 20 variations, high engagement
- **Christmas** - 20 variations, seasonal demand
- **Wedding** - 20 variations, high-value niche

### Trending Categories
- **AI Fashion Week** - Modern, tech-forward
- **Cyberpunk** - Unique aesthetic
- **Dubai Influencer** - Luxury lifestyle

## Performance Optimization

1. **Cache frequently used prompts** in Redis
2. **Index keywords** for fast search
3. **Pre-generate thumbnails** for reference images
4. **Batch similar prompts** for AI generation efficiency

## Analytics & Insights

Track these metrics:
- Most popular categories
- Prompt success rates (user ratings)
- Category conversion rates
- Search patterns
- User preferences by demographic

## Next Steps

1. ✅ Import data using provided scripts
2. ✅ Set up API endpoints
3. ✅ Integrate React component
4. ✅ Add user preference system
5. ✅ Implement analytics tracking
6. ✅ A/B test popular categories
7. ✅ Optimize based on usage data

The scraped data provides a solid foundation for a comprehensive photo AI ideas system. Start with high-value categories and expand based on user engagement.
