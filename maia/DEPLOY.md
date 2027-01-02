# Home and Maia

Start `node ui/serve.mjs` at the project root and open http://localhost:8800/. Choose a vehicle and **Deploy**. Escape or the return button goes Home. The standalone page at /maia/ opens at the station. Garage keeps Test drive on the open floor. Kenny removed the course button. Open `/drone/?course=1` directly for the obstacle course. The menu and its children must share an origin. The server only binds loopback. PORT can change the port and MAIA_IPV6=1 selects the IPv6 loopback address.

## Which Maia the game opens

Since 1 January 2027 Deploy opens `maia/live/`: the detailed city built in `maia/city`. After a rebuild there, run `sh maia/city/golive.sh` to swap it in; the version before it goes to `maia/live-before`. The simple-block map is kept as `maia/maia.html` with `maia/world.bin.gz`. To go back to it, point the two Maia entries in `ui/serve.mjs` and `ship-test/game-shortcut/main.js` at those files. Automata.app carries its own copy of main.js, so run `bash ship-test/tools/make-shortcut.sh game` after changing that file, with the app closed.

## Public surface

The menu waits for the child window's `maia` object. It polls `progress` (0–100) and `message` while `ready` is false. `failed` is empty on success and contains a reason on failure. A navigation error or 90 seconds without progress in a visible tab returns to Home. Escape also cancels a pending departure.

Once ready, call `pick(vehicleId)`, then `setDamage(parts)`. Each part has name, hurt (0–1) and gone. Pressing P or R first remembers the highest damage for each part. `readDamage()` returns those records, including any higher damage since. Save with the existing career API. Call `dispose()` and detach the iframe. Disposal is idempotent, ends the frame loop and pilot, destroys the GPU device and drops the map arrays. A fresh iframe is required for the next trip. The same-origin messages `maia-home` and `maia-error` are accepted only from that trip’s frame. Menus do not access the engine.

## Repeating the check

Run `PORT=8801 node ui/serve.mjs` then `node maia/roundtrip.mjs`. Open the printed address, select Check deployment. The harness uses an isolated loopback origin on 8877. It refuses an existing career, uses controlled damage and removes its own test save. Only the harness sees engine diagnostics. It checks all twelve trips, reload, the Garage drive, course availability and an intentional 404. Open `/impact` on the harness origin for the separate Vector GT crash, save, reload and part thumbnail check. Home, loading, Garage and the error screen are rendered from live DOM and canvas captures. Arrival is the WebGPU image alone. Stop the harness after use.
