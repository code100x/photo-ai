#!/bin/bash

# Sample Image Downloader for PhotoAI Ideas
# Downloads 3 sample images from each category for testing

DATA_DIR="../data"
IMAGES_DIR="../images"
MAX_IMAGES_PER_CATEGORY=3

# Create images directory structure
mkdir -p "$IMAGES_DIR"

echo "Starting sample image download process..."
echo "Downloading max $MAX_IMAGES_PER_CATEGORY images per category"

total_images=0
downloaded_images=0
failed_downloads=0

# Process each category
for images_file in "$DATA_DIR"/*_images.txt; do
    if [ -f "$images_file" ]; then
        category=$(basename "$images_file" _images.txt)
        category_dir="$IMAGES_DIR/$category"
        mkdir -p "$category_dir"
        
        echo "Processing category: $category"
        
        image_count=0
        while IFS= read -r image_url && [ $image_count -lt $MAX_IMAGES_PER_CATEGORY ]; do
            if [ -n "$image_url" ] && [ "$image_url" != "https://sa.photoai.com/noscript.gif" ]; then
                image_count=$((image_count + 1))
                total_images=$((total_images + 1))
                
                # Extract filename from URL
                filename=$(basename "$image_url" | cut -d'?' -f1)
                
                # If no extension, add .jpg
                if [[ "$filename" != *.* ]]; then
                    filename="${filename}.jpg"
                fi
                
                # Clean filename
                filename=$(echo "$filename" | sed 's/[^a-zA-Z0-9._-]/_/g')
                
                # Full path
                image_path="$category_dir/${category}_${image_count}_${filename}"
                
                # Download image
                if curl -s --fail --max-time 30 "$image_url" -o "$image_path" --user-agent "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"; then
                    downloaded_images=$((downloaded_images + 1))
                    echo "  ✓ Downloaded: $filename"
                else
                    failed_downloads=$((failed_downloads + 1))
                    echo "  ✗ Failed: $image_url"
                    # Remove failed download file
                    rm -f "$image_path"
                fi
                
                # Small delay
                sleep 0.2
            fi
        done < "$images_file"
        
        echo "  Category $category: $image_count images processed"
        echo ""
    fi
done

echo "Sample Download Summary:"
echo "- Total images attempted: $total_images"
echo "- Successfully downloaded: $downloaded_images"
echo "- Failed downloads: $failed_downloads"
if [ $total_images -gt 0 ]; then
    echo "- Success rate: $(( downloaded_images * 100 / total_images ))%"
fi
echo ""
echo "Sample images saved in: $IMAGES_DIR/"
echo "Organized by category folders"
