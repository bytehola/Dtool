import { defineConfig } from "cf/config";

export default defineConfig({
    accountId: "49eb579897af66850798892dffa2b85f",
    worker: {
        name: "dtool",
        compatibilityDate: "2026-10-22",
        workersDev: true,
        observability: {
            enabled: true,
            logs: { enabled: true },
            traces: { enabled: true, headSamplingRate: 0.01 },
        },
    },
});
