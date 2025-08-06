#!/usr/bin/env python3
import json

def analyze_photo_packs():
    """Analyze and display photo pack data"""
    
    with open('/Users/ahmed/Documents/photoai-loveable/photo-ai/extracted_photo_packs.json', 'r', encoding='utf-8') as f:
        packs = json.load(f)
    
    print(f"=== PHOTO PACK DATA ANALYSIS ===")
    print(f"Total photo packs extracted: {len(packs)}")
    print()
    
    # Group by category
    categories = {}
    for pack in packs:
        cat = pack['category']
        if cat not in categories:
            categories[cat] = []
        categories[cat].append(pack)
    
    # Display summary by category
    print("=== SUMMARY BY CATEGORY ===")
    for cat, pack_list in sorted(categories.items()):
        print(f"{cat}: {len(pack_list)} packs")
        # Show first 3 examples
        for pack in pack_list[:3]:
            print(f"  - {pack['name']}")
        if len(pack_list) > 3:
            print(f"  ... and {len(pack_list) - 3} more")
        print()
    
    # Show samples from each category
    print("=== DETAILED SAMPLES FROM EACH CATEGORY ===")
    for cat, pack_list in sorted(categories.items()):
        print(f"\n--- {cat.upper()} CATEGORY ---")
        for pack in pack_list[:2]:  # Show 2 examples per category
            print(f"Name: {pack['name']}")
            print(f"Description: {pack['description'][:100]}...")
            print(f"URL: {pack['url']}")
            print(f"Image: {pack['image']}")
            print(f"Slug: {pack['slug']}")
            print()
    
    # Check for unique slugs
    slugs = [pack['slug'] for pack in packs]
    unique_slugs = set(slugs)
    print(f"=== UNIQUENESS CHECK ===")
    print(f"Total packs: {len(packs)}")
    print(f"Unique slugs: {len(unique_slugs)}")
    if len(slugs) != len(unique_slugs):
        print("WARNING: Duplicate slugs found!")
        # Find duplicates
        seen = set()
        duplicates = set()
        for slug in slugs:
            if slug in seen:
                duplicates.add(slug)
            seen.add(slug)
        print(f"Duplicate slugs: {duplicates}")
    else:
        print("✓ All slugs are unique")
    
    # Show some popular categories with detailed info
    print("\n=== TOP CATEGORIES WITH DETAILS ===")
    sorted_categories = sorted(categories.items(), key=lambda x: len(x[1]), reverse=True)
    for cat, pack_list in sorted_categories[:5]:
        print(f"\n{cat} ({len(pack_list)} packs):")
        for pack in pack_list[:5]:
            print(f"  {pack['position']}. {pack['name']}")

if __name__ == "__main__":
    analyze_photo_packs()