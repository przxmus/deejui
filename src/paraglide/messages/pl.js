/* eslint-disable */
/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */
/** @typedef {{}} App_TitleInputs */
/** @typedef {{}} App_DescriptionInputs */
/** @typedef {{}} App_Logo_AltInputs */
/** @typedef {{}} Initializing_HardwareInputs */
/** @typedef {{}} Nav_ChannelsInputs */
/** @typedef {{}} Nav_ConfigurationInputs */
/** @typedef {{}} Sidebar_StatusInputs */
/** @typedef {{}} Sidebar_LiveInputs */
/** @typedef {{}} Sidebar_OfflineInputs */
/** @typedef {{}} Sidebar_PortInputs */
/** @typedef {{}} Sidebar_UnsetInputs */
/** @typedef {{}} Sidebar_ChannelsInputs */
/** @typedef {{ count: NonNullable<unknown> }} Sidebar_Active_CountInputs */
/** @typedef {{}} Sidebar_VersionInputs */
/** @typedef {{}} Device_DisconnectInputs */
/** @typedef {{}} Device_ConnectInputs */
/** @typedef {{}} System_AlertInputs */
/** @typedef {{}} Channels_TitleInputs */
/** @typedef {{}} Channels_DescriptionInputs */
/** @typedef {{}} Channels_CalibrateInputs */
/** @typedef {{}} Settings_TitleInputs */
/** @typedef {{}} Settings_DescriptionInputs */
/** @typedef {{}} Settings_System_BehaviorInputs */
/** @typedef {{}} Settings_Hardware_InterfaceInputs */
/** @typedef {{}} Settings_Language_SectionInputs */
/** @typedef {{}} Settings_Language_LabelInputs */
/** @typedef {{}} Settings_Language_DescriptionInputs */
/** @typedef {{}} Settings_Language_EnglishInputs */
/** @typedef {{}} Settings_Language_PolishInputs */
/** @typedef {{}} Settings_Launch_On_Boot_LabelInputs */
/** @typedef {{}} Settings_Launch_On_Boot_DescInputs */
/** @typedef {{}} Settings_Launch_Minimized_LabelInputs */
/** @typedef {{}} Settings_Launch_Minimized_DescInputs */
/** @typedef {{}} Settings_Invert_Sliders_LabelInputs */
/** @typedef {{}} Settings_Invert_Sliders_DescInputs */
/** @typedef {{}} Settings_Exponential_Volume_LabelInputs */
/** @typedef {{}} Settings_Exponential_Volume_DescInputs */
/** @typedef {{}} Settings_Communication_PortInputs */
/** @typedef {{}} Settings_ScanningInputs */
/** @typedef {{}} Settings_Select_PortInputs */
/** @typedef {{}} Settings_No_Port_SelectedInputs */
/** @typedef {{}} Settings_Baud_RateInputs */
/** @typedef {{}} Settings_Auto_Reconnect_LabelInputs */
/** @typedef {{}} Settings_Auto_Reconnect_DescInputs */
/** @typedef {{}} Settings_Unmapped_ExclusionsInputs */
/** @typedef {{}} Update_AvailableInputs */
/** @typedef {{ version: NonNullable<unknown> }} Update_VersionInputs */
/** @typedef {{}} Update_InstallingInputs */
/** @typedef {{ progress: NonNullable<unknown> }} Update_DownloadingInputs */
/** @typedef {{}} Update_UpdatingInputs */
/** @typedef {{}} Update_InstallInputs */
/** @typedef {{}} Calibration_TitleInputs */
/** @typedef {{}} Calibration_All_ChannelsInputs */
/** @typedef {{ number: NonNullable<unknown> }} Calibration_ChannelInputs */
/** @typedef {{}} Calibration_Await_MinInputs */
/** @typedef {{}} Calibration_Capture_MinInputs */
/** @typedef {{}} Calibration_Await_MaxInputs */
/** @typedef {{}} Calibration_Capture_MaxInputs */
/** @typedef {{}} Calibration_SavingInputs */
/** @typedef {{}} Calibration_CompleteInputs */
/** @typedef {{}} Calibration_Profile_SavedInputs */
/** @typedef {{}} Common_CloseInputs */
/** @typedef {{}} Common_CancelInputs */
/** @typedef {{ seconds: NonNullable<unknown> }} Calibration_Wait_SecondsInputs */
/** @typedef {{}} Calibration_Confirm_PositionInputs */
/** @typedef {{}} Channel_Name_PlaceholderInputs */
/** @typedef {{ number: NonNullable<unknown> }} Channel_Name_AriaInputs */
/** @typedef {{ number: NonNullable<unknown> }} Channel_Fallback_NameInputs */
/** @typedef {{}} Channel_Needs_CalibrationInputs */
/** @typedef {{}} Channel_RecalibrateInputs */
/** @typedef {{}} Channel_CalibrateInputs */
/** @typedef {{}} Channel_Output_LevelInputs */
/** @typedef {{}} Channel_Assigned_TargetsInputs */
/** @typedef {{}} Channel_UnassignedInputs */
/** @typedef {{}} Target_DisplayInputs */
/** @typedef {{}} Target_RemoveInputs */
/** @typedef {{ target: NonNullable<unknown> }} Target_Remove_NamedInputs */
/** @typedef {{}} Target_Show_Less_AssignedInputs */
/** @typedef {{}} Target_Show_All_AssignedInputs */
/** @typedef {{}} Target_Show_LessInputs */
/** @typedef {{}} Target_Show_AllInputs */
/** @typedef {{ count: NonNullable<unknown> }} Target_Show_All_CountInputs */
/** @typedef {{}} Target_LoadingInputs */
/** @typedef {{}} Target_Process_PlaceholderInputs */
/** @typedef {{}} Target_Select_ProcessInputs */
/** @typedef {{}} Target_Device_PlaceholderInputs */
/** @typedef {{}} Target_Select_DeviceInputs */
/** @typedef {{}} Target_Display_PlaceholderInputs */
/** @typedef {{}} Target_Select_DisplayInputs */
/** @typedef {{}} Target_Browse_ExecutableInputs */
/** @typedef {{}} Target_Browse_ExeInputs */
/** @typedef {{}} Target_Kind_ProcessInputs */
/** @typedef {{}} Target_Kind_MasterInputs */
/** @typedef {{}} Target_Kind_SystemInputs */
/** @typedef {{}} Target_Kind_CurrentInputs */
/** @typedef {{}} Target_Kind_UnmappedInputs */
/** @typedef {{}} Target_Kind_Input_DeviceInputs */
/** @typedef {{}} Target_Kind_Output_DeviceInputs */
/** @typedef {{}} Target_Kind_MonitorInputs */
/** @typedef {{}} Target_Kind_MicrophoneInputs */


