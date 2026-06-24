#!/usr/bin/env python3
"""
Google Maps Destination Scraper for SPK-rekomendasi-wisata
Generates SQL INSERT statements matching server/src/config/seed.sql format

Usage:
1. Get Google Places API key from: https://console.cloud.google.com/apis/credentials
2. Enable 'Places API' for your project
3. Set environment variable: $env:GOOGLE_API_KEY='your-key' (Windows)
4. Run: python scripts/scrape_destinations.py

Output format: INSERT INTO destinations (...) VALUES (...)
Matches seed.sql schema: destination_name, description, longlat, image, category, rating, harga_tiket, jumlah_pengunjung
"""

import os
from typing import List, Dict

try:
    import requests
    HAS_REQUESTS = True
except ImportError:
    HAS_REQUESTS = False


def fetch_places_api(keyword: str, api_key: str, location: str = "-7.68,109.25", radius: int = 50000) -> List[Dict]:
    """
    Fetch places using Google Places Nearby Search API.
    
    Args:
        keyword: Search term (e.g., 'wisata', 'pantai')
        api_key: Google Places API key
        location: Lat,lng format (default: Kebumen center)
        radius: Search radius in meters (default: 50km)
    """
    if not HAS_REQUESTS:
        raise ImportError("pip install requests")
    
    url = "https://maps.googleapis.com/maps/api/place/nearbysearch/json"
    params = {
        "key": api_key,
        "location": location,
        "radius": radius,
        "keyword": keyword,
    }
    
    response = requests.get(url, params=params, timeout=30)
    response.raise_for_status()
    
    return response.json().get("results", [])


def fetch_place_details(place_id: str, api_key: str) -> Dict:
    """Fetch detailed info for a specific place."""
    url = "https://maps.googleapis.com/maps/api/place/details/json"
    params = {
        "key": api_key,
        "place_id": place_id,
        "fields": "name,formatted_address,geometry,formatted_phone_number,opening_hours,reviews",
    }
    
    response = requests.get(url, params=params, timeout=30)
    response.raise_for_status()
    
    return response.json().get("result", {})


def categorize_place(types: List[str]) -> str:
    """Map Google Place types to our categories."""
    type_mapping = {
        "beach": "pantai",
        "natural_feature": "alam",
        "park": "alam",
        "tourist_attraction": "alam",
        "place_of_worship": "religi",
        "mosque": "religi",
        "church": "religi",
        "temple": "religi",
        "museum": "edukasi",
        "zoo": "edukasi",
        "food": "kuliner",
        "restaurant": "kuliner",
        "meal_delivery": "kuliner",
        "meal_takeaway": "kuliner",
        "amusement_park": "keluarga",
        "aquarium": "keluarga",
        "art_gallery": "sejarah",
    }
    
    for place_type in types:
        if place_type in type_mapping:
            return type_mapping[place_type]
    return "alam"


def escape_sql(value: str) -> str:
    """Escape single quotes for SQL strings."""
    return value.replace("'", "''") if value else ""


def generate_sql_insert(destinations: List[Dict]) -> str:
    """Generate SQL INSERT matching seed.sql format."""
    if not destinations:
        return ""
    
    header = "INSERT INTO destinations (destination_name, description, longlat, image, category, rating, harga_tiket, jumlah_pengunjung) VALUES"
    rows = []
    
    for d in destinations:
        name = escape_sql(d.get("name", ""))
        desc = escape_sql(d.get("description", d.get("vicinity", "Deskripsi belum tersedia")))
        geometry = d.get("geometry", {})
        location = geometry.get("location", {})
        lat = location.get("lat", 0)
        lng = location.get("lng", 0)
        
        # Price level: 0-4 maps to rough ticket prices
        price_level = d.get("price_level", 0)
        harga_tiket = [0, 5000, 10000, 15000, 20000][min(price_level, 4)]
        
        image_name = d.get("name", "default").lower().replace(" ", "-")
        image = d.get("image", f"https://example.com/{image_name}.jpg")
        
        rows.append(
            f"('{name}', '{desc}', '{lat},{lng}', '{image}', "
            f"'{d.get('category', categorize_place(d.get('types', [])))}', "
            f"{d.get('rating', 0)}, "
            f"{harga_tiket}, "
            f"{d.get('user_ratings_total', 0)})"
        )
    
    return header + "\n" + ",\n".join(rows) + ";"


def main():
    api_key = os.getenv("GOOGLE_API_KEY")
    
    if not api_key:
        print(__doc__)
        print("\n" + "=" * 60)
        print("SAMPLE TEMPLATE OUTPUT (set GOOGLE_API_KEY to use real data):")
        print("=" * 60)
        
        sample_sql = generate_sql_insert([{
            "name": "Pantai Contoh",
            "description": "Pantai dengan pemandangan indah di Kebumen",
            "category": "pantai",
            "rating": 4.5,
            "user_ratings_total": 10000,
            "geometry": {"location": {"lat": -7.68, "lng": 109.25}},
        }])
        print(sample_sql)
        return
    
    queries = ["wisata", "pantai", "tempat wisata"]
    all_destinations = []
    
    for query in queries:
        try:
            places = fetch_places_api(query, api_key)
            for place in places:
                place["category"] = categorize_place(place.get("types", []))
                place["description"] = place.get("vicinity", "")
                all_destinations.append(place)
            print(f"Fetched {len(places)} from '{query}'")
        except Exception as e:
            print(f"Error fetching '{query}': {e}")
    
    # Deduplicate by place_id
    seen = set()
    unique = []
    for d in all_destinations:
        pid = d.get("place_id")
        if pid and pid not in seen:
            seen.add(pid)
            unique.append(d)
    
    sql = generate_sql_insert(unique)
    
    output_file = "generated_destinations.sql"
    with open(output_file, "w", encoding="utf-8") as f:
        f.write(sql)
    
    print(f"\nGenerated {len(unique)} destinations to {output_file}")


if __name__ == "__main__":
    main()