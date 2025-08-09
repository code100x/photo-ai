#!/bin/bash

# PhotoAI Ideas Scraper
# This script scrapes all photo shoot ideas from photoai.com/ideas/

BASE_URL="https://photoai.com/ideas"
DATA_DIR="../data"
IMAGES_DIR="../images"

# Create directories if they don't exist
mkdir -p "$DATA_DIR" "$IMAGES_DIR"

# Categories list
CATEGORIES=(
    "1950s-pinup-girl" "actor-headshots" "aesthetic-weekend-vibes" "ai-action-figure"
    "ai-art-generator" "ai-avatars" "ai-dating-photos" "ai-fashion-week"
    "ai-feet-generator" "ai-furry-generator" "ai-girlfriend" "ai-influencer-generator"
    "ai-makeup-try-on" "ai-model-agency" "ai-nail-designer" "ai-nude-outfits"
    "ai-photography" "ai-protests" "ai-selfies" "ai-tarot-card-generator"
    "ai-tattoo-generator" "ai-thumbnail-tool" "ai-yearbook" "anime-character-creator"
    "author-headshots" "badoo" "bali-influencer" "beach-bikini"
    "berlin-nightlife" "bikini-in-the-snow" "born-in-the-usa" "boudoir"
    "bubbles" "bumble" "catgirl" "celebrity"
    "ceo-headshots" "cheerleader" "chernobyl-tour" "chibi-character-generator"
    "chinese-new-year" "christmas" "coachella" "college-party"
    "comedian-headshots" "corporate-headshots" "cosplay" "cosplay-lingerie"
    "cyberpunk" "cyberpunk-boudoir" "dating-headshots" "day-of-the-dead"
    "digital-nomad" "diwali" "doctor-headshots" "dubai-ecom-bro"
    "dubai-influencer" "e-girl" "easter" "eid-mubarak"
    "extreme-close-up" "film-noir" "fitness" "fitness-influencer"
    "flight-attendant" "food-photography" "glamour" "gorpcore"
    "graduation" "hair-scarves" "halloween" "hanukkah"
    "headshots" "hinge" "holi" "instagram"
    "instant-camera" "keynote-speaker" "korean-profile-photo" "las-vegas"
    "latex" "lawyer-headshots" "life-coach-headshots" "life-on-mars"
    "lingerie" "linkedin-headshots" "luxury-lifestyle" "made-in-europe"
    "maternity" "met-gala" "mob-wife" "mobster"
    "mocha-mousse-outfits" "model-headshots" "music-festival" "mykonos-nights"
    "nature" "neon-tokyo" "new-years-eve" "nightlife"
    "old-money" "onlyfans" "outdoor" "passport-photos"
    "photo-to-anime" "pink-birthday-picnic" "pink-doll" "podcast-host-studio"
    "pre-wedding" "puffer-jacket" "ramadan" "rap-album-cover"
    "real-estate-agent-headshots" "retro-1950s-diner" "retro-60s" "retro-70s"
    "retro-80s" "retro-90s" "retro-y2k" "rgb-portrait"
    "santorini-summer" "sexy-easter" "sexy-halloween" "sexy-santa"
    "sexy-valentine" "silent-film" "spiritual" "startup-founder"
    "startup-headshots" "strapped" "street-style" "summer-in-paris"
    "summer-in-tokyo" "swimsuit" "teacher-headshots" "therapist-headshots"
    "tinder" "traditional-clothes" "tradwife" "travel"
    "valentines-day" "virtual-suits-try-on" "virtual-try-on-clothes" "wedding"
    "y2k-aesthetic" "youtube-thumbnail-reaction-face"
)

echo "Starting PhotoAI scraping process..."
echo "Total categories to scrape: ${#CATEGORIES[@]}"

# Function to extract and clean text content
extract_content() {
    local html="$1"
    # Remove HTML tags and clean up text
    echo "$html" | sed 's/<[^>]*>//g' | sed 's/&[^;]*;//g' | tr -s ' ' | sed '/^\s*$/d'
}

