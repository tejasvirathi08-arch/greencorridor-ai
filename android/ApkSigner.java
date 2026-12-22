import java.io.*;
import java.nio.*;
import java.nio.file.*;
import java.security.*;
import java.util.Arrays;

// APK signature scheme v2 for a single local exercise signer, with no ZIP comment.
class ApkSigner {
    static byte[] join(byte[]... parts) {
        var out=new ByteArrayOutputStream();
        for (byte[] p:parts) out.writeBytes(p);
        return out.toByteArray();
    }
    static ByteBuffer le(byte[] b){return ByteBuffer.wrap(b).order(ByteOrder.LITTLE_ENDIAN);}
    static byte[] u32(int n){return le(new byte[4]).putInt(n).array();}
    static byte[] u64(long n){return le(new byte[8]).putLong(n).array();}
    static byte[] field(byte[] b){return join(u32(b.length),b);}
    static byte[] digest(byte[]... sections) throws Exception {
        var parts=new ByteArrayOutputStream();
        MessageDigest hash=MessageDigest.getInstance("SHA-256");
        for(byte[] data:sections){
            for(int i=0;i<data.length;i+=1048576){
                int n=Math.min(1048576,data.length-i);
                hash.update((byte)0xa5);
                hash.update(u32(n));
                hash.update(data,i,n);
                parts.writeBytes(hash.digest());
            }
        }
        return hash.digest(join(new byte[]{0x5a},u32(parts.size()/32),parts.toByteArray()));
    }
    public static void main(String[] args) throws Exception {
        var input=Files.readAllBytes(Path.of("build/unsigned.apk"));
        int end=input.length-22;
        if(le(input).getInt(end)!=0x06054b50)throw new IOException("Unsupported ZIP");
        int central=le(input).getInt(end+16);
        var data=Arrays.copyOfRange(input,0,central);
        var directory=Arrays.copyOfRange(input,central,end);
        var footer=Arrays.copyOfRange(input,end,input.length);
        char[] password=System.getenv("GC_KEYPASS").toCharArray();
        var store=KeyStore.getInstance(new File(".private/exercise.p12"),password);
        var cert=store.getCertificate("exercise");
        byte[] alg=u32(0x0103);
        var signedData=join(field(field(join(alg,field(digest(data,directory,footer))))),
                            field(field(cert.getEncoded())),field(new byte[0]));
        Signature sig=Signature.getInstance("SHA256withRSA");
        sig.initSign((PrivateKey)store.getKey("exercise",password));
        sig.update(signedData);
        var signature=sig.sign();
        var signer=join(field(signedData),field(field(join(alg,field(signature)))),field(cert.getPublicKey().getEncoded()));
        var pair=join(u32(0x7109871a),field(field(signer)));
        var length=u64(pair.length+32);
        var block=join(length,u64(pair.length),pair,length,"APK Sig Block 42".getBytes("US-ASCII"));
        le(footer).putInt(16,central+block.length);
        Files.write(Path.of("../dist/Android/GreenCorridor-AI.apk"),join(data,block,directory,footer));
    }
}
