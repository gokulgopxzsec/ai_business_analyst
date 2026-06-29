import pandas as pd
df = pd.DataFrame({'country': ['UK', 'Germany'], 'price': [100, 200]})

code = """
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

top = df.groupby('country')['price'].sum()
fig, ax = plt.subplots()
ax.bar(top.index, top.values)
"""

try:
    local_vars = {'df': df}
    exec(code, globals().copy(), local_vars)
    if 'fig' in local_vars:
        print('SUCCESS')
except Exception as e:
    import traceback
    traceback.print_exc()
