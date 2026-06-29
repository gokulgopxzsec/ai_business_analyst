import asyncio
from engines.market_data import update_vault, COMMAND_CENTER_TICKERS

async def main():
    # Sync first 10 for demonstration to avoid long wait
    await update_vault(COMMAND_CENTER_TICKERS[:10])
    print("🚀 Initial Vault Sync Complete.")

if __name__ == "__main__":
    asyncio.run(main())
