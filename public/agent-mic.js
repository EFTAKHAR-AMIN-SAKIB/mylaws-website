// Turns microphone sound into 16 kHz, 16-bit mono pieces of 40 ms, off the main thread (Agent Mode).
class AgentMic extends AudioWorkletProcessor {
  constructor() {
    super();
    this.step = sampleRate / 16000;
    this.pos = 0; // where the next output sample starts, in input samples
    this.sum = 0;
    this.n = 0;
    this.out = new Int16Array(640);
    this.fill = 0;
    this.energy = 0;
  }
  process(inputs) {
    const input = inputs[0] && inputs[0][0];
    if (!input) return true;
    // Average the input samples that fall in each output sample: a simple low-pass and resample in one.
    for (let i = 0; i < input.length; i++) {
      this.sum += input[i];
      this.n++;
      this.pos += 1;
      if (this.pos >= this.step) {
        this.pos -= this.step;
        const v = Math.max(-1, Math.min(1, this.sum / this.n));
        this.sum = 0;
        this.n = 0;
        this.energy += v * v;
        this.out[this.fill++] = v < 0 ? v * 32768 : v * 32767;
        if (this.fill === this.out.length) {
          const level = Math.sqrt(this.energy / this.fill);
          const pcm = this.out.buffer;
          this.port.postMessage({ pcm, level }, [pcm]);
          this.out = new Int16Array(640);
          this.fill = 0;
          this.energy = 0;
        }
      }
    }
    return true;
  }
}
registerProcessor('agent-mic', AgentMic);
