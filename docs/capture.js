// Keep checkpoint work off the UI thread. No audio is sent over the network.
class Capture extends AudioWorkletProcessor{
 constructor(){
  super()
  this.block=new Float32Array(6400)
  this.offset=0
 }
 process(inputs){
  const mono=inputs[0]?.[0]
  if(mono)for(const sample of mono){
   this.block[this.offset++]=sample
   if(this.offset===this.block.length){
    this.port.postMessage(this.block)
    this.offset=0
   }
  }
  return true
 }
}
registerProcessor('capture',Capture)
