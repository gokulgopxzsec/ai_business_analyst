import json
import os
from pathlib import Path

# Check both potential memory files
PATHS = [
    Path("../backend/state/analytical_memory.json"),
    Path("../backend/state/vector_memory.json")
]

def show_macro_rag():
    print("🧠 --- AI MACRO-FINANCIAL MEMORY AUDIT ---\n")
    
    found_any = False
    for path in PATHS:
        if not path.exists():
            continue
            
        print(f"📂 Checking Store: {path.name}...")
        try:
            with open(path, "r") as f:
                memory = json.load(f)
            
            # Filter for macro intelligence fragments
            macro_entries = [m for m in memory if "MACRO_INTELLIGENCE" in m.get("content", "")]
            
            if macro_entries:
                found_any = True
                print(f"📊 Found {len(macro_entries)} Market Baseline(s):\n")
                for i, entry in enumerate(macro_entries):
                    content = entry.get("content", "")
                    print(f"  [{i+1}] {content}")
                    print("-" * 60)
            else:
                print("  ! No macro baseline indexed in this store yet.")
                
        except Exception as e:
            print(f"  ❌ Error reading {path.name}: {e}")
            
    if not found_any:
        print("\n💡 HINT: To see the RAG data, go to the MARKETS_HUB in your browser and click on NIFTY 50 or USD/INR. This will trigger the auto-indexing of the 15-year baseline into the AI's memory.")

if __name__ == "__main__":
    show_macro_rag()