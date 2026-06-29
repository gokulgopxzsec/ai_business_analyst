import pandas as pd
import numpy as np

def detect_anomalies(df: pd.DataFrame, rev_col: str, qty_col: str) -> list[dict]:
    """
    Scans the dataframe for statistical outliers using Z-Score analysis.
    Flags rows that are +/- 3 standard deviations from the mean.
    """
    anomalies = []

    def get_z_scores(series):
        if series.std() == 0:
            return np.zeros(len(series))
        return np.abs((series - series.mean()) / series.std())

    # 1. Revenue Anomalies
    if rev_col in df.columns:
        rev_data = pd.to_numeric(df[rev_col], errors='coerce').fillna(0)
        if len(rev_data) > 0 and rev_data.std() > 0:
            z_scores = get_z_scores(rev_data)
            outlier_indices = np.where(z_scores > 3)[0]

            for idx in outlier_indices[:3]: # Cap at 3 for UI clarity
                row = df.iloc[idx]
                anomalies.append({
                    "type": "Monetary",
                    "reason": f"High Revenue outlier detected: {rev_data.iloc[idx]:,.2f}",
                    "severity": "high" if z_scores[idx] > 5 else "medium",
                    "details": f"Index {idx} is {z_scores.iloc[idx] if hasattr(z_scores, 'iloc') else z_scores[idx]:.1f} standard deviations from mean."
                })

    # 2. Quantity/Volume Anomalies
    if qty_col in df.columns:
        qty_data = pd.to_numeric(df[qty_col], errors='coerce').fillna(0)
        if len(qty_data) > 0 and qty_data.std() > 0:
            z_scores = get_z_scores(qty_data)
            outlier_indices = np.where(z_scores > 3)[0]

            for idx in outlier_indices[:3]:
                anomalies.append({
                    "type": "Operational",
                    "reason": f"Unusual Quantity spike: {qty_data.iloc[idx]:,.0f} units",
                    "severity": "high" if z_scores[idx] > 5 else "medium",
                    "details": f"Unusually large volume in a single transaction (Z={z_scores.iloc[idx] if hasattr(z_scores, 'iloc') else z_scores[idx]:.1f})."
                })

    return anomalies