export const app_title = /** @type {(inputs: App_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Deej UI`)
};

export const app_description = /** @type {(inputs: App_DescriptionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Bardzo szybka i ultralekka aplikacja kontrolera w stylu deej dla Windows: audio i więcej (w tym jasność ekranów).`)
};

export const app_logo_alt = /** @type {(inputs: App_Logo_AltInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Logo Deej UI`)
};

export const initializing_hardware = /** @type {(inputs: Initializing_HardwareInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Inicjalizacja sprzętu`)
};

export const nav_channels = /** @type {(inputs: Nav_ChannelsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Kanały`)
};

export const nav_configuration = /** @type {(inputs: Nav_ConfigurationInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Konfiguracja`)
};

export const sidebar_status = /** @type {(inputs: Sidebar_StatusInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Status`)
};

export const sidebar_live = /** @type {(inputs: Sidebar_LiveInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aktywny`)
};

export const sidebar_offline = /** @type {(inputs: Sidebar_OfflineInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Offline`)
};

export const sidebar_port = /** @type {(inputs: Sidebar_PortInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Port`)
};

export const sidebar_unset = /** @type {(inputs: Sidebar_UnsetInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nie ustawiono`)
};

export const sidebar_channels = /** @type {(inputs: Sidebar_ChannelsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Kanały`)
};

export const sidebar_active_count = /** @type {(inputs: Sidebar_Active_CountInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.count} aktywne`)
};

export const sidebar_version = /** @type {(inputs: Sidebar_VersionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wersja`)
};

export const device_disconnect = /** @type {(inputs: Device_DisconnectInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Odłącz urządzenie`)
};

export const device_connect = /** @type {(inputs: Device_ConnectInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Połącz urządzenie`)
};

export const system_alert = /** @type {(inputs: System_AlertInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Alert systemowy`)
};

export const channels_title = /** @type {(inputs: Channels_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Kanały`)
};

export const channels_description = /** @type {(inputs: Channels_DescriptionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Skonfiguruj mapowania suwaków sprzętowych i kalibrację.`)
};

export const channels_calibrate = /** @type {(inputs: Channels_CalibrateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Kalibruj`)
};

export const settings_title = /** @type {(inputs: Settings_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Konfiguracja`)
};

export const settings_description = /** @type {(inputs: Settings_DescriptionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Zarządzaj podstawowym działaniem systemu i łącznością szeregową.`)
};

export const settings_system_behavior = /** @type {(inputs: Settings_System_BehaviorInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Zachowanie systemu`)
};

export const settings_hardware_interface = /** @type {(inputs: Settings_Hardware_InterfaceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Interfejs sprzętowy`)
};

export const settings_language_section = /** @type {(inputs: Settings_Language_SectionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Język`)
};

export const settings_language_label = /** @type {(inputs: Settings_Language_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Język aplikacji`)
};

export const settings_language_description = /** @type {(inputs: Settings_Language_DescriptionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Domyślny język jest brany z preferencji systemu. Niewspierane języki przełączają się na angielski.`)
};

export const settings_language_english = /** @type {(inputs: Settings_Language_EnglishInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Angielski`)
};

export const settings_language_polish = /** @type {(inputs: Settings_Language_PolishInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Polski`)
};

export const settings_launch_on_boot_label = /** @type {(inputs: Settings_Launch_On_Boot_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Uruchamiaj przy starcie systemu`)
};

export const settings_launch_on_boot_desc = /** @type {(inputs: Settings_Launch_On_Boot_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Automatycznie uruchamiaj Deej UI po zalogowaniu.`)
};

export const settings_launch_minimized_label = /** @type {(inputs: Settings_Launch_Minimized_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Uruchamiaj zminimalizowane`)
};

export const settings_launch_minimized_desc = /** @type {(inputs: Settings_Launch_Minimized_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Startuj po cichu w zasobniku systemowym.`)
};

export const settings_invert_sliders_label = /** @type {(inputs: Settings_Invert_Sliders_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Odwróć suwaki sprzętowe`)
};

export const settings_invert_sliders_desc = /** @type {(inputs: Settings_Invert_Sliders_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Odwróć kierunek odczytu fizycznych suwaków.`)
};

export const settings_exponential_volume_label = /** @type {(inputs: Settings_Exponential_Volume_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wykładnicza krzywa głośności`)
};

export const settings_exponential_volume_desc = /** @type {(inputs: Settings_Exponential_Volume_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Zapewnia większą precyzję przy niższej głośności.`)
};

export const settings_communication_port = /** @type {(inputs: Settings_Communication_PortInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Port komunikacyjny`)
};

export const settings_scanning = /** @type {(inputs: Settings_ScanningInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Skanowanie...`)
};

export const settings_select_port = /** @type {(inputs: Settings_Select_PortInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wybierz port...`)
};

export const settings_no_port_selected = /** @type {(inputs: Settings_No_Port_SelectedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nie wybrano portu`)
};

export const settings_baud_rate = /** @type {(inputs: Settings_Baud_RateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Prędkość transmisji`)
};

export const settings_auto_reconnect_label = /** @type {(inputs: Settings_Auto_Reconnect_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Automatyczne ponowne łączenie`)
};

export const settings_auto_reconnect_desc = /** @type {(inputs: Settings_Auto_Reconnect_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Próbuj odzyskać połączenie po jego zerwaniu.`)
};

export const settings_unmapped_exclusions = /** @type {(inputs: Settings_Unmapped_ExclusionsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wykluczenia bez mapowania (jedno na linię)`)
};

export const update_available = /** @type {(inputs: Update_AvailableInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Dostępna aktualizacja`)
};

export const update_version = /** @type {(inputs: Update_VersionInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Wersja v${i?.version}`)
};

export const update_installing = /** @type {(inputs: Update_InstallingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Instalowanie aktualizacji...`)
};

export const update_downloading = /** @type {(inputs: Update_DownloadingInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Pobieranie ${i?.progress}%`)
};

export const update_updating = /** @type {(inputs: Update_UpdatingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aktualizowanie...`)
};

export const update_install = /** @type {(inputs: Update_InstallInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Zainstaluj aktualizację`)
};

export const calibration_title = /** @type {(inputs: Calibration_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Kalibracja sprzętu`)
};

export const calibration_all_channels = /** @type {(inputs: Calibration_All_ChannelsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wszystkie kanały`)
};

export const calibration_channel = /** @type {(inputs: Calibration_ChannelInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Kanał ${i?.number}`)
};

export const calibration_await_min = /** @type {(inputs: Calibration_Await_MinInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Przesuń suwak(i) na dół, potem potwierdź.`)
};

export const calibration_capture_min = /** @type {(inputs: Calibration_Capture_MinInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Trzymaj suwak(i) na dole...`)
};

export const calibration_await_max = /** @type {(inputs: Calibration_Await_MaxInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Przesuń suwak(i) na górę, potem potwierdź.`)
};

export const calibration_capture_max = /** @type {(inputs: Calibration_Capture_MaxInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Trzymaj suwak(i) na górze...`)
};

export const calibration_saving = /** @type {(inputs: Calibration_SavingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Finalizowanie profilu...`)
};

export const calibration_complete = /** @type {(inputs: Calibration_CompleteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Kalibracja zakończona.`)
};

export const calibration_profile_saved = /** @type {(inputs: Calibration_Profile_SavedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Profil zapisany. Mapowanie sprzętu jest teraz aktywne.`)
};

export const common_close = /** @type {(inputs: Common_CloseInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Zamknij`)
};

export const common_cancel = /** @type {(inputs: Common_CancelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Anuluj`)
};

export const calibration_wait_seconds = /** @type {(inputs: Calibration_Wait_SecondsInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Czekaj ${i?.seconds}s`)
};

export const calibration_confirm_position = /** @type {(inputs: Calibration_Confirm_PositionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Potwierdź pozycję`)
};

export const channel_name_placeholder = /** @type {(inputs: Channel_Name_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nazwa kanału`)
};

export const channel_name_aria = /** @type {(inputs: Channel_Name_AriaInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Nazwa kanału ${i?.number}`)
};

export const channel_fallback_name = /** @type {(inputs: Channel_Fallback_NameInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Kanał ${i?.number}`)
};

export const channel_needs_calibration = /** @type {(inputs: Channel_Needs_CalibrationInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wymaga kalibracji`)
};

export const channel_recalibrate = /** @type {(inputs: Channel_RecalibrateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Skalibruj kanał ponownie`)
};

export const channel_calibrate = /** @type {(inputs: Channel_CalibrateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Skalibruj kanał`)
};

export const channel_output_level = /** @type {(inputs: Channel_Output_LevelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Poziom wyjścia`)
};

export const channel_assigned_targets = /** @type {(inputs: Channel_Assigned_TargetsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Przypisane cele`)
};

export const channel_unassigned = /** @type {(inputs: Channel_UnassignedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nieprzypisany`)
};

export const target_display = /** @type {(inputs: Target_DisplayInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ekran`)
};

export const target_remove = /** @type {(inputs: Target_RemoveInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Usuń cel`)
};

export const target_remove_named = /** @type {(inputs: Target_Remove_NamedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Usuń cel ${i?.target}`)
};

export const target_show_less_assigned = /** @type {(inputs: Target_Show_Less_AssignedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pokaż mniej przypisanych celów`)
};

export const target_show_all_assigned = /** @type {(inputs: Target_Show_All_AssignedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pokaż wszystkie przypisane cele`)
};

export const target_show_less = /** @type {(inputs: Target_Show_LessInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pokaż mniej`)
};

export const target_show_all = /** @type {(inputs: Target_Show_AllInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pokaż wszystko`)
};

export const target_show_all_count = /** @type {(inputs: Target_Show_All_CountInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Pokaż wszystko (${i?.count})`)
};

export const target_loading = /** @type {(inputs: Target_LoadingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ładowanie...`)
};

export const target_process_placeholder = /** @type {(inputs: Target_Process_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Proces...`)
};

export const target_select_process = /** @type {(inputs: Target_Select_ProcessInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wybierz proces`)
};

export const target_device_placeholder = /** @type {(inputs: Target_Device_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Urządzenie...`)
};

export const target_select_device = /** @type {(inputs: Target_Select_DeviceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wybierz urządzenie`)
};

export const target_display_placeholder = /** @type {(inputs: Target_Display_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ekran...`)
};

export const target_select_display = /** @type {(inputs: Target_Select_DisplayInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wybierz ekran`)
};

export const target_browse_executable = /** @type {(inputs: Target_Browse_ExecutableInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wskaż plik wykonywalny`)
};

export const target_browse_exe = /** @type {(inputs: Target_Browse_ExeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wybierz .exe`)
};

export const target_kind_process = /** @type {(inputs: Target_Kind_ProcessInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Proces (.exe)`)
};

export const target_kind_master = /** @type {(inputs: Target_Kind_MasterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Główny`)
};

export const target_kind_system = /** @type {(inputs: Target_Kind_SystemInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`System`)
};

export const target_kind_current = /** @type {(inputs: Target_Kind_CurrentInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aktywne okno`)
};

export const target_kind_unmapped = /** @type {(inputs: Target_Kind_UnmappedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aplikacje bez mapowania`)
};

export const target_kind_input_device = /** @type {(inputs: Target_Kind_Input_DeviceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Urządzenie wejściowe`)
};

export const target_kind_output_device = /** @type {(inputs: Target_Kind_Output_DeviceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Urządzenie wyjściowe`)
};

export const target_kind_monitor = /** @type {(inputs: Target_Kind_MonitorInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Jasność ekranu`)
};

export const target_kind_microphone = /** @type {(inputs: Target_Kind_MicrophoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mikrofon`)
};