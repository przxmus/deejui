/**
* | output |
* | --- |
* | "Output device" |
*
* @param {Target_Kind_Output_DeviceInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_output_device: ((inputs?: Target_Kind_Output_DeviceInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_Kind_Output_DeviceInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_Kind_Output_DeviceInputs = {};
