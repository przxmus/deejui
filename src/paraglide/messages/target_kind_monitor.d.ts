/**
* | output |
* | --- |
* | "Display brightness" |
*
* @param {Target_Kind_MonitorInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_monitor: ((inputs?: Target_Kind_MonitorInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_Kind_MonitorInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_Kind_MonitorInputs = {};
