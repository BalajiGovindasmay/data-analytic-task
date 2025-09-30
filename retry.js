export function withRetry(fn, baseOptions = {}, overrideOptions = {}) {
  const wrapped = async (...args) => {
    const { maxAttempts = 5, backoffMs = 1000, failFast = true } = { ...baseOptions, ...overrideOptions };
    let attempt = 0;

    while (attempt < maxAttempts) {
      try {
        return await fn(...args);
      } catch (err) {
        attempt++;
        console.error(`❌ Error in ${fn.name}, attempt ${attempt}: ${err.message}`);
         // globalThis - standard way to access the global object in any JavaScript environment and 
         // emitProgress - emitProgress is a function you attach to globalThis to broadcast workflow updates to all WebSocket clients.
        if (attempt >= maxAttempts) {
          if (globalThis.emitProgress) {
            globalThis.emitProgress({ task: fn.name, status: "error" }); // will now match
          }
          if (failFast) throw err;
          console.warn(`Task ${fn.name} failed after ${maxAttempts} attempts. Skipping...`);
          return null;
        }
        await new Promise(res => setTimeout(res, backoffMs * attempt));
      }
    }
  };
  Object.defineProperty(wrapped, "name", { value: fn.name }); 
  return wrapped;
}
