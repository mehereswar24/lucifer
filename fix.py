import sqlite3
db = sqlite3.connect(r'C:\Users\Mehereswar\AppData\Local\neptune\state.db')
db.execute("UPDATE sessions SET billing_provider='openrouter' WHERE billing_provider='ollama-cloud' OR billing_provider IS NULL")
db.commit()
db.close()
