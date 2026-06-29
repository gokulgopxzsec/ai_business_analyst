import sqlite3
import os
db_path = 'data/corporate_vault.db'
print(f"Checking: {os.path.abspath(db_path)}")
conn = sqlite3.connect(db_path)
cursor = conn.cursor()
cursor.execute("SELECT company_name, cin FROM companies")
for row in cursor.fetchall():
    print(row)
conn.close()
