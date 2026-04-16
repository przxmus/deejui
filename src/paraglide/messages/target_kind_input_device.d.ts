/**
* | output |
* | --- |
* | "Input device" |
*
* @param {Target_Kind_Input_DeviceInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_input_device: ((inputs?: Target_Kind_Input_DeviceInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_Kind_Input_DeviceInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_Kind_Input_DeviceInputs = {};
