// Graphics memory of the KataGo worker. TensorFlow.js keeps every WebGPU
// buffer it has used for later and never gives one back. KataGo's search asks
// for batches of 1 to 16 positions, the game evaluation for 24, and every batch
// size has buffers of its own - so the memory grew until the card was full
// (13.12.2026: RX 7600 with 8 GB and the b18 net, the whole desktop session
// ended with it).
//
// Now: before a new buffer would go past the budget, the unused ones are given
// back. Unused means the GPU work with them has been submitted (tfjs releases
// them only then), so destroying them is safe.
import { BufferManager } from "@tensorflow/tfjs-backend-webgpu/dist/buffer_manager";

export const BUDGET_BYTES = 768 * 1024 * 1024;

type Manager = {
  freeBuffers: Map<string, GPUBuffer[]>;
  numFreeBuffers: number;
  numBytesAllocated: number;
  acquireBuffer: (
    size: number,
    usage: number,
    mapped?: boolean,
    reuse?: boolean,
  ) => GPUBuffer;
};

const proto = BufferManager.prototype as unknown as Manager;
const acquire = proto.acquireBuffer;

proto.acquireBuffer = function (
  this: Manager,
  size,
  usage,
  mapped = false,
  reuse = true,
) {
  const fits =
    reuse && (this.freeBuffers.get(`${size}_${usage}`)?.length ?? 0) > 0;
  if (
    !fits &&
    this.numFreeBuffers > 0 &&
    this.numBytesAllocated + size > BUDGET_BYTES
  ) {
    // The lists stay (emptied): releaseBuffer looks them up by their key.
    for (const buffers of this.freeBuffers.values()) {
      for (const buffer of buffers) {
        this.numBytesAllocated -= buffer.size;
        buffer.destroy();
      }
      buffers.length = 0;
    }
    this.numFreeBuffers = 0;
  }
  return acquire.call(this, size, usage, mapped, reuse);
};
