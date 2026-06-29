import pandas as pd
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import seaborn as sns

df = pd.DataFrame({'country': ['UK', 'Germany'], 'price': [100, 200]})
code = """
top = df.groupby('country')['price'].sum()
fig, ax = plt.subplots()
sns.barplot(x=top.index, y=top.values, ax=ax)
"""
try:
    my_globals = globals().copy()
    my_globals.update({'df': df, 'pd': pd, 'plt': plt, 'sns': sns})
    exec(code, my_globals)
    print('SUCCESS')
except Exception as e:
    import traceback
    traceback.print_exc()
