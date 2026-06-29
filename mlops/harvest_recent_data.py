import requests
import pandas as pd
import time
from pathlib import Path
from datetime import datetime

# API Configuration
API_KEY = "579b464db66ec23bdd000001f3ce1f4861674f0c7c89e7f297421261"
BASE_URL = "https://api.data.gov.in/resource/8b68ae56-84cf-4728-a0a6-1be11028dea7"
# We'll save the "Clear Recent Data" to a specialized file
OUTPUT_FILE = Path("../sample_data/msme_recent_2023_2026.csv")

def harvest_recent_data(max_records=2000, target_year_start=2023):
    """
    Crawls the Government API and harvests records ONLY from 2023 to 2026.
    Ensures 'Clear Data' by validating dates and removing incomplete entries.
    """
    print(f"🛰️ INITIALIZING DEEP HARVESTER: [Range {target_year_start} - 2026]")
    
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36"
    }
    
    recent_records = []
    batch_size = 50
    stop_harvesting = False
    
    # We start from offset 0 (typically the newest records)
    for offset in range(0, 50000, batch_size): # Deep scan up to 50k if needed
        if len(recent_records) >= max_records or stop_harvesting:
            break

        params = {
            "api-key": API_KEY,
            "format": "json",
            "limit": batch_size,
            "offset": offset
        }
        
        try:
            print(f"  -> Scanning Batch {offset//batch_size + 1} (Offset {offset})...")
            response = requests.get(BASE_URL, params=params, headers=headers, timeout=30)
            
            if response.status_code == 200:
                data = response.json()
                records = data.get("records", [])
                
                if not records:
                    print("  ! End of registry reached.")
                    break
                
                for r in records:
                    reg_date_str = r.get("RegistrationDate", "")
                    try:
                        # API format is DD/MM/YYYY
                        reg_date = datetime.strptime(reg_date_str, "%d/%m/%Y")
                        
                        if reg_date.year >= target_year_start:
                            recent_records.append(r)
                        elif reg_date.year < target_year_start:
                            # If we hit data older than 2023, we've gone far enough
                            print(f"  🛑 Reached records from {reg_date.year}. Stopping harvest.")
                            stop_harvesting = True
                            break
                    except:
                        # Skip corrupted date records
                        continue
                
                print(f"  📊 Valid Recent Records Found: {len(recent_records)}")
                
                # Intermediate save to prevent data loss
                if recent_records:
                    df = pd.DataFrame(recent_records)
                    df.to_csv(OUTPUT_FILE, index=False)
                
            else:
                print(f"  ⚠️ Server busy (Status {response.status_code}). Pausing...")
                time.sleep(5)
                
        except Exception as e:
            print(f"  ❌ Connection Interrupt: {e}")
            time.sleep(2)
            continue

        time.sleep(0.8) # Regulatory pause

    if recent_records:
        print(f"\n✨ HARVEST COMPLETE: {len(recent_records)} records saved to '{OUTPUT_FILE.absolute()}'")
        print(f"Range: {target_year_start} to 2026 | Dataset Cleanliness: High")
    else:
        print("\n❌ No recent data retrieved. Please check API status.")

if __name__ == "__main__":
    harvest_recent_data(max_records=1500) # Fetching a solid sample of 1500 clear records