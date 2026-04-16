/**
* | output |
* | --- |
* | "Finalizing profile..." |
*
* @param {Calibration_SavingInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_saving: ((inputs?: Calibration_SavingInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Calibration_SavingInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Calibration_SavingInputs = {};
