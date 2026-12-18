// AudioWorklet: slices the input into 512-sample blocks and posts them with
// their audio-clock end time. Analysis runs on the main thread (shared engine).
class OvanoCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.hop = 512;
    this.buf = new Float32Array(this.hop);
    this.pos = 0;
  }
  process(inputs, outputs) {
    const input = inputs[0];
    const ch = input && input[0];
    if (ch) {
      for (let i = 0; i < ch.length; i++) {
        this.buf[this.pos++] = ch[i];
        if (this.pos === this.hop) {
          // time of the last sample in this block
          const end = currentTime + (i + 1) / sampleRate;
          this.port.postMessage({ s: this.buf, t: end }, [this.buf.buffer]);
          this.buf = new Float32Array(this.hop);
          this.pos = 0;
        }
      }
    }
    const out = outputs[0];
    if (out) for (const o of out) o.fill(0);
    return true;
  }
}
registerProcessor('ovano-capture', OvanoCapture);
