import pandas as pd
import os
from pathlib import Path

class KeralaEconomicsDB:
    def __init__(self):
        self.tertiary_df = None
        self.work_seekers_df = None
        self.data_dir = Path(__file__).parent.parent / "data"

    def initialize_data(self):
        """Loads CSV data into memory."""
        tertiary_path = self.data_dir / "trend-of-sector-share-of-tertiary-sector-from-2011-12-to-2024-25.csv"
        work_seekers_path = self.data_dir / "district-wise-work-seekers.csv"

        if tertiary_path.exists():
            self.tertiary_df = pd.read_csv(tertiary_path)
            # Normalize column names for easier access
            self.tertiary_df.columns = [col.strip() for col in self.tertiary_df.columns]
        
        if work_seekers_path.exists():
            self.work_seekers_df = pd.read_csv(work_seekers_path)
            self.work_seekers_df.columns = [col.strip() for col in self.work_seekers_df.columns]

    def get_tertiary_trend(self):
        """Returns the trend of sector share of tertiary sector."""
        if self.tertiary_df is None:
            return []
        
        # Mapping 'Financial Year' to 'year' and 'GSDP at current prices' to 'gsdp'
        return self.tertiary_df[['Financial Year', 'GSDP at current prices']].rename(
            columns={'Financial Year': 'year', 'GSDP at current prices': 'gsdp'}
        ).to_dict(orient='records')

    def get_work_seekers(self, district: str = None):
        """Returns work seekers data, optionally filtered by district."""
        if self.work_seekers_df is None:
            return []
        
        df = self.work_seekers_df.copy()
        
        if district:
            # Case-insensitive search for district
            df = df[df['District'].str.lower() == district.lower()]
        
        results = []
        for _, row in df.iterrows():
            results.append({
                "district": row['District'],
                "general": int(row['General Work Seekers - Men']) + int(row['General Work Seekers - Women']),
                "professional": int(row['Professional Work Seekers - Men']) + int(row['Professional Work Seekers - Women']),
                "total": int(row['Total Work Seekers - Total'])
            })
        return results

# Singleton instance
kerala_db = KeralaEconomicsDB()
