/* Local GIF89a encoder. Fixed 3-3-2 palette, bounded 9-bit literal streams.
   Clear before the dictionary reaches 512 entries; no external dependencies. */
(function(root){
class GifEncoder {
  constructor(width,height,transparent=false){this.width=width;this.height=height;this.transparent=transparent;this.parts=[];this.push([...new TextEncoder().encode('GIF89a'),width&255,width>>8,height&255,height>>8,247,0,0]);const palette=[];for(let i=0;i<256;i++)palette.push(Math.round((i>>5)*255/7),Math.round(((i>>2)&7)*255/7),Math.round((i&3)*255/3));this.push(palette);this.push([33,255,11,...new TextEncoder().encode('NETSCAPE2.0'),3,1,0,0,0]);}
  push(bytes){this.parts.push(Uint8Array.from(bytes));}
  frame(rgba,delay){const pixels=new Uint8Array(this.width*this.height);for(let i=0,j=0;i<rgba.length;i+=4,j++){let value=((rgba[i]>>5)<<5)|((rgba[i+1]>>5)<<2)|(rgba[i+2]>>6);pixels[j]=this.transparent?(rgba[i+3]<128?0:Math.max(1,value)):value;}
    this.push([33,249,4,this.transparent?9:4,delay&255,delay>>8,0,0,44,0,0,0,0,this.width&255,this.width>>8,this.height&255,this.height>>8,0,8]);
    const data=[];let bits=0,buffer=0;const code=n=>{buffer|=n<<bits;bits+=9;while(bits>=8){data.push(buffer&255);buffer>>>=8;bits-=8;}};
    for(let i=0;i<pixels.length;){code(256);const end=Math.min(i+250,pixels.length);while(i<end)code(pixels[i++]);}code(257);if(bits)data.push(buffer&255);
    for(let i=0;i<data.length;i+=255){const block=data.slice(i,i+255);this.push([block.length,...block]);}this.push([0]);
  }
  finish(){return new Blob([...this.parts,Uint8Array.of(59)],{type:'image/gif'});}
}
root.GifEncoder=GifEncoder;
})(globalThis);
