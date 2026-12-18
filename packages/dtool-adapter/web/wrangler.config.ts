import { defineWranglerConfig } from "wrangler/experimental-config";

export default defineWranglerConfig({
    assetsDirectory: "../../dtool-core/dist",
    dev: { types: { generate: false } },
});
