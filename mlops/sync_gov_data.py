import requests
import pandas as pd
import time
from pathlib import Path

# API Configuration
API_KEY = "579b464db66ec23bdd000001f3ce1f4861674f0c7c89e7f297421261"
BASE_URL = "https://api.data.gov.in/resource/8b68ae56-84cf-4728-a0a6-1be11028dea7"
OUTPUT_FILE = Path("../sample_data/msme_master_seed.csv")

def sync_data(total_records=1500, batch_size=10, target_state="KERALA"):
    """
    Production-grade sync script targeting specific states for high-density data.
    """
    print(f"📡 Initializing targeted MSME Sync Hub for {target_state}...")
    
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    }
    
    all_records = []
    
    # Load existing data to append
    if OUTPUT_FILE.exists():
        try:
            all_records = pd.read_csv(OUTPUT_FILE).to_dict('records')
            print(f"📦 Loaded {len(all_records)} existing records from cache.")
        except: pass

    # Filter for the target state in our current pool to see how much more we need
    existing_target_count = len([r for r in all_records if str(r.get('State', '')).upper() == target_state])
    print(f"📍 Current {target_state} records in pool: {existing_target_count}")

    for offset in range(0, 10000, batch_size): # Scan deeper into the gov database
        if existing_target_count >= total_records:
            print(f"✅ Target reached for {target_state}.")
            break

        params = {
            "api-key": API_KEY,
            "format": "json",
            "limit": batch_size,
            "offset": offset,
            "filters[State]": target_state
        }
        
        success = False
        for attempt in range(3):
            try:
                print(f"  -> {target_state} Sync | Offset {offset} (Attempt {attempt+1})...")
                response = requests.get(BASE_URL, params=params, headers=headers, timeout=30)
                
                if response.status_code == 200:
                    data = response.json()
                    records = data.get("records", [])
                    if not records:
                        print("  ! No more records for this filter.")
                        existing_target_count = total_records # Break outer loop
                        break
                    
                    all_records.extend(records)
                    existing_target_count += len(records)
                    print(f"  ✅ Batch retrieved. {target_state} Pool: {existing_target_count}")
                    
                    # Save progress
                    pd.DataFrame(all_records).drop_duplicates(subset=['EnterpriseName', 'RegistrationDate']).to_csv(OUTPUT_FILE, index=False)
                    
                    success = True
                    break
                else:
                    time.sleep(2 * (attempt + 1))
            except Exception as e:
                time.sleep(3)
        
        if not success: break
        time.sleep(0.5)

    print(f"\n✨ TARGETED SYNC COMPLETE: {len(all_records)} total records in Master Seed.")

if __name__ == "__main__":
    sync_data()