"""Assemble a clean release. Never include runtime state or signing material."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from tempfile import TemporaryDirectory
from subprocess import run
from hashlib import sha256
import os

root = Path(__file__).resolve().parents[1]
out = root/'dist'/'GreenCorridor-Final-Submission.zip'
files = {root/f for f in (
    'server.mjs','START-HERE.md','README.md','TRAINING.md',
    '.gitignore','check-project.bat','start.bat','start-training.bat','start-rehearsal.bat',
    'build-online.bat','check-supabase.bat','start-pilot.bat','connect-android.bat','dist/Android/GreenCorridor-AI.apk'
)}
online = root/'dist'/'online'/'index.html'
if online.is_file():
    page = online.read_text(encoding='utf-8')
    if 'sb_secret_' in page or 'sb_publishable_' not in page:
        raise ValueError('Check the public site configuration before packaging')
    files.add(online)
ignore = {'data','__pycache__','private-backups','.git','.private','build','node_modules','archive'}
exts = set('.js .mjs .css .html .png .jpg .pdf .pptx .py .json .md .sql .ino .ps1 .avi .webmanifest .dockerignore .yaml .java .xml'.split())
for folder in ('portal','console','public','backend','tests','docs','pilot','prototype','android'):
    for f in (root/folder).rglob('*'):
        if not f.is_file() or ignore.intersection(f.relative_to(root).parts):
            continue
        if f.suffix.lower() not in exts and f.name not in ('LICENSE','Dockerfile','LUCIDE-LICENSE.txt','requirements.txt'):
            raise ValueError('Unexpected file: '+str(f))
        files.add(f)
for f in files:
    if not f.is_file() or f.is_symlink() or not f.resolve().is_relative_to(root):
        raise ValueError(f)
    if any(term in f.name.lower() for term in ('password','secret','.env','.sqlite','.p12','.pem','.key')):
        raise ValueError(f)
checks = ['tests/team.mjs','tests/online.mjs','tests/supabase.mjs','tests/exercise.mjs','tests/driver.mjs','tests/operations.mjs','tests/citizen.mjs','tests/portal.mjs',
          'tests/submission.mjs','tests/shared.mjs','android/verify.mjs','tests/benchmark.mjs',
          'tests/pilot.mjs','tests/integration.mjs --handler']
with TemporaryDirectory(dir=out.parent) as temp:
    candidate=Path(temp)/out.name
    with ZipFile(candidate,'w',ZIP_DEFLATED) as z:
        for f in sorted(files):
            z.write(f,f.relative_to(root).as_posix())
    clean=Path(temp)/'extracted'
    with ZipFile(candidate) as z:
        assert z.testzip() is None
        assert len(z.namelist())==len(files)
        z.extractall(clean)
    for path in clean.rglob('*'):
        if path.suffix in ('.mjs','.js'):
            run(['node','--check',str(path)],cwd=clean,check=True)
    for command in checks:
        run(['node',*command.split()],cwd=clean,check=True)
    os.replace(candidate,out)
for f in (out,root/'dist'/'Android'/'GreenCorridor-AI.apk'):
    print(f.name,f.stat().st_size,sha256(f.read_bytes()).hexdigest())
print('Archive checked:',len(files),'files')
