import { defineConfig } from "cf/config";

export default defineConfig({
    accountId: "e40748de5807c8858fb98e5c95e1a3cc",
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
