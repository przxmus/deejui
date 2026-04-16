/**
* | output |
* | --- |
* | "Device..." |
*
* @param {Target_Device_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_device_placeholder: ((inputs?: Target_Device_PlaceholderInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_Device_PlaceholderInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_Device_PlaceholderInputs = {};
