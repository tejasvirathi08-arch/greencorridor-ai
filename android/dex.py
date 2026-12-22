"""Build the two fixed classes documented in MainActivity.java."""
from pathlib import Path
import subprocess

def dex():
    root=Path(__file__).resolve().parent
    subprocess.run(['node','launcher.mjs'],cwd=root,check=True)
    return (root/'build/classes.dex').read_bytes()
