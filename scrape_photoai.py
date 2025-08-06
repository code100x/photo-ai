import requests
from bs4 import BeautifulSoup
import os
import json
from urllib.parse import urljoin

BASE_URL = "https://photoai.com"
OUTPUT_DIR = "photoai_data"

def fetch_page(url):
    """Fetches the content of a given URL."""
    try:
        response = requests.get(url)
        response.raise_for_status()  # Raise an HTTPError for bad responses (4xx or 5xx)
        return response.text
    except requests.exceptions.RequestException as e:
        print(f"Error fetching {url}: {e}")
        return None

def parse_page(html_content, url):
    """Parses the HTML content to extract desired data and discover subpage links."""
    if not html_content:
        return None, []

    soup = BeautifulSoup(html_content, 'html.parser')
    data = {
        'url': url,
        'prompt': None,
        'photo_pack': None,
        'model': None,
        'license': None,
        'image_url': None
    }
    subpage_links = []

    # Extract Prompt
    prompt_label = soup.find('span', class_='label', string='Prompt')
    if prompt_label and prompt_label.find_next_sibling('h1', class_='fake-input-box'):
        data['prompt'] = prompt_label.find_next_sibling('h1', class_='fake-input-box').get_text(strip=True)

    # Extract Photo pack
    photo_pack_label = soup.find('span', class_='label', string='Photo pack')
    if photo_pack_label and photo_pack_label.find_next_sibling('a', class_='fake-input-box'):
        data['photo_pack'] = photo_pack_label.find_next_sibling('a', class_='fake-input-box').get_text(strip=True)

    # Extract Model
    model_label = soup.find('span', class_='label', string='Model')
    if model_label and model_label.find_next_sibling('a', class_='fake-input-box'):
        data['model'] = model_label.find_next_sibling('a', class_='fake-input-box').get_text(strip=True)

    # Extract License
    license_label = soup.find('span', class_='label', string='License')
    if license_label and license_label.find_next_sibling('a', class_='fake-input-box'):
        data['license'] = license_label.find_next_sibling('a', class_='fake-input-box').get_text(strip=True)

    # Extract Image URL from og:image meta tag (higher quality)
    og_image_meta = soup.find('meta', property='og:image')
    if og_image_meta and 'content' in og_image_meta.attrs:
        data['image_url'] = og_image_meta['content']
    else:
        # Fallback to main image if og:image is not found
        main_image = soup.find('img', class_='main')
        if main_image and 'src' in main_image.attrs:
            data['image_url'] = main_image['src']

    # Discover subpage links
    for link in soup.find_all('a', href=True):
        href = link['href']
        full_url = urljoin(BASE_URL, href)
        if full_url.startswith(f"{BASE_URL}/ideas/") or full_url.startswith(f"{BASE_URL}/photos/"):
            # Avoid adding the base ideas/photos pages themselves as subpages
            if full_url != f"{BASE_URL}/ideas/" and full_url != f"{BASE_URL}/photos/":
                subpage_links.append(full_url)

    return data, list(set(subpage_links)) # Return unique links

def download_image(image_url, output_path):
    """Downloads an image from a URL to a specified path."""
    if not image_url:
        return False
    try:
        response = requests.get(image_url, stream=True)
        response.raise_for_status()
        with open(output_path, 'wb') as f:
            for chunk in response.iter_content(chunk_size=8192):
                f.write(chunk)
        print(f"Downloaded: {output_path}")
        return True
    except requests.exceptions.RequestException as e:
        print(f"Error downloading {image_url}: {e}")
        return False

def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    all_scraped_data = []
    visited_urls = set()
    urls_to_visit = [
        "https://photoai.com/ideas/",
        "https://photoai.com/photos/"
    ]

    while urls_to_visit:
        current_url = urls_to_visit.pop(0)
        if current_url in visited_urls:
            continue

        print(f"Scraping: {current_url}")
        visited_urls.add(current_url)

        html_content = fetch_page(current_url)
        if html_content:
            page_data, new_links = parse_page(html_content, current_url)
            if page_data:
                all_scraped_data.append(page_data)

                # Download image if available
                if page_data['image_url']:
                    img_name = os.path.basename(page_data['image_url'].split('?')[0])
                    if img_name:
                        img_path = os.path.join(OUTPUT_DIR, img_name)
                        download_image(page_data['image_url'], img_path)
                    else:
                        print(f"Could not determine filename for {page_data['image_url']}. Skipping download.")

            for link in new_links:
                if link not in visited_urls:
                    urls_to_visit.append(link)

    # Save all scraped data to a JSON file
    output_json_path = os.path.join(OUTPUT_DIR, "photoai_data.json")
    with open(output_json_path, 'w', encoding='utf-8') as f:
        json.dump(all_scraped_data, f, ensure_ascii=False, indent=4)
    print(f"Scraping complete. Data saved to {output_json_path}")

if __name__ == "__main__":
    main()