#!/usr/bin/env python3

"""
PhotoAI Content Analyzer
Analyzes scraped content and creates structured data for our photo AI app
"""

import json
import os
import re
from pathlib import Path
from typing import Dict, List, Any
import html

class PhotoAIAnalyzer:
    def __init__(self, data_dir: str = "../data", output_dir: str = "../structured"):
        self.data_dir = Path(data_dir)
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(exist_ok=True)
        
    def extract_photo_descriptions(self, content: str) -> List[str]:
        """Extract photo descriptions from content."""
        descriptions = []
        
        # Common patterns for photo descriptions
        patterns = [
            r'[A-Z][a-z]+ (?:woman|man|person).+?(?:\.|$)',
            r'A (?:woman|man|person).+?(?:\.|$)',
            r'Woman .+?(?:\.|$)',
            r'Man .+?(?:\.|$)',
        ]
        
        for pattern in patterns:
            matches = re.findall(pattern, content, re.MULTILINE | re.IGNORECASE)
            descriptions.extend([desc.strip() for desc in matches if len(desc.strip()) > 20])
        
        # Remove duplicates while preserving order
        seen = set()
        unique_descriptions = []
        for desc in descriptions:
            if desc not in seen:
                seen.add(desc)
                unique_descriptions.append(desc)
                
        return unique_descriptions[:20]  # Limit to top 20
    
    def extract_keywords(self, content: str, category: str) -> List[str]:
        """Extract relevant keywords from content."""
        # Clean the content
        content = re.sub(r'[^\w\s]', ' ', content.lower())
        words = content.split()
        
        # Common photo/fashion keywords
        relevant_keywords = [
            'bikini', 'swimsuit', 'dress', 'outfit', 'style', 'fashion', 'elegant',
            'luxury', 'glamour', 'portrait', 'beauty', 'stunning', 'beautiful',
            'photoshoot', 'photo', 'instagram', 'influencer', 'model', 'professional',
            'lighting', 'pose', 'background', 'setting', 'location', 'aesthetic',
            'vintage', 'modern', 'casual', 'formal', 'trendy', 'chic', 'sophisticated'
        ]
        
        # Extract keywords that appear in content
        found_keywords = []
        for keyword in relevant_keywords:
            if keyword in words:
                found_keywords.append(keyword)
        
        # Add category-specific keywords
        category_words = category.replace('-', ' ').split()
        found_keywords.extend(category_words)
        
        # Remove duplicates and return
        return list(set(found_keywords))
    
    def categorize_content(self, category: str) -> Dict[str, Any]:
        """Categorize content by type."""
        category_info = {
            'type': 'general',
            'target_audience': 'general',
            'style': 'casual',
            'setting': 'studio'
        }
        
        # Determine type
        if any(word in category for word in ['headshot', 'portrait', 'linkedin', 'corporate']):
            category_info['type'] = 'professional'
            category_info['style'] = 'formal'
        elif any(word in category for word in ['swimsuit', 'bikini', 'beach', 'pool']):
            category_info['type'] = 'swimwear'
            category_info['setting'] = 'outdoor'
        elif any(word in category for word in ['instagram', 'influencer', 'social']):
            category_info['type'] = 'social_media'
            category_info['style'] = 'trendy'
        elif any(word in category for word in ['fitness', 'workout', 'gym']):
            category_info['type'] = 'fitness'
            category_info['setting'] = 'gym'
        elif any(word in category for word in ['wedding', 'bride', 'formal']):
            category_info['type'] = 'formal'
            category_info['style'] = 'elegant'
        elif any(word in category for word in ['retro', 'vintage', '50s', '60s', '70s', '80s', '90s']):
            category_info['type'] = 'vintage'
            category_info['style'] = 'retro'
        
        # Determine target audience
        if 'corporate' in category or 'professional' in category:
            category_info['target_audience'] = 'professional'
        elif 'dating' in category or 'tinder' in category:
            category_info['target_audience'] = 'dating'
        elif 'influencer' in category or 'instagram' in category:
            category_info['target_audience'] = 'social_media'
        
        return category_info
    
    def process_category(self, category: str) -> Dict[str, Any]:
        """Process a single category."""
        content_file = self.data_dir / f"{category}_content.txt"
        images_file = self.data_dir / f"{category}_images.txt"
        
        result = {
            'name': category,
            'display_name': category.replace('-', ' ').title(),
            'url': f"https://photoai.com/ideas/{category}",
            'descriptions': [],
            'keywords': [],
            'image_count': 0,
            'category_info': self.categorize_content(category),
            'processed': False
        }
        
        try:
            # Process content
            if content_file.exists():
                with open(content_file, 'r', encoding='utf-8') as f:
                    content = f.read()
                    result['descriptions'] = self.extract_photo_descriptions(content)
                    result['keywords'] = self.extract_keywords(content, category)
            
            # Count images
            if images_file.exists():
                with open(images_file, 'r', encoding='utf-8') as f:
                    image_lines = [line.strip() for line in f.readlines() if line.strip()]
                    result['image_count'] = len(image_lines)
            
            result['processed'] = True
            
        except Exception as e:
            result['error'] = str(e)
            
        return result
    
    def generate_structured_data(self):
        """Generate structured data from all categories."""
        print("Starting content analysis...")
        
        # Get all categories
        categories = []
        for file in self.data_dir.glob("*_content.txt"):
            category = file.stem.replace('_content', '')
            categories.append(category)
        
        print(f"Found {len(categories)} categories to process")
        
        # Process each category
        structured_data = {
            'metadata': {
                'generated_at': None,
                'total_categories': len(categories),
                'total_descriptions': 0,
                'total_images': 0
            },
            'categories': {}
        }
        
        total_descriptions = 0
        total_images = 0
        
        for i, category in enumerate(categories, 1):
            print(f"Processing {i}/{len(categories)}: {category}")
            category_data = self.process_category(category)
            structured_data['categories'][category] = category_data
            
            total_descriptions += len(category_data.get('descriptions', []))
            total_images += category_data.get('image_count', 0)
        
        # Update metadata
        from datetime import datetime
        structured_data['metadata']['generated_at'] = datetime.utcnow().isoformat() + 'Z'
        structured_data['metadata']['total_descriptions'] = total_descriptions
        structured_data['metadata']['total_images'] = total_images
        
        # Save structured data
        output_file = self.output_dir / 'photoai_structured.json'
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(structured_data, f, indent=2, ensure_ascii=False)
        
        print(f"\nStructured data saved to: {output_file}")
        print(f"Summary:")
        print(f"- Total categories: {len(categories)}")
        print(f"- Total descriptions: {total_descriptions}")
        print(f"- Total images: {total_images}")
        
        return structured_data
    
    def generate_category_templates(self, structured_data: Dict[str, Any]):
        """Generate template files for each category."""
        templates_dir = self.output_dir / 'templates'
        templates_dir.mkdir(exist_ok=True)
        
        print("Generating category templates...")
        
        for category, data in structured_data['categories'].items():
            if data.get('processed'):
                template = {
                    'category': category,
                    'display_name': data['display_name'],
                    'type': data['category_info']['type'],
                    'style': data['category_info']['style'],
                    'setting': data['category_info']['setting'],
                    'target_audience': data['category_info']['target_audience'],
                    'keywords': data['keywords'],
                    'sample_descriptions': data['descriptions'][:5],  # Top 5
                    'total_variations': len(data['descriptions']),
                    'has_images': data['image_count'] > 0,
                    'image_count': data['image_count']
                }
                
                template_file = templates_dir / f"{category}.json"
                with open(template_file, 'w', encoding='utf-8') as f:
                    json.dump(template, f, indent=2, ensure_ascii=False)
        
        print(f"Templates saved in: {templates_dir}/")

def main():
    analyzer = PhotoAIAnalyzer()
    
    # Generate structured data
    structured_data = analyzer.generate_structured_data()
    
    # Generate category templates
    analyzer.generate_category_templates(structured_data)
    
    print("\nAnalysis complete!")
    print("Files generated:")
    print("- photoai_structured.json: Complete structured data")
    print("- templates/: Individual category template files")

if __name__ == "__main__":
    main()
