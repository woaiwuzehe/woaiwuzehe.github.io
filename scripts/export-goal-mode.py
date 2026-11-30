"""Compatibility entry point for the committed schema-2 public evidence sync."""
from pathlib import Path
import runpy
if __name__ == '__main__':
    runpy.run_path(str(Path(__file__).with_name('sync-goal-mode.py')), run_name='__main__')
