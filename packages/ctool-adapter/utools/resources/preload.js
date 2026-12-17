// ZTools exposes the same API surface as uTools through window.ztools.
if (typeof window.utools === "undefined" && typeof window.ztools !== "undefined") {
    window.utools = window.ztools;
}
