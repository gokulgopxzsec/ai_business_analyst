import requests
import time
import json
from pathlib import Path

# Configuration
API_URL = "http://localhost:8000"
TEST_FILE = Path("../sample_data/ecommerce_sales.csv")

# The "Golden Dataset" of evaluation queries
# Ranging from simple retrieval to complex aggregations
TEST_QUERIES = [
    # Level 1: Basic Retrieval & Sums
    "What is the total revenue?",
    "How many unique customers do we have?",
    "What is the total quantity of items sold?",
    
    # Level 2: Grouping & Filtering
    "What are the top 5 countries by total revenue?",
    "What is the average price of products sold in Germany?",
    "Which product has the highest quantity sold?",
    "How many orders were placed by CustomerNo 13069?",
    
    # Level 3: Time Series & Complex Logic
    "What is the month-over-month growth rate for the United Kingdom?",
    "What is the standard deviation of the prices?",
    "What was our best performing month in terms of revenue?",
    
    # Level 4: Edge Cases & Abstract Reasoning
    "HOW TO MAKE BETTER SALES",
    "List the top 3 least performing products.",
    "What is the average quantity per order?"
]

def run_benchmark():
    print(f"\n🚀 Starting AI Agent Benchmark Suite")
    print(f"Targeting: {API_URL}")
    print(f"Dataset: {TEST_FILE.name}")
    print("-" * 50)
    
    # 1. Upload Data
    print("Step 1: Uploading dataset and establishing session...")
    try:
        with open(TEST_FILE, "rb") as f:
            files = {"file": (TEST_FILE.name, f, "text/csv")}
            res = requests.post(f"{API_URL}/api/upload", files=files)
            res.raise_for_status()
            session_id = res.json()["session_id"]
            print(f"✅ Session established: {session_id}")
    except Exception as e:
        print(f"❌ Failed to upload data: {e}")
        return

    # 2. Run Queries
    print("\nStep 2: Executing Benchmark Queries...")
    print("-" * 80)
    
    results = []
    passed = 0
    failed = 0
    total_time = 0
    
    for i, query in enumerate(TEST_QUERIES, 1):
        print(f"[{i}/{len(TEST_QUERIES)}] Query: '{query}'")
        
        start_time = time.time()
        try:
            res = requests.post(
                f"{API_URL}/api/chat", 
                json={"session_id": session_id, "message": query},
                timeout=120
            )
            res.raise_for_status()
            answer = res.json().get("answer", "")
            
            latency = time.time() - start_time
            total_time += latency
            
            # Simple heuristic for failure: If the agent returned its error catch phrase
            if "encountered a persistent error" in answer or "AI MODEL MISSING" in answer:
                status = "FAILED"
                failed += 1
                error_reason = answer
            else:
                status = "PASSED"
                passed += 1
                error_reason = "None"
                
            print(f"  -> Status: {status} ({latency:.2f}s)")
            if status == "FAILED":
                print(f"  -> Error: {error_reason.split(':')[-1].strip()[:100]}...")
                
            results.append({
                "query": query,
                "status": status,
                "latency": latency,
                "answer": answer[:150] + "..." if len(answer) > 150 else answer
            })
            
        except Exception as e:
            latency = time.time() - start_time
            print(f"  -> Status: CRASHED ({latency:.2f}s)")
            print(f"  -> Error: {e}")
            failed += 1
            results.append({"query": query, "status": "CRASHED", "latency": latency, "answer": str(e)})

    # 3. Print Report
    print("\n" + "=" * 50)
    print("📊 BENCHMARK REPORT")
    print("=" * 50)
    
    accuracy = (passed / len(TEST_QUERIES)) * 100
    avg_latency = total_time / len(TEST_QUERIES) if len(TEST_QUERIES) > 0 else 0
    
    print(f"Total Queries:    {len(TEST_QUERIES)}")
    print(f"Success Rate:     {passed} Passed | {failed} Failed")
    print(f"Accuracy Score:   {accuracy:.1f}%")
    print(f"Average Latency:  {avg_latency:.2f} seconds/query")
    print(f"Total Time:       {total_time:.2f} seconds")
    
    print("\n📝 Execution Log saved to 'benchmark_results.json'")
    with open("benchmark_results.json", "w") as f:
        json.dump({
            "metrics": {
                "accuracy": accuracy,
                "avg_latency": avg_latency,
                "passed": passed,
                "failed": failed
            },
            "results": results
        }, f, indent=2)

if __name__ == "__main__":
    run_benchmark()