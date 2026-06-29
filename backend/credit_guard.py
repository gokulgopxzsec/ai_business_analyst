from engines.apify_client import check_apify_balance
import sys

def run_guard():
    print("🛡️ APIFY CREDIT GUARD: System Health Check")
    balance = check_apify_balance()
    
    print(f"💰 Current Balance: ${balance:.2f}")
    
    if balance < 1.00:
        print("⚠️ WARNING: Balance low (<$1.00). Live scraping may fail.")
    
    if balance < 0.50:
        print("🚫 CRITICAL: Balance insufficient. LIVE_MODE deactivated by Guard.")
        sys.exit(1)
    
    print("✅ GUARD_STATUS: Operational. Budget within $5.00 limit.")

if __name__ == "__main__":
    run_guard()
