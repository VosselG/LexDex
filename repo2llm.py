import os
from datetime import datetime

# ==============================================================================
# CONFIGURATION & IGNORE SECTION
# ==============================================================================

# Directories to completely ignore (skip traversing inside them)
IGNORE_DIRS = {
    '.git', '__pycache__', 'node_modules', 'venv', 'env', 
    '.idea', '.vscode', 'build', 'dist', 'coverage', 'prompt',
    'Visuals', 'agentic-blueprints', 'assets' # <-- Added LexDex specific folders
}

# Specific file names to ignore
IGNORE_FILES = {
    '.gitignore', 'package-lock.json', 'yarn.lock', '.env', 
    '.DS_Store', 'Thumbs.db', '404.html',
    'dictionary.js' # <-- Added LexDex dictionary
}

# File extensions to ignore (usually binaries or non-text formats)
IGNORE_EXTENSIONS = {
    '.pyc', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', 
    '.exe', '.dll', '.pdf', '.zip', '.tar', '.gz', '.mp4', 
    '.mp3', '.wav', '.woff', '.woff2', '.ttf', '.eot'
}

# Output Configuration
OUTPUT_FOLDER = 'llm_export'
OUTPUT_FILE_PREFIX = 'repo_snapshot'

# ==============================================================================
# END OF CONFIGURATION
# ==============================================================================

# Automatically add the output folder and this script to the ignore list
IGNORE_DIRS.add(OUTPUT_FOLDER)
SCRIPT_NAME = os.path.basename(__file__)
IGNORE_FILES.add(SCRIPT_NAME)

def generate_tree(dir_path, prefix=""):
    """Recursively generates a visual directory tree structure."""
    tree_str = ""
    try:
        entries = sorted(os.listdir(dir_path))
    except PermissionError:
        return ""
        
    # Filter out ignored entries
    valid_entries =[]
    for entry in entries:
        full_path = os.path.join(dir_path, entry)
        if os.path.isdir(full_path):
            if entry in IGNORE_DIRS:
                continue
        else:
            if entry in IGNORE_FILES:
                continue
            _, ext = os.path.splitext(entry)
            if ext.lower() in IGNORE_EXTENSIONS:
                continue
        valid_entries.append(entry)

    entries_count = len(valid_entries)
    for i, entry in enumerate(valid_entries):
        is_last = (i == entries_count - 1)
        full_path = os.path.join(dir_path, entry)
        
        connector = "└── " if is_last else "├── "
        tree_str += f"{prefix}{connector}{entry}\n"
        
        if os.path.isdir(full_path):
            extension = "    " if is_last else "│   "
            tree_str += generate_tree(full_path, prefix + extension)
            
    return tree_str

def get_all_files(root_dir):
    """Walks the directory and returns a list of valid file paths."""
    file_paths =[]
    for root, dirs, files in os.walk(root_dir):
        # Modify dirs in-place to skip ignored directories
        dirs[:] =[d for d in dirs if d not in IGNORE_DIRS]
        
        for file in files:
            if file in IGNORE_FILES:
                continue
            _, ext = os.path.splitext(file)
            if ext.lower() in IGNORE_EXTENSIONS:
                continue
            
            file_paths.append(os.path.join(root, file))
    return sorted(file_paths)

def main():
    root_dir = os.getcwd()
    output_dir_path = os.path.join(root_dir, OUTPUT_FOLDER)
    
    # Generate timestamped filename
    timestamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
    output_filename = f"{OUTPUT_FILE_PREFIX}_{timestamp}.txt"
    output_file_path = os.path.join(output_dir_path, output_filename)
    
    # Create the output directory if it doesn't exist
    os.makedirs(output_dir_path, exist_ok=True)
    
    with open(output_file_path, "w", encoding="utf-8") as out_file:
        # 1. Write the Repository Tree
        out_file.write("=" * 60 + "\n")
        out_file.write("REPOSITORY DIRECTORY TREE\n")
        out_file.write("=" * 60 + "\n\n")
        
        out_file.write(f"{os.path.basename(root_dir)}/\n")
        out_file.write(generate_tree(root_dir))
        out_file.write("\n\n")
        
        # 2. Write the File Contents
        out_file.write("=" * 60 + "\n")
        out_file.write("REPOSITORY FILES CONTENTS\n")
        out_file.write("=" * 60 + "\n\n")
        
        all_files = get_all_files(root_dir)
        
        if not all_files:
            out_file.write("No files found to export.\n")
            
        for file_path in all_files:
            rel_path = os.path.relpath(file_path, root_dir)
            _, ext = os.path.splitext(file_path)
            
            # Remove the dot for markdown formatting (e.g., .py -> py)
            markdown_ext = ext.strip('.') if ext else 'txt'
            
            out_file.write(f"-" * 60 + "\n")
            out_file.write(f"File Path: {rel_path}\n")
            out_file.write(f"-" * 60 + "\n")
            out_file.write(f"```{markdown_ext}\n")
            
            try:
                with open(file_path, "r", encoding="utf-8") as f:
                    content = f.read()
                    out_file.write(content)
                    
                    # Ensure the code block ends on a new line
                    if content and not content.endswith('\n'):
                        out_file.write('\n')
            except UnicodeDecodeError:
                out_file.write("[Binary or unreadable file skipped]\n")
            except Exception as e:
                out_file.write(f"[Error reading file: {e}]\n")
                
            out_file.write("```\n\n")

    print(f"✅ Export successful!")
    print(f"📁 Exported to: {output_file_path}")

if __name__ == "__main__":
    main()