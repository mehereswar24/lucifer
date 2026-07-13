import os
import re

def replace_case_insensitive(text):
    # Neptune -> Neptune
    text = re.sub(r'Neptune', 'Neptune', text)
    # NEPTUNE -> NEPTUNE
    text = re.sub(r'NEPTUNE', 'NEPTUNE', text)
    # neptune -> neptune
    text = re.sub(r'neptune', 'neptune', text)
    return text

def process_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
    except Exception:
        return False
        
    new_content = replace_case_insensitive(content)
    
    if new_content != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        return True
    return False

def rename_all(start_dir):
    # Walk bottom-up to rename files and directories safely
    for root, dirs, files in os.walk(start_dir, topdown=False):
        # Skip node_modules and .git
        if 'node_modules' in root or '.git' in root or '.gemini' in root or 'dist' in root:
            continue
            
        for name in files:
            filepath = os.path.join(root, name)
            process_file(filepath)
            
            if 'neptune' in name.lower():
                new_name = replace_case_insensitive(name)
                os.rename(filepath, os.path.join(root, new_name))
                
        for name in dirs:
            if 'node_modules' in name or '.git' in name or '.gemini' in name:
                continue
            if 'neptune' in name.lower():
                old_path = os.path.join(root, name)
                new_name = replace_case_insensitive(name)
                new_path = os.path.join(root, new_name)
                os.rename(old_path, new_path)

if __name__ == "__main__":
    rename_all("C:\\Users\\Mehereswar\\Downloads\\hermes-agent-main\\hermes-agent-main")
    print("Renamed all occurrences of Neptune to Neptune!")