# Function to extract image URLs
extract_images() {
    local html="$1"
    echo "$html" | grep -oE 'src="[^"]*"' | sed 's/src="//g' | sed 's/"//g' | grep -E '\.(jpg|jpeg|png|gif|webp)' | head -20
}

# Create master JSON file
echo "{" > "$DATA_DIR/photoai_ideas.json"
echo '  "scraped_at": "'$(date -u +"%Y-%m-%dT%H:%M:%SZ")'",' >> "$DATA_DIR/photoai_ideas.json"
echo '  "total_categories": '${#CATEGORIES[@]}',' >> "$DATA_DIR/photoai_ideas.json"
echo '  "categories": {' >> "$DATA_DIR/photoai_ideas.json"

category_count=0

for category in "${CATEGORIES[@]}"; do
    category_count=$((category_count + 1))
    echo "Processing category $category_count/${#CATEGORIES[@]}: $category"
    
    # Fetch the HTML content
    html_content=$(curl -s "$BASE_URL/$category" --user-agent "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36")
    
    if [ $? -eq 0 ] && [ -n "$html_content" ]; then
        # Save raw HTML
        echo "$html_content" > "$DATA_DIR/${category}_raw.html"
        
        # Extract text content
        text_content=$(extract_content "$html_content")
        echo "$text_content" > "$DATA_DIR/${category}_content.txt"
        
        # Extract image URLs
        image_urls=$(extract_images "$html_content")
        echo "$image_urls" > "$DATA_DIR/${category}_images.txt"
        
        # Count images
        image_count=$(echo "$image_urls" | wc -l | tr -d ' ')
        
        # Add to master JSON
        echo '    "'$category'": {' >> "$DATA_DIR/photoai_ideas.json"
        echo '      "name": "'$category'",' >> "$DATA_DIR/photoai_ideas.json"
        echo '      "url": "'$BASE_URL/$category'",' >> "$DATA_DIR/photoai_ideas.json"
        echo '      "scraped": true,' >> "$DATA_DIR/photoai_ideas.json"
        echo '      "image_count": '$image_count',' >> "$DATA_DIR/photoai_ideas.json"
        echo '      "content_length": '$(echo "$text_content" | wc -c | tr -d ' ')'' >> "$DATA_DIR/photoai_ideas.json"
        
        if [ $category_count -eq ${#CATEGORIES[@]} ]; then
            echo '    }' >> "$DATA_DIR/photoai_ideas.json"
        else
            echo '    },' >> "$DATA_DIR/photoai_ideas.json"
        fi
        
        echo "  ✓ Scraped $category ($image_count images found)"
        
        # Small delay to be respectful
        sleep 0.5
    else
        echo "  ✗ Failed to scrape $category"
        
        # Add failed entry to JSON
        echo '    "'$category'": {' >> "$DATA_DIR/photoai_ideas.json"
        echo '      "name": "'$category'",' >> "$DATA_DIR/photoai_ideas.json"
        echo '      "url": "'$BASE_URL/$category'",' >> "$DATA_DIR/photoai_ideas.json"
        echo '      "scraped": false,' >> "$DATA_DIR/photoai_ideas.json"
        echo '      "error": "Failed to fetch content"' >> "$DATA_DIR/photoai_ideas.json"
        
        if [ $category_count -eq ${#CATEGORIES[@]} ]; then
            echo '    }' >> "$DATA_DIR/photoai_ideas.json"
        else
            echo '    },' >> "$DATA_DIR/photoai_ideas.json"
        fi
    fi
done

echo '  }' >> "$DATA_DIR/photoai_ideas.json"
echo '}' >> "$DATA_DIR/photoai_ideas.json"

echo ""
echo "Scraping completed!"
echo "Data saved in: $DATA_DIR/"
echo "Master index: $DATA_DIR/photoai_ideas.json"
echo ""
echo "Summary:"
echo "- Total categories: ${#CATEGORIES[@]}"
echo "- Files created per category: *_raw.html, *_content.txt, *_images.txt"
echo ""
echo "Next steps:"
echo "1. Run image_downloader.sh to download all images"
echo "2. Run content_analyzer.py to analyze and structure the content"
