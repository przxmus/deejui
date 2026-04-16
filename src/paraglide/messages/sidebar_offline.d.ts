/**
* | output |
* | --- |
* | "Offline" |
*
* @param {Sidebar_OfflineInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const sidebar_offline: ((inputs?: Sidebar_OfflineInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Sidebar_OfflineInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Sidebar_OfflineInputs = {};
