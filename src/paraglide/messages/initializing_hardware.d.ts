/**
* | output |
* | --- |
* | "Initializing hardware" |
*
* @param {Initializing_HardwareInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const initializing_hardware: ((inputs?: Initializing_HardwareInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Initializing_HardwareInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Initializing_HardwareInputs = {};
