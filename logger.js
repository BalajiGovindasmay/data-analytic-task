// logger.js
export function withLogging(fn) {
  const wrapped = async (...args) => {
    const input = args[0];
    const inputSize = Array.isArray(input) ? input.length : (input ? 1 : 0);
    console.log(`▶️ [${fn.name}] START — input size: ${inputSize}`);
     // globalThis - standard way to access the global object in any JavaScript environment and 
     // emitProgress - emitProgress is a function you attach to globalThis to broadcast workflow updates to all WebSocket clients.
    if (globalThis.emitProgress) {
      globalThis.emitProgress({ task: fn.name, status: "start" });
    }
    const result = await fn(...args);
    const outputSize = Array.isArray(result) ? result.length : (result ? 1 : 0);
    console.log(`✅ [${fn.name}] DONE — output size: ${outputSize}`);
    if (globalThis.emitProgress) {
      globalThis.emitProgress({ task: fn.name, status: "done" });
    }
    return result;
  };
  Object.defineProperty(wrapped, "name", { value: fn.name }); 
  return wrapped;
}
