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
        "fields": "name,formatted_address,geometry,formatted_phone_number,opening_hours,reviews,photos",
    }
    
    response = requests.get(url, params=params, timeout=30)
    response.raise_for_status()
    
    return response.json().get("result", {})


def build_photo_url(photo_reference: str, api_key: str, max_width: int = 400) -> str:
    """Build Google Maps Place Photo URL."""
    return (
        f"https://maps.googleapis.com/maps/api/place/photo"
        f"?maxwidth={max_width}&photoreference={photo_reference}&key={api_key}"
    )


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
        
        harga_tiket = d.get("harga_tiket", [0, 5000, 10000, 15000, 20000][min(d.get("price_level", 0), 4)])
        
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


def get_demo_destinations() -> List[Dict]:
    """Return demo destinations for fallback when API unavailable."""
    return [
        {"name": "Pantai Menganti", "description": "Pantai eksotis dengan pasir putih dan ombak yang menenangkan", "category": "pantai", "rating": 4.5, "user_ratings_total": 50000, "geometry": {"location": {"lat": -7.7365, "lng": 109.3505}}, "harga_tiket": 10000},
        {"name": "Air Terjun Curug Sewu", "description": "Air terjun bertingkat yang memukau dengan ketinggian sekitar 100 meter", "category": "alam", "rating": 4.3, "user_ratings_total": 30000, "geometry": {"location": {"lat": -7.7012, "lng": 109.3034}}, "harga_tiket": 15000},
        {"name": "Goa Jatijajar", "description": "Gua kapur alami dengan stalaktit dan stalagmit yang indah", "category": "alam", "rating": 4.4, "user_ratings_total": 25000, "geometry": {"location": {"lat": -7.6815, "lng": 109.2301}}, "harga_tiket": 20000},
        {"name": "Pantai Karangduwur", "description": "Pantai tersembunyi dengan tebing kapur menjulang tinggi", "category": "pantai", "rating": 4.1, "user_ratings_total": 40000, "geometry": {"location": {"lat": -7.7543, "lng": 109.2890}}, "harga_tiket": 10000},
        {"name": "Bukit Terong Kebumen", "description": "Bukit dengan formasi batuan alam yang unik", "category": "alam", "rating": 4.2, "user_ratings_total": 35000, "geometry": {"location": {"lat": -7.6834, "lng": 109.2654}}, "harga_tiket": 5000},
        {"name": "Pantai Rajegwesi", "description": "Pantai dengan pasir putih dan batu alam eksotis", "category": "pantai", "rating": 4.3, "user_ratings_total": 28000, "geometry": {"location": {"lat": -7.7289, "lng": 109.3156}}, "harga_tiket": 10000},
        {"name": "Makam Sunan Kalijaga", "description": "Objek religi bersejarah, wisata religi yang banyak dikunjungi", "category": "religi", "rating": 4.7, "user_ratings_total": 80000, "geometry": {"location": {"lat": -7.6890, "lng": 109.2512}}, "harga_tiket": 0},
        {"name": "Taman Bunga Kemuning", "description": "Taman bunga beragam warna dengan suasana yang sejuk", "category": "keluarga", "rating": 4.1, "user_ratings_total": 22000, "geometry": {"location": {"lat": -7.6543, "lng": 109.2987}}, "harga_tiket": 5000},
        {"name": "Museum Geologi Bandung", "description": "Museum dengan koleksi fosil dan mineral yang edukatif", "category": "edukasi", "rating": 4.3, "user_ratings_total": 15000, "geometry": {"location": {"lat": -7.6012, "lng": 109.2845}}, "harga_tiket": 10000},
        {"name": "Wana Wisata Grape Village", "description": "Kebun anggur dengan wisata petik dan kuliner lokal", "category": "kuliner", "rating": 4.4, "user_ratings_total": 18000, "geometry": {"location": {"lat": -7.6123, "lng": 109.3123}}, "harga_tiket": 20000},
        {"name": "Bukit Sekar Langit", "description": "Bukit dengan hamparan bunga edelweis yang indah", "category": "alam", "rating": 4.5, "user_ratings_total": 27000, "geometry": {"location": {"lat": -7.6767, "lng": 109.2734}}, "harga_tiket": 23000},
        {"name": "Terowonan Ambarawa", "description": "Terowongan kereta api bersejarah untuk fotografi", "category": "sejarah", "rating": 4.2, "user_ratings_total": 22000, "geometry": {"location": {"lat": -7.6456, "lng": 109.2912}}, "harga_tiket": 15000},
        {"name": "Dadapan Ecopark", "description": "Taman ekologis dengan aktivitas outbound dan wahana flying fox", "category": "keluarga", "rating": 4.3, "user_ratings_total": 16000, "geometry": {"location": {"lat": -7.6678, "lng": 109.3056}}, "harga_tiket": 18000},
        {"name": "Candi Cangkuang", "description": "Candi Hindu bersejarah dari abad ke-8", "category": "sejarah", "rating": 4.4, "user_ratings_total": 19000, "geometry": {"location": {"lat": -7.6567, "lng": 109.2834}}, "harga_tiket": 5000},
        {"name": "Pantai Wajak", "description": "Pantai dengan pasir hitam vulkanik yang unik", "category": "pantai", "rating": 3.9, "user_ratings_total": 12000, "geometry": {"location": {"lat": -7.7456, "lng": 109.3523}}, "harga_tiket": 5000},
        {"name": "Pantai Gebang Arum", "description": "Pantai dengan pasir putih yang luas dan pohon kelapa", "category": "pantai", "rating": 4.0, "user_ratings_total": 15000, "geometry": {"location": {"lat": -7.7389, "lng": 109.3678}}, "harga_tiket": 10000},
    ]


def main():
    api_key = os.getenv("GOOGLE_API_KEY")
    queries = ["wisata", "pantai", "tempat wisata"]
    all_destinations = []
    api_failed = False
    
    if api_key:
        for query in queries:
            try:
                places = fetch_places_api(query, api_key)
                for place in places:
                    place["category"] = categorize_place(place.get("types", []))
                    place["description"] = place.get("vicinity", "")
                    photos = place.get("photos", [])
                    if photos:
                        place["image"] = build_photo_url(photos[0].get("photo_reference", ""), api_key)
                    all_destinations.append(place)
                print(f"Fetched {len(places)} from '{query}'")
            except Exception as e:
                print(f"Error fetching '{query}': {e}")
                api_failed = True
    
    if api_failed or not all_destinations:
        print("\n" + "=" * 60)
        print("DEMO DATA OUTPUT (API unavailable or no results):")
        print("=" * 60)
        all_destinations = get_demo_destinations()
    
    sql = generate_sql_insert(all_destinations)
    
    output_file = "generated_destinations.sql"
    with open(output_file, "w", encoding="utf-8") as f:
        f.write(sql)
    
    print(f"\nGenerated {len(all_destinations)} destinations to {output_file}")
    print(sql)


if __name__ == "__main__":
    main()