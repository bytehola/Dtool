const { resolve } = require("path");
const { rmSync } = require("fs");


const lists = [
    "packages/dtool-adapter/base",
    "packages/dtool-adapter/chrome",
    "packages/dtool-adapter/edge",
    "packages/dtool-adapter/firefox",
    "packages/dtool-adapter/tauri",
    "packages/dtool-adapter/utools",
    "packages/dtool-adapter/web",
    "packages/dtool-config",
    "packages/dtool-core",
    "packages/dtool-site",
];

lists.forEach(item => {
    let removePath = resolve(__dirname, `${item}/dist/`);
    console.log(removePath);
    rmSync(removePath, { recursive: true, force: true });
    removePath = resolve(__dirname, `${item}/node_modules/`);
    console.log(removePath);
    rmSync(removePath, { recursive: true, force: true });
});
rmSync(resolve(__dirname, `node_modules/`), { recursive: true, force: true });
