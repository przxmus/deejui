/**
* | output |
* | --- |
* | "Confirm position" |
*
* @param {Calibration_Confirm_PositionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_confirm_position: ((inputs?: Calibration_Confirm_PositionInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Calibration_Confirm_PositionInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Calibration_Confirm_PositionInputs = {};
