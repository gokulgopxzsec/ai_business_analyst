import json
import random
from pathlib import Path

# In a production environment, this would call a frontier model like GPT-4o 
# to generate highly diverse, complex pairs. For this pipeline setup,
# we use advanced templates to bootstrap our baseline training dataset.

COLUMNS = ['transactionno', 'date', 'productno', 'productname', 'price', 'quantity', 'customerno', 'country']

TEMPLATES = [
    {
        "question": "What is the total revenue for {country}?",
        "code": "country_data = df[df['country'] == '{country}']\ntotal = (country_data['price'] * country_data['quantity']).sum() if 'quantity' in df.columns else country_data['price'].sum()\nresult = f\"The total revenue for {country} is ${{total:.2f}}.\""
    },
    {
        "question": "How many orders were placed by customer {customer_id}?",
        "code": "orders = df[df['customerno'] == {customer_id}]['transactionno'].nunique()\nresult = f\"Customer {customer_id} placed {{orders}} orders.\""
    },
    {
        "question": "What is the average price of {product}?",
        "code": "avg_price = df[df['productname'] == '{product}']['price'].mean()\nresult = f\"The average price of {product} is ${{avg_price:.2f}}.\""
    },
    {
        "question": "What is the standard deviation of quantities ordered in {country}?",
        "code": "std_qty = df[df['country'] == '{country}']['quantity'].std()\nresult = f\"The standard deviation of quantities ordered in {country} is {{std_qty:.2f}}.\""
    }
]

COUNTRIES = ["United Kingdom", "Germany", "France", "Spain", "Australia", "Norway"]
CUSTOMERS = ["13069", "17490", "12433", "14646", "15311"]
PRODUCTS = ["Popcorn Holder", "Jumbo Bag Red Retrospot", "Party Bunting", "Regency Cakestand 3 Tier"]

def generate_dataset(num_samples=1000):
    print(f"🧬 Generating {num_samples} synthetic training examples...")
    dataset = []
    
    for _ in range(num_samples):
        template = random.choice(TEMPLATES)
        
        country = random.choice(COUNTRIES)
        customer = random.choice(CUSTOMERS)
        product = random.choice(PRODUCTS)
        
        question = template["question"].format(country=country, customer_id=customer, product=product)
        code = template["code"].format(country=country, customer_id=customer, product=product)
        
        # We format the data exactly how Llama 3 / HuggingFace expects it for fine-tuning
        system_prompt = f"You are an autonomous Senior Data Analyst.\nYou have a Pandas DataFrame loaded in memory as `df`.\nColumns: {COLUMNS}\nWrite Python code using Pandas to answer the user's question. Store the final conversational answer in `result`."
        
        dataset.append({
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": question},
                {"role": "assistant", "content": f"```python\n{code}\n```"}
            ]
        })
        
    output_file = Path("synthetic_training_data.jsonl")
    with open(output_file, "w") as f:
        for entry in dataset:
            f.write(json.dumps(entry) + "\n")
            
    print(f"✅ Saved training data to {output_file.absolute()}")
    print("This JSONL file is perfectly formatted for HuggingFace SFTTrainer (Unsloth)!")

if __name__ == "__main__":
    generate_dataset(1000)