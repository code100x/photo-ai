#!/usr/bin/env python3
import re
import json
import html

def extract_photo_packs():
    """Extract photo pack data using regex patterns"""
    
    with open('/Users/ahmed/Documents/photoai-loveable/photo-ai/photoaiassets/ideas.tmp.html', 'r', encoding='utf-8') as f:
        content = f.read()
    
    photo_packs = []
    
    # Pattern to match each ListItem in the JSON-LD
    pattern = r'"@type":\s*"ListItem",\s*"position":\s*(\d+),\s*"item":\s*\{\s*"@type":\s*"WebPage",\s*"name":\s*"([^"]*)",\s*"description":\s*"([^"]*)",\s*"url":\s*"([^"]*)",\s*"image":\s*"([^"]*)"'
    
    matches = re.findall(pattern, content, re.DOTALL)
    
    for match in matches:
        position, name, description, url, image = match
        
        # Clean HTML entities
        name = html.unescape(name).strip()
        description = html.unescape(description).strip()
        
        # Determine category
        name_lower = name.lower()
        desc_lower = description.lower()
        
        category = 'General'
        if any(word in name_lower for word in ['dating', 'tinder', 'bumble', 'hinge', 'badoo']):
            category = 'Dating'
        elif any(word in name_lower for word in ['professional', 'headshot', 'linkedin', 'business', 'founder', 'speaker', 'comedian', 'life coach']):
            category = 'Professional'
        elif any(word in name_lower for word in ['influencer', 'instagram', 'youtube', 'social']):
            category = 'Social Media'
        elif any(word in name_lower for word in ['fashion', 'glamour', 'luxury', 'style', 'met gala']):
            category = 'Fashion'
        elif any(word in name_lower for word in ['fitness', 'beach', 'outdoor', 'nature']):
            category = 'Lifestyle'
        elif any(word in name_lower for word in ['anime', 'catgirl', 'chibi', 'avatar']):
            category = 'Anime/Fantasy'
        elif any(word in name_lower for word in ['travel', 'paris', 'bali', 'dubai', 'mykonos', 'santorini', 'vegas', 'summer']):
            category = 'Travel'
        elif any(word in name_lower for word in ['party', 'nightlife', 'celebrity', 'college']):
            category = 'Entertainment'
        
        pack_data = {
            'position': int(position),
            'name': name,
            'description': description,
            'url': url,
            'image': image,
            'slug': url.split('/')[-1] if url else '',
            'category': category
        }
        
        photo_packs.append(pack_data)
    
    return photo_packs

def main():
    packs = extract_photo_packs()
    
    if packs:
        # Sort by position
        packs.sort(key=lambda x: x['position'])
        
        # Save to JSON file
        output_file = '/Users/ahmed/Documents/photoai-loveable/photo-ai/extracted_photo_packs.json'
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(packs, f, indent=2, ensure_ascii=False)
        
        print(f"Extracted {len(packs)} photo packs")
        print(f"Data saved to: {output_file}")
        
        # Print summary by category
        categories = {}
        for pack in packs:
            cat = pack['category']
            if cat not in categories:
                categories[cat] = 0
            categories[cat] += 1
        
        print("\nSummary by category:")
        for cat, count in sorted(categories.items()):
            print(f"  {cat}: {count} packs")
        
        # Print first 10 packs as example
        print("\nFirst 10 packs:")
        for pack in packs[:10]:
            print(f"  {pack['position']}. {pack['name']} ({pack['category']})")
    else:
        print("No photo packs found")

if __name__ == "__main__":
    main()