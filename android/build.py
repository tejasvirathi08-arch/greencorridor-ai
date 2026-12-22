"""Local Android demo builder. Requires Python 3, keytool and Java 17+."""
from pathlib import Path
import os, secrets, subprocess, zipfile, struct, shutil
from dex import dex
from resources import manifest,resources
root=Path(__file__).resolve().parent
repo=root.parent
work=root/'build'
work.mkdir(exist_ok=True)
keys=root/'.private'
keys.mkdir(exist_ok=True,mode=0o700)
jdk=Path(os.environ.get('JAVA_HOME',''))/'bin'
def tool(name):
    exe=jdk/(name+('.exe' if os.name=='nt' else ''))
    if os.environ.get('JAVA_HOME') and exe.is_file():return str(exe)
    resolved=shutil.which(name)
    if not resolved:raise SystemExit('Set JAVA_HOME to a JDK installation with java and keytool')
    return resolved
def shell(name,*args):
    subprocess.run([tool(name),*args],cwd=root,check=True)
pw=keys/'password.txt'
if not pw.exists() and (keys/'exercise.p12').exists():raise SystemExit('Restore the password for the existing signing key')
if not pw.exists():
    pw.write_text(secrets.token_hex(32),encoding='ascii')
os.environ['GC_KEYPASS']=pw.read_text(encoding='ascii').strip()
if not (keys/'exercise.p12').exists():
    shell('keytool','-genkeypair','-alias','exercise','-keystore','.private/exercise.p12','-storetype','PKCS12','-storepass:env','GC_KEYPASS','-dname','CN=GreenCorridor Offline Exercise','-keyalg','RSA','-keysize','4096','-validity','7000','-noprompt')
catalog=(repo/'backend/catalog.mjs').read_text(encoding='utf-8')
network=(repo/'backend/network.mjs').read_text(encoding='utf-8')
network=network[network.index('export function pickupIndex'):network.index('export function conditions')]+network[network.index('export function plan'):]
bundle=(catalog+'\n'+network).replace('export ','')
(work/'network.js').write_text(bundle,encoding='utf-8')
files={'res/xml/network_security_config.xml':manifest(root/'network_security_config.xml',True),'AndroidManifest.xml':manifest(root/'AndroidManifest.xml'),'classes.dex':dex(),'resources.arsc':resources(),
       'res/drawable/launcher.png':(repo/'portal/icon-192.png').read_bytes(),'assets/network.js':bundle.encode()}
for src in (root/'web').iterdir():
    if src.is_file():files['assets/'+src.name]=src.read_bytes()
with zipfile.ZipFile(work/'unsigned.apk','w') as archive:
    for name,data in files.items():
        info=zipfile.ZipInfo(name)
        info.compress_type=zipfile.ZIP_STORED
        padding=(-(archive.fp.tell()+30+len(name)))%4
        if padding:info.extra=struct.pack('<HH',0xcafe,padding)+bytes(padding)
        archive.writestr(info,data)
(repo/'dist'/'Android').mkdir(parents=True,exist_ok=True)
shell('java','ApkSigner.java')
apk=repo/'dist'/'Android'/'GreenCorridor-AI.apk'
with zipfile.ZipFile(apk) as archive:
    assert archive.testzip() is None
    for name,data in files.items():
        item=archive.getinfo(name)
        assert (item.header_offset+30+len(name)+len(item.extra))%4==0
        assert archive.read(name)==data
print(apk,apk.stat().st_size,'bytes')
