import json
import os
from pathlib import Path

# Path to your AI's persistent brain
MEMORY_FILE = Path("../backend/state/analytical_memory.json")

def inspect_brain():
    """
    Reads the high-performance local vector store and prints what the AI has learned.
    """
    if not MEMORY_FILE.exists():
        print(f"❌ Database not found at {MEMORY_FILE.absolute()}")
        return

    print(f"🧠 Connecting to AI High-Performance Local Brain\n")
    
    try:
        with open(MEMORY_FILE, "r") as f:
            memory = json.load(f)
    except Exception as e:
        print(f"❌ Error reading memory: {e}")
        return

    total_records = len(memory)
    print(f"📊 Total Learned Items: {total_records}")
    print("-" * 60)

    # Summarize by type
    stats = {}
    for entry in memory:
        mtype = entry["metadata"].get("type", "unknown")
        stats[mtype] = stats.get(mtype, 0) + 1

    for mtype, count in stats.items():
        print(f"📂 {mtype.upper()}: {count} records")

    print("\n🔍 MOST RECENT ENTRIES:")
    # Show the last 5 learned items
    for i, entry in enumerate(reversed(memory[-5:])):
        mtype = entry["metadata"].get("type", "unknown")
        content = entry["content"]
        print(f"  [{i+1}] [{mtype}] {content[:150]}...")
        print("-" * 40)

if __name__ == "__main__":
    inspect_brain()