// Attach only to the Web Audio graph of the game in the test tab.
export function captureAudio(){
  const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(target,...args){
    if(target===this.context.destination&&!window.endAudio){
      const sink=this.context.createMediaStreamDestination();connect.call(this,sink);
      const recorder=new MediaRecorder(sink.stream,{mimeType:'audio/webm;codecs=opus'}),chunks=[];
      recorder.ondataavailable=e=>chunks.push(e.data);
      recorder.start();const offset=performance.now();
      window.endAudio=async()=>{
        const end=performance.now();
        await new Promise(resolve=>{recorder.onstop=resolve;recorder.stop();});
        const data=await new Promise(resolve=>{
          const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob(chunks));
        });
        return {data,offset,end};
      };
    }
    return connect.call(this,target,...args);
  };
}
