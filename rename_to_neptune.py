import os
import re
import subprocess
from pathlib import Path

def replace_in_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
    except UnicodeDecodeError:
        return False
        
    new_content = content
    # Case sensitive replacements
    new_content = new_content.replace('Hermes', 'Neptune')
    new_content = new_content.replace('HERMES', 'NEPTUNE')
    new_content = new_content.replace('hermes', 'neptune')
    
    if new_content != content:
        with open(filepath, 'w', encoding='utf-8', newline='') as f:
            f.write(new_content)
        return True
    return False

def rename_files_and_dirs(root_path):
    # Rename files and directories from bottom up to avoid path invalidation
    renamed = False
    for root, dirs, files in os.walk(root_path, topdown=False):
        if '.git' in root or 'node_modules' in root or '__pycache__' in root:
            continue
            
        for name in files + dirs:
            if 'hermes' in name.lower():
                old_path = os.path.join(root, name)
                
                # Maintain case of the replacement
                if 'hermes' in name:
                    new_name = name.replace('hermes', 'neptune')
                elif 'Hermes' in name:
                    new_name = name.replace('Hermes', 'Neptune')
                elif 'HERMES' in name:
                    new_name = name.replace('HERMES', 'NEPTUNE')
                else:
                    new_name = re.sub(r'hermes', 'neptune', name, flags=re.IGNORECASE)
                    
                new_path = os.path.join(root, new_name)
                
                # Use git mv if possible, else os.rename
                try:
                    subprocess.run(['git', 'mv', old_path, new_path], check=True, capture_output=True)
                except subprocess.CalledProcessError:
                    os.rename(old_path, new_path)
                print(f"Renamed {old_path} -> {new_path}")
                renamed = True
                
    return renamed

def process_repository(root_path):
    root = Path(root_path)
    count = 0
    for filepath in root.rglob('*'):
        if '.git' in str(filepath) or 'node_modules' in str(filepath) or '__pycache__' in str(filepath) or filepath.name == 'rename_to_neptune.py':
            continue
        if filepath.is_file():
            if replace_in_file(filepath):
                count += 1
                
    print(f"Updated contents in {count} files")
    
    # Run directory/file rename multiple times to catch nested renames
    while rename_files_and_dirs(root_path):
        pass

if __name__ == '__main__':
    process_repository('.')
