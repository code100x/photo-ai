#!/usr/bin/env python3
import json
import re
import html

def extract_photo_packs():
    """Extract all photo pack data from the ideas.tmp.html file"""
    
    # Read the HTML file
    with open('/Users/ahmed/Documents/photoai-loveable/photo-ai/photoaiassets/ideas.tmp.html', 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Find the JSON-LD section
    json_ld_pattern = r'<script type="application/ld\+json">(.*?)</script>'
    match = re.search(json_ld_pattern, content, re.DOTALL)
    
    if not match:
        print("No JSON-LD found")
        return []
    
    json_data = match.group(1).strip()
    
    try:
        # Clean up the JSON data to handle control characters
        json_data = json_data.replace('\n', '\\n').replace('\r', '\\r').replace('\t', '\\t')
        # Remove any other control characters
        json_data = re.sub(r'[\x00-\x1f\x7f-\x9f]', '', json_data)
        
        # Parse the JSON
        data = json.loads(json_data)
        
        # Extract the photo pack items
        if 'mainEntity' in data and 'itemListElement' in data['mainEntity']:
            items = data['mainEntity']['itemListElement']
            
            photo_packs = []
            for item in items:
                if 'item' in item:
                    pack_item = item['item']
                    
                    # Extract and clean the data
                    pack_data = {
                        'position': item.get('position'),
                        'name': html.unescape(pack_item.get('name', '')).strip(),
                        'description': html.unescape(pack_item.get('description', '')),
                        'url': pack_item.get('url', ''),
                        'image': pack_item.get('image', ''),
                        'slug': pack_item.get('url', '').split('/')[-1] if pack_item.get('url') else '',
                        'category': 'General'  # Default category since not explicitly provided
                    }
                    
                    # Determine category based on name/description
                    name_lower = pack_data['name'].lower()
                    desc_lower = pack_data['description'].lower()
                    
                    if any(word in name_lower for word in ['dating', 'tinder', 'bumble', 'hinge', 'badoo']):
                        pack_data['category'] = 'Dating'
                    elif any(word in name_lower for word in ['professional', 'headshot', 'linkedin', 'business', 'founder', 'speaker']):
                        pack_data['category'] = 'Professional'
                    elif any(word in name_lower for word in ['influencer', 'instagram', 'youtube', 'social']):
                        pack_data['category'] = 'Social Media'
                    elif any(word in name_lower for word in ['fashion', 'glamour', 'luxury', 'style']):
                        pack_data['category'] = 'Fashion'
                    elif any(word in name_lower for word in ['fitness', 'beach', 'outdoor', 'nature']):
                        pack_data['category'] = 'Lifestyle'
                    elif any(word in name_lower for word in ['anime', 'catgirl', 'chibi', 'ai avatar']):
                        pack_data['category'] = 'Anime/Fantasy'
                    elif any(word in name_lower for word in ['travel', 'paris', 'bali', 'dubai', 'mykonos', 'santorini', 'vegas']):
                        pack_data['category'] = 'Travel'
                    elif any(word in name_lower for word in ['party', 'nightlife', 'celebrity']):
                        pack_data['category'] = 'Entertainment'
                    
                    photo_packs.append(pack_data)
            
            return photo_packs
        
    except json.JSONDecodeError as e:
        print(f"JSON parsing error: {e}")
        return []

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
        
        # Print first 5 packs as example
        print("\nFirst 5 packs:")
        for pack in packs[:5]:
            print(f"  {pack['position']}. {pack['name']} ({pack['category']})")
    else:
        print("No photo packs found")

if __name__ == "__main__":
    main()