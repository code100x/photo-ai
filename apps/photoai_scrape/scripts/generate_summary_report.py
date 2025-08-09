#!/usr/bin/env python3

"""
PhotoAI Summary Report Generator
Creates a comprehensive summary report of all scraped data
"""

import json
import os
from pathlib import Path
from collections import Counter, defaultdict

def generate_summary_report():
    data_dir = Path("../data")
    structured_dir = Path("../structured")
    output_file = structured_dir / "summary_report.md"
    
    # Load structured data
    with open(structured_dir / "photoai_structured.json") as f:
        structured_data = json.load(f)
    
    categories = structured_data["categories"]
    metadata = structured_data["metadata"]
    
    # Generate statistics
    category_types = Counter()
    target_audiences = Counter()
    styles = Counter()
    settings = Counter()
    all_keywords = Counter()
    
    categories_with_descriptions = 0
    total_descriptions_count = 0
    categories_with_images = 0
    
    for category_name, category_data in categories.items():
        if category_data.get("processed"):
            info = category_data["category_info"]
            category_types[info["type"]] += 1
            target_audiences[info["target_audience"]] += 1
            styles[info["style"]] += 1
            settings[info["setting"]] += 1
            
            # Count keywords
            for keyword in category_data.get("keywords", []):
                all_keywords[keyword] += 1
            
            # Count descriptions
            descriptions = category_data.get("descriptions", [])
            if descriptions:
                categories_with_descriptions += 1
                total_descriptions_count += len(descriptions)
            
            # Count images
            if category_data.get("image_count", 0) > 0:
                categories_with_images += 1
    
    # Generate report
    report = f"""# PhotoAI Ideas Scraping Summary Report

Generated on: {metadata['generated_at']}

## Overview
- **Total Categories Scraped**: {metadata['total_categories']}
- **Total Photo Descriptions**: {metadata['total_descriptions']}
- **Total Images Found**: {metadata['total_images']}
- **Categories with Descriptions**: {categories_with_descriptions}
- **Categories with Images**: {categories_with_images}

## Category Analysis

### By Type
"""
    
    for type_name, count in category_types.most_common():
        percentage = (count / len(categories)) * 100
        report += f"- **{type_name.title()}**: {count} categories ({percentage:.1f}%)\n"
    
    report += "\n### By Target Audience\n"
    for audience, count in target_audiences.most_common():
        percentage = (count / len(categories)) * 100
        report += f"- **{audience.title()}**: {count} categories ({percentage:.1f}%)\n"
    
    report += "\n### By Style\n"
    for style, count in styles.most_common():
        percentage = (count / len(categories)) * 100
        report += f"- **{style.title()}**: {count} categories ({percentage:.1f}%)\n"
    
    report += "\n### By Setting\n"
    for setting, count in settings.most_common():
        percentage = (count / len(categories)) * 100
        report += f"- **{setting.title()}**: {count} categories ({percentage:.1f}%)\n"
    
    report += f"\n## Top Keywords\n\n"
    for keyword, count in all_keywords.most_common(30):
        report += f"- **{keyword}**: {count} categories\n"
    
    # Popular categories by content
    popular_categories = []
    for name, data in categories.items():
        if data.get("processed"):
            desc_count = len(data.get("descriptions", []))
            image_count = data.get("image_count", 0)
            if desc_count > 10 or image_count > 15:
                popular_categories.append((name, desc_count, image_count))
    
    popular_categories.sort(key=lambda x: x[1] + x[2], reverse=True)
    
    report += f"\n## Most Content-Rich Categories\n\n"
    for name, desc_count, img_count in popular_categories[:20]:
        display_name = name.replace('-', ' ').title()
        report += f"- **{display_name}**: {desc_count} descriptions, {img_count} images\n"
    
    # Categories by business value
    business_categories = {
        "Professional": [],
        "Social Media": [],
        "Fashion/Style": [],
        "Entertainment": [],
        "Lifestyle": []
    }
    
    for name, data in categories.items():
        if data.get("processed"):
            info = data["category_info"]
            if info["type"] == "professional" or "headshot" in name:
                business_categories["Professional"].append(name)
            elif info["target_audience"] == "social_media" or "instagram" in name:
                business_categories["Social Media"].append(name)
            elif any(word in name for word in ["fashion", "style", "outfit", "dress"]):
                business_categories["Fashion/Style"].append(name)
            elif any(word in name for word in ["anime", "cosplay", "celebrity"]):
                business_categories["Entertainment"].append(name)
            else:
                business_categories["Lifestyle"].append(name)
    
    report += f"\n## Business Categories\n\n"
    for category, items in business_categories.items():
        report += f"### {category} ({len(items)} categories)\n"
        for item in sorted(items)[:10]:  # Show top 10
            display_name = item.replace('-', ' ').title()
            report += f"- {display_name}\n"
        if len(items) > 10:
            report += f"- ... and {len(items) - 10} more\n"
        report += "\n"
    
    # Implementation recommendations
    report += f"""## Implementation Recommendations

### High Priority Categories (Professional Use)
These categories have strong commercial potential:
"""
    
    priority_categories = [
        "linkedin-headshots", "corporate-headshots", "actor-headshots", 
        "ceo-headshots", "startup-founder", "dating-headshots",
        "instagram", "fitness-influencer", "model-headshots"
    ]
    
    for cat in priority_categories:
        if cat in categories and categories[cat].get("processed"):
            display_name = cat.replace('-', ' ').title()
            desc_count = len(categories[cat].get("descriptions", []))
            report += f"- **{display_name}**: {desc_count} photo variations\n"
    
    report += f"""
### Content Integration Strategy

1. **Prompt Templates**: Use the {total_descriptions_count} photo descriptions as prompt templates
2. **Keyword System**: Implement the {len(all_keywords)} unique keywords for search/filtering
3. **Category Hierarchy**: Organize the 146 categories by type and target audience
4. **Style Variants**: Leverage the {len(styles)} different styles for customization

### Technical Implementation

```javascript
// Example category structure
const photoCategories = {{
"""
    
    # Add sample categories
    sample_cats = list(categories.keys())[:3]
    for i, cat in enumerate(sample_cats):
        data = categories[cat]
        if data.get("processed"):
            report += f"""  "{cat}": {{
    displayName: "{data['display_name']}",
    type: "{data['category_info']['type']}",
    targetAudience: "{data['category_info']['target_audience']}",
    keywords: {json.dumps(data.get('keywords', [])[:5])},
    samplePrompts: {json.dumps(data.get('descriptions', [])[:2])}
  }}{"," if i < len(sample_cats) - 1 else ""}
"""
    
    report += f"""
}};
```

### Next Steps

1. **Database Integration**: Import structured data into your photo AI database
2. **UI Components**: Create category browsers and prompt generators
3. **API Endpoints**: Build endpoints for category/prompt retrieval
4. **Image Assets**: Download and optimize reference images
5. **A/B Testing**: Test most popular categories first

## Files Generated

- `photoai_structured.json`: Complete structured data ({os.path.getsize(structured_dir / 'photoai_structured.json') // 1024}KB)
- `templates/`: {len(list((structured_dir / 'templates').glob('*.json')))} individual category files
- `../data/`: Raw HTML, content, and image lists for all categories
- `../images/`: Sample images organized by category
"""
    
    # Save report
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(report)
    
    print(f"Summary report generated: {output_file}")
    print(f"Report size: {len(report)} characters")
    
    return report

if __name__ == "__main__":
    generate_summary_report()
